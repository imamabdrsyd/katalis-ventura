'use client';

import { useCallback } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import type { PaginatedTransactions } from '@/lib/api/transactions';
import type { Transaction } from '@/types';

/**
 * Operasi cache React Query untuk dua daftar transaksi sebuah bisnis:
 * `['transactions-paginated', businessId, …]` (per halaman) dan
 * `['transactions', businessId]` (daftar penuh, dipakai bersama dashboard/laporan).
 */
export function useTransactionCache(businessId: string | null) {
  const queryClient = useQueryClient();

  const invalidateTransactions = useCallback(() => {
    queryClient.invalidateQueries({ queryKey: ['transactions-paginated', businessId] });
    queryClient.invalidateQueries({ queryKey: ['transactions', businessId] });
  }, [queryClient, businessId]);

  /**
   * Hapus optimistik: buang transaksi dari SEMUA cache daftar secara instan
   * agar baris langsung hilang tanpa menunggu server. Mengembalikan fungsi
   * rollback yang memulihkan snapshot bila request gagal.
   */
  const removeTransactionsFromCache = useCallback((ids: string[]) => {
    const idSet = new Set(ids);
    const paginatedSnapshots = queryClient.getQueriesData<PaginatedTransactions>({
      queryKey: ['transactions-paginated', businessId],
    });
    const fullSnapshot = queryClient.getQueryData<Transaction[]>(['transactions', businessId]);

    queryClient.setQueriesData<PaginatedTransactions>(
      { queryKey: ['transactions-paginated', businessId] },
      (old) => {
        if (!old) return old;
        const data = old.data.filter((tx) => !idSet.has(tx.id));
        const removed = old.data.length - data.length;
        if (removed === 0) return old;
        const totalCount = Math.max(0, old.totalCount - removed);
        return {
          ...old,
          data,
          totalCount,
          totalPages: Math.max(1, Math.ceil(totalCount / old.pageSize)),
        };
      }
    );
    queryClient.setQueryData<Transaction[]>(['transactions', businessId], (old) =>
      old ? old.filter((tx) => !idSet.has(tx.id)) : old
    );

    return () => {
      paginatedSnapshots.forEach(([key, value]) => queryClient.setQueryData(key, value));
      queryClient.setQueryData(['transactions', businessId], fullSnapshot);
    };
  }, [queryClient, businessId]);

  const invalidateRecurring = useCallback(() => {
    queryClient.invalidateQueries({ queryKey: ['recurring-transactions', businessId] });
  }, [queryClient, businessId]);

  return { invalidateTransactions, removeTransactionsFromCache, invalidateRecurring };
}
