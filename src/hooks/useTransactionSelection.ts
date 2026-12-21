'use client';

import { useState, useCallback } from 'react';
import { toast } from 'sonner';
import * as transactionsApi from '@/lib/api/transactions';
import { showTransactionDeletedToast } from '@/lib/transactionToast';
import type { Transaction } from '@/types';
import { getErrorMessage } from '@/lib/utils';

export interface BulkDeleteProgressState {
  status: 'running' | 'completed' | 'error';
  current: number;
  total: number;
  deleted: number;
  failed: number;
  message: string;
}

interface Options {
  /** Baris yang sedang tampil — dasar "pilih semua". */
  visibleTransactions: Transaction[];
  /** Daftar penuh: pilihan bisa berasal dari halaman lain atau dari Timeline. */
  allTransactions: Transaction[];
  invalidateTransactions: () => void;
  /** Konversi Persediaan→HPP tertunda, dijalankan sebelum draft diposting. */
  convertPendingSoldStock: (draftIds: string[]) => Promise<void>;
  setSaving: (saving: boolean) => void;
}

/** Mode pilih baris + aksi massal (hapus & posting) di daftar transaksi. */
export function useTransactionSelection({
  visibleTransactions,
  allTransactions,
  invalidateTransactions,
  convertPendingSoldStock,
  setSaving,
}: Options) {
  const [selectMode, setSelectMode] = useState(false);
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [bulkDeleteProgress, setBulkDeleteProgress] = useState<BulkDeleteProgressState | null>(null);

  const handleToggleSelect = useCallback((id: string) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }, []);

  /** Pilih semua baris yang tampil; bila semuanya sudah terpilih, kosongkan. */
  const handleSelectAll = useCallback(() => {
    setSelectedIds((prev) =>
      visibleTransactions.every((t) => prev.has(t.id))
        ? new Set()
        : new Set(visibleTransactions.map((t) => t.id))
    );
  }, [visibleTransactions]);

  /** Pilih / lepas sekelompok baris sekaligus, mis. satu bulan di Timeline. */
  const handleSelectMany = useCallback((ids: string[], selected: boolean) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      ids.forEach((id) => (selected ? next.add(id) : next.delete(id)));
      return next;
    });
  }, []);

  /** Masuk mode pilih — opsional langsung memilih baris pemicunya. */
  const handleEnterSelectMode = useCallback((id?: string) => {
    setSelectMode(true);
    if (id) setSelectedIds((prev) => new Set(prev).add(id));
  }, []);

  const handleExitSelectMode = useCallback(() => {
    setSelectMode(false);
    setSelectedIds(new Set());
  }, []);

  const handleBulkDelete = useCallback(async () => {
    if (selectedIds.size === 0) return;
    const ids = [...selectedIds];
    setSaving(true);
    setBulkDeleteProgress({
      status: 'running',
      current: 0,
      total: ids.length,
      deleted: 0,
      failed: 0,
      message: `Menyiapkan penghapusan ${ids.length} transaksi...`,
    });

    try {
      const result = await transactionsApi.deleteTransactionsBulk(ids, (event) => {
        if (event.type !== 'progress') return;
        setBulkDeleteProgress({
          status: 'running',
          current: event.current ?? 0,
          total: event.total ?? ids.length,
          deleted: event.deleted ?? 0,
          failed: event.failed ?? 0,
          message: event.message ?? 'Menghapus transaksi...',
        });
      });

      setBulkDeleteProgress({
        status: 'completed',
        current: ids.length,
        total: ids.length,
        deleted: result.deleted,
        failed: result.failed,
        message: result.failed > 0
          ? `${result.deleted} transaksi dihapus, ${result.failed} gagal.`
          : `${result.deleted} transaksi berhasil dihapus.`,
      });
      handleExitSelectMode();
      invalidateTransactions();

      if (result.failed > 0) {
        toast.warning(`${result.deleted} transaksi dihapus, ${result.failed} gagal`);
      }
      if (result.deleted > 0) {
        showTransactionDeletedToast({
          message: `${result.deleted} transaksi berhasil dihapus`,
          onUndo: async () => {
            // Restore semua id yang tadi dihapus; id yang gagal dihapus akan
            // ditolak server (badRequest) dan dihitung sebagai gagal restore.
            const results = await Promise.allSettled(
              ids.map((id) => transactionsApi.restoreTransaction(id))
            );
            const restored = results.filter((r) => r.status === 'fulfilled').length;
            invalidateTransactions();
            if (restored === 0) {
              toast.error('Gagal memulihkan transaksi');
            } else if (restored < result.deleted) {
              toast.warning(`${restored} dari ${result.deleted} transaksi dipulihkan`);
            } else {
              toast.success(`${restored} transaksi dipulihkan`);
            }
          },
        });
      }
    } catch (err) {
      const message = getErrorMessage(err, 'Gagal menghapus transaksi');
      setBulkDeleteProgress((current) => ({
        status: 'error',
        current: current?.current ?? 0,
        total: current?.total ?? ids.length,
        deleted: current?.deleted ?? 0,
        failed: current?.failed ?? 0,
        message,
      }));
      invalidateTransactions();
      toast.error(message);
    } finally {
      setSaving(false);
    }
  }, [selectedIds, invalidateTransactions, handleExitSelectMode, setSaving]);

  const dismissBulkDeleteProgress = useCallback(() => {
    setBulkDeleteProgress(null);
  }, []);

  const handleBulkPost = useCallback(async () => {
    if (selectedIds.size === 0) return;
    const draftIds = [...selectedIds].filter((id) => {
      const tx = visibleTransactions.find((t) => t.id === id) ?? allTransactions.find((t) => t.id === id);
      return tx?.status === 'draft';
    });
    if (draftIds.length === 0) {
      toast.warning('Tidak ada transaksi draft yang dipilih');
      return;
    }

    setSaving(true);
    // Satu toast loading → sukses/gagal untuk seluruh proses posting.
    const task = (async () => {
      // Konversi Persediaan→HPP tertunda dari Save Draft (hanya draft yang
      // lolos precheck posting) — sebelum status flip.
      await convertPendingSoldStock(draftIds);
      const result = await transactionsApi.postTransactionsBulk(draftIds);
      handleExitSelectMode();
      invalidateTransactions();
      return result;
    })();

    toast.promise(task, {
      loading: 'Memposting transaksi…',
      success: ({ posted, skipped }) =>
        skipped > 0
          ? `${posted} transaksi diposting, ${skipped} dilewati (belum lengkap)`
          : `${posted} transaksi berhasil diposting`,
      error: (err) => (err instanceof Error && err.message ? err.message : 'Gagal memposting transaksi'),
    });

    try {
      await task;
    } catch {
      // Error sudah ditampilkan oleh toast.promise; di sini hanya jaga saving.
    } finally {
      setSaving(false);
    }
  }, [selectedIds, visibleTransactions, allTransactions, convertPendingSoldStock, invalidateTransactions, handleExitSelectMode, setSaving]);

  return {
    selectMode,
    selectedIds,
    handleToggleSelect,
    handleSelectAll,
    handleSelectMany,
    handleEnterSelectMode,
    handleExitSelectMode,
    handleBulkDelete,
    bulkDeleteProgress,
    dismissBulkDeleteProgress,
    handleBulkPost,
  };
}
