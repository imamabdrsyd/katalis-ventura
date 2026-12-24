'use client';

import { useState, useEffect, useCallback, useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { toast } from 'sonner';
import { useBusinessContext } from '@/context/BusinessContext';
import { useLanguage } from '@/context/LanguageContext';
import { isManagerRole } from '@/lib/roles';
import * as transactionsApi from '@/lib/api/transactions';
import * as recurringApi from '@/lib/api/recurring';
import * as contactsApi from '@/lib/api/contacts';
import { getAccounts } from '@/lib/api/accounts';
import { showTransactionSavedToast, showTransactionDeletedToast } from '@/lib/transactionToast';
import { findCogsAccount } from '@/lib/utils/inventoryHelper';
import { isPostableDraft } from '@/lib/api/server/postableDraft';
import { useTransactionFilters } from '@/hooks/useTransactionFilters';
import { useTransactionView } from '@/hooks/useTransactionView';
import { useTransactionCache } from '@/hooks/useTransactionCache';
import { useTransactionSelection } from '@/hooks/useTransactionSelection';
import { useSettlementActions } from '@/hooks/useSettlementActions';
import type { Transaction, Account, Contact } from '@/types';
import type { TransactionFormData, RecurringFormData } from '@/components/transactions/TransactionForm';
import type { MultiLineFormData } from '@/components/transactions/MultiLineJournalForm';
import { getErrorMessage } from '@/lib/utils';

/** Buat template transaksi berulang dari isian form (dipakai saat tambah & ubah). */
function createRecurringTemplate(
  data: TransactionFormData,
  recurring: RecurringFormData,
  businessId: string,
  userId: string
) {
  return recurringApi.createRecurringTransaction({
    business_id: businessId,
    name: data.name,
    description: data.description,
    amount: data.amount,
    category: data.category,
    account: data.account || '',
    debit_account_id: data.debit_account_id,
    credit_account_id: data.credit_account_id,
    is_double_entry: data.is_double_entry,
    frequency: recurring.frequency,
    interval_value: recurring.interval_value,
    next_due_date: recurringApi.computeNextDueDate(
      recurring.start_date,
      recurring.frequency,
      recurring.interval_value
    ),
    end_date: recurring.end_date || null,
    created_by: userId,
  });
}

/**
 * State halaman /transactions. Filter, cache, seleksi/aksi massal, dan
 * pelunasan masing-masing punya hook sendiri; hook ini merangkai keempatnya
 * dengan query daftar, modal, dan handler CRUD.
 */
export function useTransactions() {
  const { user, activeBusinessId: businessId, activeBusiness, loading: businessLoading, error: businessError, userRole, canDeleteTransactions } = useBusinessContext();
  const { locale } = useLanguage();
  const canManageTransactions = isManagerRole(userRole);
  const filterState = useTransactionFilters();
  const { filters, currentPage, rowsPerPage } = filterState;
  const { view, setView } = useTransactionView();
  const { invalidateTransactions, removeTransactionsFromCache, invalidateRecurring } = useTransactionCache(businessId);

  // Modal state
  const [showAddModal, setShowAddModal] = useState(false);
  const [showImportModal, setShowImportModal] = useState(false);
  const [transactionMode, setTransactionMode] = useState<'in' | 'out' | null>(null);
  const [detailTransaction, setDetailTransaction] = useState<Transaction | null>(null);
  const [editTransaction, setEditTransaction] = useState<Transaction | null>(null);
  const [deleteTransaction, setDeleteTransaction] = useState<Transaction | null>(null);
  // Prefill form Tambah untuk entri lanjutan (HPP) & duplikat
  const [followUpPrefill, setFollowUpPrefill] = useState<Partial<TransactionFormData> | null>(null);

  // Akun (panduan di modal detail) & kontak (ikon kontak di daftar)
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [contacts, setContacts] = useState<Contact[]>([]);
  const [saving, setSaving] = useState(false);

  // Highlight baris yang baru disimpan/diedit — konfirmasi visual di TransactionList.
  // Dihapus otomatis agar animasinya bisa dipicu ulang pada simpan berikutnya.
  const [savedHighlightIds, setSavedHighlightIds] = useState<Set<string>>(new Set());
  const markSavedHighlight = useCallback((id: string) => {
    setSavedHighlightIds(new Set([id]));
  }, []);
  useEffect(() => {
    if (savedHighlightIds.size === 0) return;
    const timer = setTimeout(() => setSavedHighlightIds(new Set()), 8000);
    return () => clearTimeout(timer);
  }, [savedHighlightIds]);

  // Daftar per halaman — filter & paginasi dikerjakan Supabase
  const pageQuery = useQuery({
    queryKey: ['transactions-paginated', businessId, currentPage, rowsPerPage, filters],
    queryFn: () => transactionsApi.getTransactionsPaginated(businessId!, currentPage, rowsPerPage, filters),
    enabled: !!businessId && view === 'list',
    placeholderData: (prev) => prev, // pertahankan data lama selama fetch (paginasi mulus)
  });
  const paginatedResult = pageQuery.data;

  // Daftar penuh (cache bersama dashboard/laporan) — badge draft, pelunasan, konversi HPP, timeline
  const fullQuery = useQuery({
    queryKey: ['transactions', businessId],
    queryFn: () => transactionsApi.getTransactions(businessId!),
    enabled: !!businessId,
  });
  const allTransactions = useMemo(() => fullQuery.data ?? [], [fullQuery.data]);

  // Baris yang sedang ditampilkan. Timeline memakai daftar penuh: potongan per
  // halaman akan membelah satu hari dan membuat total bulannya tidak lengkap.
  const visibleTransactions = useMemo(
    () => view === 'timeline'
      ? allTransactions.filter((t) => transactionsApi.matchesTransactionFilters(t, filters))
      : paginatedResult?.data ?? [],
    [view, allTransactions, filters, paginatedResult]
  );
  const { isLoading: loading, error: queryError } = view === 'timeline' ? fullQuery : pageQuery;
  const totalPages = paginatedResult?.totalPages ?? 0;
  const error = queryError?.message ?? null;
  const draftCount = useMemo(() => allTransactions.filter((t) => t.status === 'draft').length, [allTransactions]);

  useEffect(() => {
    if (!businessId) return;
    getAccounts(businessId)
      .then(setAccounts)
      .catch((err) => console.error('Failed to fetch accounts:', err));
    contactsApi.getContacts(businessId)
      .then(setContacts)
      .catch((err) => console.error('Failed to fetch contacts:', err));
  }, [businessId]);

  const openCreatedTransactionDetail = useCallback(async (transaction: Transaction) => {
    if (!businessId) {
      setDetailTransaction(transaction);
      return;
    }

    try {
      const latestTransactions = await transactionsApi.getTransactions(businessId);
      setDetailTransaction(latestTransactions.find((item) => item.id === transaction.id) ?? transaction);
    } catch {
      setDetailTransaction(transaction);
    }
  }, [businessId]);

  // CRUD handlers
  const handleAddTransaction = useCallback(async (data: TransactionFormData) => {
    if (!businessId || !user) return;
    setSaving(true);
    try {
      const { recurring, ...transactionData } = data;
      const createdTransaction = await transactionsApi.createTransaction({
        ...transactionData,
        business_id: businessId,
        created_by: user.id,
      });

      if (recurring) {
        await createRecurringTemplate(data, recurring, businessId, user.id);
      }

      setShowAddModal(false);
      setTransactionMode(null);
      invalidateTransactions();
      invalidateRecurring();
      markSavedHighlight(createdTransaction.id);
      showTransactionSavedToast({
        message: 'Transaksi berhasil disimpan',
        createdAt: createdTransaction.created_at,
        locale,
        onOpenDetail: () => openCreatedTransactionDetail(createdTransaction),
      });
    } catch (err) {
      toast.error(getErrorMessage(err, 'Gagal menambahkan transaksi'));
    } finally {
      setSaving(false);
    }
  }, [businessId, user, locale, invalidateTransactions, invalidateRecurring, openCreatedTransactionDetail, markSavedHighlight]);

  const handleAddMultiLineTransaction = useCallback(async (data: MultiLineFormData) => {
    if (!businessId || !user) return;
    setSaving(true);
    try {
      const createdTransaction = await transactionsApi.createMultiLineTransaction({
        business_id: businessId,
        created_by: user.id,
        date: data.date,
        category: data.category,
        name: data.name,
        description: data.description,
        notes: data.notes,
        sales_channel: data.sales_channel ?? undefined,
        attachments: data.attachments,
        journal_lines: data.journal_lines,
      });
      setShowAddModal(false);
      setTransactionMode(null);
      invalidateTransactions();
      markSavedHighlight(createdTransaction.id);
      showTransactionSavedToast({
        message: 'Jurnal multi-line berhasil disimpan',
        createdAt: createdTransaction.created_at,
        locale,
        onOpenDetail: () => openCreatedTransactionDetail(createdTransaction),
      });
    } catch (err) {
      toast.error(getErrorMessage(err, 'Gagal menambahkan transaksi multi-line'));
    } finally {
      setSaving(false);
    }
  }, [businessId, user, locale, invalidateTransactions, openCreatedTransactionDetail, markSavedHighlight]);

  const handleEditMultiLineTransaction = useCallback(async (data: MultiLineFormData) => {
    if (!editTransaction || !businessId) return;
    setSaving(true);
    try {
      const existingMeta = (editTransaction.meta as Record<string, unknown>) ?? {};
      await transactionsApi.updateMultiLineTransaction(editTransaction.id, {
        date: data.date,
        category: data.category,
        name: data.name,
        description: data.description,
        notes: data.notes,
        sales_channel: data.sales_channel ?? null,
        meta: data.attachments !== undefined
          ? { ...existingMeta, attachments: data.attachments }
          : existingMeta,
        journal_lines: data.journal_lines,
      });
      setEditTransaction(null);
      invalidateTransactions();
      markSavedHighlight(editTransaction.id);
      toast.success('Jurnal multi-line berhasil diperbarui');
    } catch (err) {
      toast.error(getErrorMessage(err, 'Gagal mengupdate transaksi'));
    } finally {
      setSaving(false);
    }
  }, [editTransaction, businessId, invalidateTransactions, markSavedHighlight]);

  const handleEditTransaction = useCallback(async (data: TransactionFormData) => {
    if (!editTransaction || !businessId || !user) return;
    setSaving(true);
    try {
      const { recurring, ...transactionData } = data;
      await transactionsApi.updateTransaction(editTransaction.id, transactionData);

      const existingTemplateId = editTransaction.meta?.recurring_template_id;
      if (recurring) {
        const templateUpdated = existingTemplateId
          ? await recurringApi.updateRecurringTransaction(existingTemplateId, {
              name: data.name,
              description: data.description,
              amount: data.amount,
              category: data.category,
              debit_account_id: data.debit_account_id,
              credit_account_id: data.credit_account_id,
              frequency: recurring.frequency,
              interval_value: recurring.interval_value,
              end_date: recurring.end_date || null,
            })
          : false;
        if (!templateUpdated) {
          await createRecurringTemplate(data, recurring, businessId, user.id);
        }
      }

      setEditTransaction(null);
      invalidateTransactions();
      invalidateRecurring();
      markSavedHighlight(editTransaction.id);
      toast.success('Transaksi berhasil diperbarui');
    } catch (err) {
      toast.error(getErrorMessage(err, 'Gagal mengupdate transaksi'));
    } finally {
      setSaving(false);
    }
  }, [editTransaction, businessId, user, invalidateTransactions, invalidateRecurring, markSavedHighlight]);

  const handleDeleteTransaction = useCallback(async () => {
    if (!deleteTransaction) return;
    const deletedId = deleteTransaction.id;
    // Tutup modal konfirmasi & buang baris dari cache SEKARANG — feedback instan.
    setDeleteTransaction(null);
    const rollback = removeTransactionsFromCache([deletedId]);
    try {
      await transactionsApi.deleteTransaction(deletedId);
      // Reconcile: isi halaman dgn item berikutnya + koreksi total dari server.
      invalidateTransactions();
      showTransactionDeletedToast({
        message: 'Transaksi berhasil dihapus',
        onUndo: async () => {
          try {
            await transactionsApi.restoreTransaction(deletedId);
            invalidateTransactions();
            markSavedHighlight(deletedId);
            toast.success('Transaksi dipulihkan');
          } catch (err) {
            toast.error(getErrorMessage(err, 'Gagal memulihkan transaksi'));
          }
        },
      });
    } catch (err) {
      // Gagal di server → kembalikan baris ke posisi semula.
      rollback();
      toast.error(getErrorMessage(err, 'Gagal menghapus transaksi'));
    }
  }, [deleteTransaction, invalidateTransactions, markSavedHighlight, removeTransactionsFromCache]);

  // Konversi stok ke HPP: pindahkan debit dari Persediaan ke akun HPP
  const handleConvertStockToCOGS = useCallback(async (transactionIds: string[]) => {
    if (transactionIds.length === 0) return;

    const cogsAccount = findCogsAccount(accounts);
    if (!cogsAccount) {
      throw new Error('Tidak ada akun HPP/Beban yang aktif. Silakan buat akun beban terlebih dahulu.');
    }

    for (const txId of transactionIds) {
      await transactionsApi.updateTransaction(txId, {
        debit_account_id: cogsAccount.id,
      });
    }
  }, [accounts]);

  // "Save Draft" menunda konversi Persediaan→HPP (draft tidak boleh menyentuh
  // ledger), jadi konversinya dijalankan saat draft diposting. Hanya draft yang
  // lolos precheck posting yang diproses, dan hanya stok yang masih debit akun
  // ASSET (belum terkonversi) yang diupdate — jalur submit penuh sudah konversi
  // saat create, jadi ini idempoten.
  const convertPendingSoldStock = useCallback(async (draftIds: string[]) => {
    const drafts = allTransactions.filter(
      (t) => draftIds.includes(t.id) && t.status === 'draft' && isPostableDraft(t)
    );
    const soldStockIds = new Set<string>();
    for (const t of drafts) {
      const ids = (t.meta as Record<string, unknown> | null)?.sold_stock_ids;
      if (Array.isArray(ids)) {
        for (const v of ids) if (typeof v === 'string') soldStockIds.add(v);
      }
    }
    if (soldStockIds.size === 0) return;

    const accountById = new Map(accounts.map((a) => [a.id, a]));
    const pending = [...soldStockIds].filter((id) => {
      const stockTx = allTransactions.find((t) => t.id === id);
      if (!stockTx?.debit_account_id) return false;
      const debitType =
        stockTx.debit_account?.account_type ?? accountById.get(stockTx.debit_account_id)?.account_type;
      return debitType === 'ASSET';
    });
    if (pending.length > 0) await handleConvertStockToCOGS(pending);
  }, [allTransactions, accounts, handleConvertStockToCOGS]);

  const selection = useTransactionSelection({
    visibleTransactions,
    allTransactions,
    invalidateTransactions,
    convertPendingSoldStock,
    setSaving,
  });

  const { handleSettle, handlePartialSettle } = useSettlementActions({
    accounts,
    allTransactions,
    onSettled: setDetailTransaction,
    invalidateTransactions,
    setSaving,
  });

  // Posting satu draft
  const handlePostTransaction = useCallback(async (id: string) => {
    setSaving(true);
    try {
      // Konversi Persediaan→HPP yang tertunda dari Save Draft — dijalankan
      // SEBELUM status flip, meniru urutan jalur submit penuh (konversi gagal
      // = posting batal, bukan penjualan tercatat tanpa HPP).
      await convertPendingSoldStock([id]);
      await transactionsApi.postTransaction(id);
      setDetailTransaction(null);
      invalidateTransactions();
      toast.success('Transaksi berhasil diposting');
    } catch (err) {
      toast.error(getErrorMessage(err, 'Gagal memposting transaksi'));
    } finally {
      setSaving(false);
    }
  }, [convertPendingSoldStock, invalidateTransactions]);

  // Entri lanjutan (HPP/duplikat): tutup modal detail, buka form Tambah dengan prefill
  const handleCreateFollowUp = useCallback((prefillData: Partial<TransactionFormData>) => {
    setDetailTransaction(null);
    setFollowUpPrefill(prefillData);
    setTransactionMode(null);
    setShowAddModal(true);
  }, []);

  return {
    // Data
    transactions: visibleTransactions,
    allTransactions,
    visibleTransactions,
    loading,
    error,
    saving,
    // Business context
    user,
    businessId,
    activeBusiness,
    businessLoading,
    businessError,
    canManageTransactions,
    // Hapus hanya pemilik/superadmin bisnis aktif (migr 160)
    canDeleteTransactions: canManageTransactions && canDeleteTransactions,
    closedUntilDate: activeBusiness?.closed_until_date ?? null,
    // Tampilan daftar / timeline
    view,
    setView,
    // Filter & paginasi
    ...filterState,
    draftCount,
    totalPages,
    // Modal state
    showAddModal,
    setShowAddModal,
    showImportModal,
    setShowImportModal,
    transactionMode,
    setTransactionMode,
    detailTransaction,
    setDetailTransaction,
    editTransaction,
    setEditTransaction,
    deleteTransaction,
    setDeleteTransaction,
    accounts,
    contacts,
    savedHighlightIds,
    followUpPrefill,
    setFollowUpPrefill,
    handleCreateFollowUp,
    // Pelunasan
    handleSettle,
    handlePartialSettle,
    // Seleksi & aksi massal
    ...selection,
    // CRUD
    fetchTransactions: invalidateTransactions,
    handlePostTransaction,
    handleAddTransaction,
    handleAddMultiLineTransaction,
    handleEditTransaction,
    handleEditMultiLineTransaction,
    handleDeleteTransaction,
  };
}
