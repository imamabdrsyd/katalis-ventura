'use client';

import { useTransactions } from '@/hooks/useTransactions';
import { Modal } from '@/components/ui/Modal';
import { TransactionForm } from '@/components/transactions/TransactionForm';
import { MultiLineJournalForm } from '@/components/transactions/MultiLineJournalForm';
import type { MultiLineFormData } from '@/components/transactions/MultiLineJournalForm';
import { OcrResultPreviewModal } from '@/components/transactions/OcrResultPreviewModal';
import type { OcrResult } from '@/lib/ocr/types';
import { TransactionList } from '@/components/transactions/TransactionList';
import { TransactionDetailModal } from '@/components/transactions/TransactionDetailModal';
import { DeleteConfirmModal } from '@/components/transactions/DeleteConfirmModal';
import TransactionImportModal from '@/components/transactions/TransactionImportModal';
import { CreateInvoiceFromTransactionsModal } from '@/components/invoices/CreateInvoiceFromTransactionsModal';
import { useInvoiceFromTransactions } from '@/hooks/useInvoiceFromTransactions';
import type { TransactionCategory, Transaction } from '@/types';
import { QuickTransactionForm } from '@/components/transactions/QuickTransactionForm';
import { RecurringList } from '@/components/transactions/RecurringList';
import { useRecurringTransactions } from '@/hooks/useRecurringTransactions';
import { Plus, X, Trash2, CreditCard, CheckCircle2, Calculator, RefreshCw, Printer, Loader2, Contact as ContactIcon, Receipt, ArrowDownUp, Paperclip } from 'lucide-react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useState, useEffect, useCallback, Suspense, useMemo, useId } from 'react';
import { motion } from 'framer-motion';
import { isReceivableTransaction, isSettled, isSettlementEntry } from '@/lib/accounting/guidance/receivableSettlement';
import { isPayableTransaction, isPayableSettled, isPayableSettlementEntry } from '@/lib/accounting/guidance/payableSettlement';
import { isDividendDeclaration, isDividendSettled } from '@/lib/accounting/guidance/dividendSettlement';
import { isStockTransaction } from '@/lib/utils/inventoryHelper';
import { useLanguage } from '@/context/LanguageContext';
import { AgentProgressToast, type AgentStep } from '@/components/agent/AgentProgressToast';
import { AGENT_IMPORT_SESSION_EVENT, isAgentImportSessionRunning, readAgentImportSession } from '@/lib/agent/importSession';
import { BulkDeleteProgressToast } from '@/components/transactions/BulkDeleteProgressToast';
import { TableSkeleton } from '@/components/ui/PageSkeleton';
import { todayLocal } from '@/lib/utils/date';

const CATEGORIES: TransactionCategory[] = ['EARN', 'OPEX', 'VAR', 'CAPEX', 'TAX', 'FIN'];

function TransactionsPageInner() {
  const { t } = useLanguage();
  const router = useRouter();
  const {
    // Data
    visibleTransactions,
    transactions,
    allTransactions,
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
    closedUntilDate,
    // Filter state
    statusFilter,
    setStatusFilter,
    draftCount,
    categoryFilter,
    setCategoryFilter,
    contactFilter,
    setContactFilter,
    descriptionSearch,
    setDescriptionSearch,
    dateRange,
    setDateRange,
    // Pagination
    rowsPerPage,
    setRowsPerPage,
    currentPage,
    setCurrentPage,
    totalPages,
    // Modal state
    showAddModal,
    setShowAddModal,
    showQuickAddModal,
    setShowQuickAddModal,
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
    // Accounts (for smart guidance)
    accounts,
    // Contacts (for contact icon in transaction list)
    contacts,
    // Highlight baris yang baru disimpan/diedit
    savedHighlightIds,
    // Follow-up prefill (for COGS entry)
    followUpPrefill,
    setFollowUpPrefill,
    handleCreateFollowUp,
    handleConvertStockToCOGS,
    // Kebab menu & select mode
    selectMode,
    selectedIds,
    handleToggleSelect,
    handleSelectAll,
    handleEnterSelectMode,
    handleExitSelectMode,
    handleBulkDelete,
    bulkDeleteProgress,
    dismissBulkDeleteProgress,
    handleBulkPost,
    // Post actions
    handlePostTransaction,
    handleSettleReceivable,
    handlePartialSettleReceivable,
    handleSettlePayable,
    handlePartialSettlePayable,
    handleSettleDividend,
    handlePartialSettleDividend,
    // Actions
    fetchTransactions,
    handleAddTransaction,
    handleAddMultiLineTransaction,
    handleQuickAddTransaction,
    handleEditTransaction,
    handleEditMultiLineTransaction,
    handleDeleteTransaction,
  } = useTransactions();

  // Navigation between transactions in detail modal
  const detailIndex = useMemo(
    () => visibleTransactions.findIndex((t) => t.id === detailTransaction?.id),
    [visibleTransactions, detailTransaction]
  );
  const handleNavigatePrev = useCallback(() => {
    if (detailIndex > 0) setDetailTransaction(visibleTransactions[detailIndex - 1]);
  }, [detailIndex, visibleTransactions, setDetailTransaction]);
  const handleNavigateNext = useCallback(() => {
    if (detailIndex < visibleTransactions.length - 1) setDetailTransaction(visibleTransactions[detailIndex + 1]);
  }, [detailIndex, visibleTransactions, setDetailTransaction]);

  // Recurring transactions
  const {
    recurringList,
    loading: recurringLoading,
    activeCount: recurringActiveCount,
    handlePause: handleRecurringPause,
    handleResume: handleRecurringResume,
    handleStop: handleRecurringStop,
    handleDelete: handleRecurringDelete,
  } = useRecurringTransactions();

  // Main view tab: 'transactions' or 'recurring'
  const [activeView, setActiveView] = useState<'transactions' | 'unsettled' | 'recurring'>('transactions');
  const tabLayoutId = useId();

  // Multi-line prefill dari OCR scan — kalau ada, modal add render MultiLineJournalForm
  // bukan TransactionForm. Di-reset ke null saat modal ditutup.
  const [multiLineOcrPrefill, setMultiLineOcrPrefill] = useState<MultiLineFormData | null>(null);

  // true saat multiLineOcrPrefill/followUpPrefill datang dari aksi "Duplikat" di detail modal,
  // supaya judul modal Tambah bisa dibedakan dari alur OCR/COGS follow-up.
  const [isDuplicateMode, setIsDuplicateMode] = useState(false);

  // Duplikat transaksi: salin semua field transaksi (ID baru, tanggal default hari ini)
  // lalu buka modal Tambah dengan form yang sesuai (single/double-entry atau multi-line).
  const handleDuplicateTransaction = useCallback((transaction: Transaction) => {
    const today = todayLocal();
    setIsDuplicateMode(true);

    if (transaction.is_multi_line && transaction.journal_lines && transaction.journal_lines.length > 0) {
      setDetailTransaction(null);
      setMultiLineOcrPrefill({
        date: today,
        category: transaction.category,
        name: transaction.name,
        description: transaction.description,
        notes: transaction.notes ?? undefined,
        sales_channel: transaction.sales_channel ?? null,
        attachments: [],
        journal_lines: transaction.journal_lines.map((l) => ({
          account_id: l.account_id,
          debit_amount: l.debit_amount,
          credit_amount: l.credit_amount,
          description: l.description ?? '',
          sort_order: l.sort_order ?? 0,
        })),
      });
      setShowAddModal(true);
      return;
    }

    // Hanya bawa field meta yang aman untuk salinan baru (breakdown unit + tags).
    // Field identitas/keterkaitan (attachments, booking_id, sold_stock_ids, link
    // pelunasan, recurring/ocr, dll) sengaja TIDAK dibawa — itu milik transaksi asli.
    const duplicatedMeta =
      transaction.meta?.unit_breakdown || transaction.meta?.tags
        ? {
            ...(transaction.meta.unit_breakdown ? { unit_breakdown: transaction.meta.unit_breakdown } : {}),
            ...(transaction.meta.tags ? { tags: transaction.meta.tags } : {}),
          }
        : null;

    handleCreateFollowUp({
      date: today,
      category: transaction.category,
      name: transaction.name,
      description: transaction.description,
      amount: transaction.amount,
      account: transaction.account,
      debit_account_id: transaction.debit_account_id,
      credit_account_id: transaction.credit_account_id,
      is_double_entry: transaction.is_double_entry,
      contact_id: transaction.contact_id,
      sales_channel: transaction.sales_channel ?? null,
      meta: duplicatedMeta,
    });
  }, [handleCreateFollowUp, setDetailTransaction, setMultiLineOcrPrefill, setShowAddModal]);

  // Konversi transaksi double-entry → multi-line: populate dua journal_lines dari
  // debit_account / credit_account yang sudah ada, lalu switch modal ke MultiLineJournalForm.
  const handleConvertToMultiLine = useCallback(() => {
    if (!editTransaction || editTransaction.is_multi_line) return;
    const debit = editTransaction.debit_account;
    const credit = editTransaction.credit_account;
    const amt = editTransaction.amount ?? 0;
    setEditTransaction({
      ...editTransaction,
      is_multi_line: true,
      is_double_entry: true,
      journal_lines: [
        {
          id: 'convert-debit',
          transaction_id: editTransaction.id,
          account_id: editTransaction.debit_account_id ?? '',
          debit_amount: amt,
          credit_amount: 0,
          sort_order: 0,
          created_at: editTransaction.created_at,
          account: debit ?? undefined,
        },
        {
          id: 'convert-credit',
          transaction_id: editTransaction.id,
          account_id: editTransaction.credit_account_id ?? '',
          debit_amount: 0,
          credit_amount: amt,
          sort_order: 1,
          created_at: editTransaction.created_at,
          account: credit ?? undefined,
        },
      ],
    });
  }, [editTransaction, setEditTransaction]);

  // OCR preview state — hasil scan struk yang sedang ditampilkan di panel preview
  // di samping modal transaksi. Null = panel tidak muncul.
  const [ocrPreviewResult, setOcrPreviewResult] = useState<OcrResult | null>(null);
  // Hasil OCR yang sudah dikonfirmasi user untuk di-apply sebagai single transaction.
  // Form yang aktif (quick/full) akan watch prop ini dan apply ke field-fieldnya.
  const [pendingOcrApply, setPendingOcrApply] = useState<OcrResult | null>(null);

  const handleConfirmSingleOcr = useCallback((result: OcrResult) => {
    setPendingOcrApply(result);
    setOcrPreviewResult(null);
  }, []);

  const handleConfirmMultiLineOcr = useCallback((data: MultiLineFormData) => {
    setMultiLineOcrPrefill(data);
    setOcrPreviewResult(null);
  }, []);

  const ocrSidePanel = ocrPreviewResult ? (
    <OcrResultPreviewModal
      result={ocrPreviewResult}
      accounts={accounts}
      onChooseSingle={handleConfirmSingleOcr}
      onChooseMultiLine={handleConfirmMultiLineOcr}
      onClose={() => setOcrPreviewResult(null)}
    />
  ) : null;

  // Tag filter state
  const [activeTagFilters, setActiveTagFilters] = useState<string[]>([]);

  // Collect all unique tags from the full transaction dataset so tag chips
  // stay available even when the current page/filter result is empty.
  const allTags = useMemo(() => {
    const set = new Set<string>();
    allTransactions.forEach((t) => t.meta?.tags?.forEach((tag) => set.add(tag)));
    return Array.from(set).sort();
  }, [allTransactions]);

  // Apply tag filter on top of visibleTransactions
  const tagFilteredTransactions = useMemo(() => {
    if (activeTagFilters.length === 0) return visibleTransactions;
    return visibleTransactions.filter((t) =>
      activeTagFilters.every((tag) => t.meta?.tags?.includes(tag))
    );
  }, [visibleTransactions, activeTagFilters]);

  // Unsettled = piutang/hutang yang belum lunas + dividen yang masih status
  // "declared" (belum dibayar). Dihitung client-side dari dataset penuh
  // (allTransactions) karena "belum lunas" bukan kolom status di DB.
  // Settlement entry itu sendiri (pembayaran) dikecualikan — bukan outstanding.
  const unsettledTransactions = useMemo(() => {
    return allTransactions.filter((t) => {
      if (isReceivableTransaction(t)) {
        return !isSettled(t) && !isSettlementEntry(t);
      }
      if (isPayableTransaction(t)) {
        return !isPayableSettled(t) && !isPayableSettlementEntry(t);
      }
      if (isDividendDeclaration(t)) {
        return !isDividendSettled(t);
      }
      return false;
    });
  }, [allTransactions]);

  const unsettledCount = unsettledTransactions.length;

  // Filter khusus view Unsettled — client-side, terpisah dari filter server-side
  // (statusFilter/categoryFilter dst) yang dipakai tab All/Draft/Posted.
  // "Belum lunas" bukan kolom status DB, jadi tidak bisa lewat query paginasi;
  // semua penyaringan dilakukan di memori atas subset unsettledTransactions.
  const [unsettledCategoryFilter, setUnsettledCategoryFilter] = useState<'' | TransactionCategory | 'SETTLE' | 'STOCK'>('');
  const [unsettledContactFilter, setUnsettledContactFilter] = useState<string>('');
  const [unsettledDescriptionSearch, setUnsettledDescriptionSearch] = useState<string>('');
  const [unsettledDateRange, setUnsettledDateRange] = useState<{ start: string; end: string }>({ start: '', end: '' });

  const filteredUnsettled = useMemo(() => {
    const kw = unsettledDescriptionSearch.trim().toLowerCase();
    return unsettledTransactions.filter((t) => {
      if (unsettledCategoryFilter === 'STOCK') {
        if (!isStockTransaction(t)) return false;
      } else if (unsettledCategoryFilter && unsettledCategoryFilter !== 'SETTLE' && t.category !== unsettledCategoryFilter) return false;
      if (unsettledContactFilter && t.name !== unsettledContactFilter) return false;
      if (kw && !(t.description ?? '').toLowerCase().includes(kw)) return false;
      if (unsettledDateRange.start && t.date < unsettledDateRange.start) return false;
      if (unsettledDateRange.end && t.date > unsettledDateRange.end) return false;
      if (activeTagFilters.length > 0 && !activeTagFilters.every((tag) => t.meta?.tags?.includes(tag))) return false;
      return true;
    });
  }, [unsettledTransactions, unsettledCategoryFilter, unsettledContactFilter, unsettledDescriptionSearch, unsettledDateRange, activeTagFilters]);

  const hasActiveUnsettledFilters = Boolean(unsettledCategoryFilter)
    || Boolean(unsettledContactFilter)
    || Boolean(unsettledDescriptionSearch)
    || Boolean(unsettledDateRange.start)
    || Boolean(unsettledDateRange.end)
    || activeTagFilters.length > 0;

  const resetUnsettledFilters = useCallback(() => {
    setUnsettledCategoryFilter('');
    setUnsettledContactFilter('');
    setUnsettledDescriptionSearch('');
    setUnsettledDateRange({ start: '', end: '' });
    setActiveTagFilters([]);
  }, []);


  // Compute summary for selected transactions (across all pages)
  const selectedSummary = useMemo(() => {
    if (selectedIds.size === 0) return { masuk: 0, keluar: 0, selisih: 0 };
    let masuk = 0;
    let keluar = 0;
    for (const t of allTransactions) {
      if (!selectedIds.has(t.id)) continue;
      if (t.category === 'EARN') {
        masuk += t.amount;
      } else {
        keluar += t.amount;
      }
    }
    return { masuk, keluar, selisih: masuk - keluar };
  }, [selectedIds, allTransactions]);

  const [showSelectedSummary, setShowSelectedSummary] = useState(false);

  // Invoice-from-transactions bulk action
  const invoiceFromTxns = useInvoiceFromTransactions();
  const [showBulkInvoiceModal, setShowBulkInvoiceModal] = useState(false);
  const bulkInvoiceTransactions = useMemo(
    () => allTransactions.filter((t) => selectedIds.has(t.id)),
    [allTransactions, selectedIds]
  );
  const bulkInvoiceEligible = useMemo(() => {
    if (bulkInvoiceTransactions.length === 0) return false;
    return bulkInvoiceTransactions.every((t) =>
      invoiceFromTxns.filterInvoiceable([t]).length === 1
    );
  }, [bulkInvoiceTransactions, invoiceFromTxns]);

  const handleBulkCreateInvoice = useCallback(() => {
    const err = invoiceFromTxns.canInvoiceTransactions(bulkInvoiceTransactions);
    if (err) return; // toast already shown
    setShowBulkInvoiceModal(true);
  }, [invoiceFromTxns, bulkInvoiceTransactions]);

  // PDF export config for selected transactions
  const [showPdfConfigModal, setShowPdfConfigModal] = useState(false);
  const [pdfTitle, setPdfTitle] = useState(t.transactions.transactionListTitle);
  const [pdfSubtitle, setPdfSubtitle] = useState('');
  const [pdfExporting, setPdfExporting] = useState(false);

  const handleExportSelectedPdf = useCallback(async () => {
    if (selectedIds.size === 0 || !pdfTitle.trim()) return;
    const selected = allTransactions.filter((t) => selectedIds.has(t.id));
    setPdfExporting(true);
    try {
      const { exportSelectedTransactionsToPDF } = await import('@/lib/export');
      await exportSelectedTransactionsToPDF(
        activeBusiness?.business_name ?? 'Bisnis',
        pdfTitle.trim(),
        pdfSubtitle.trim() || undefined,
        selected
      );
      setShowPdfConfigModal(false);
    } finally {
      setPdfExporting(false);
    }
  }, [selectedIds, allTransactions, activeBusiness, pdfTitle, pdfSubtitle]);

  const toggleTagFilter = (tag: string) => {
    setActiveTagFilters((prev) =>
      prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]
    );
  };

  const hasActiveTransactionFilters = statusFilter !== 'all'
    || Boolean(categoryFilter)
    || Boolean(contactFilter)
    || Boolean(descriptionSearch)
    || Boolean(dateRange.start)
    || Boolean(dateRange.end)
    || activeTagFilters.length > 0;

  const resetTransactionFilters = useCallback(() => {
    setActiveView('transactions');
    setStatusFilter('all');
    setCategoryFilter('');
    setContactFilter('');
    setDescriptionSearch('');
    setDateRange({ start: '', end: '' });
    setActiveTagFilters([]);
    setCurrentPage(1);
  }, [setCategoryFilter, setContactFilter, setCurrentPage, setDateRange, setDescriptionSearch, setStatusFilter]);

  // Highlight recently imported transactions
  const [highlightAfter, setHighlightAfter] = useState<string | null>(null);
  const [agentImportSteps, setAgentImportSteps] = useState<AgentStep[]>([]);
  const [agentImportRunning, setAgentImportRunning] = useState(false);
  const [agentImportToastVisible, setAgentImportToastVisible] = useState(false);

  const handleImportComplete = useCallback((importedAt?: string) => {
    fetchTransactions();
    if (importedAt) {
      setHighlightAfter(importedAt);
    }
  }, [fetchTransactions]);

  // Auto-clear highlight after 8 seconds
  useEffect(() => {
    if (!highlightAfter) return;
    const timer = setTimeout(() => setHighlightAfter(null), 8000);
    return () => clearTimeout(timer);
  }, [highlightAfter]);

  // Read filters from URL search params (e.g., /transactions?category=EARN&start=2026-01-01&end=2026-01-31)
  const searchParams = useSearchParams();
  const detailParam = searchParams.get('detail');
  const agentImportParam = searchParams.get('agentImport');

  // Agent berjalan dari halaman sebelumnya; refresh daftar sampai session selesai
  // agar transaksi baru terlihat satu per satu tanpa reload manual.
  useEffect(() => {
    if (agentImportParam !== '1' || !businessId) return;

    let finished = false;

    const syncAgentImportToast = () => {
      const session = readAgentImportSession(businessId);
      if (!session) return null;
      const running = isAgentImportSessionRunning(session);
      const steps = session.steps ?? [];
      setAgentImportSteps(steps);
      setAgentImportRunning(running);
      if (running || steps.length > 0) setAgentImportToastVisible(true);
      return session;
    };

    const finishWatching = () => {
      if (finished) return;
      finished = true;
      fetchTransactions();
      const nextParams = new URLSearchParams(searchParams.toString());
      nextParams.delete('agentImport');
      const queryString = nextParams.toString();
      router.replace(queryString ? `/transactions?${queryString}` : '/transactions', { scroll: false });
    };

    const session = syncAgentImportToast();
    if (!session || !isAgentImportSessionRunning(session)) {
      finishWatching();
      return;
    }

    setHighlightAfter(session.startedAt);
    fetchTransactions();

    const interval = window.setInterval(() => {
      const latestSession = syncAgentImportToast();
      if (!isAgentImportSessionRunning(latestSession)) {
        window.clearInterval(interval);
        finishWatching();
        return;
      }
      fetchTransactions();
    }, 800);

    const handleSessionUpdate = (event: Event) => {
      const detail = (event as CustomEvent<{ businessId?: string }>).detail;
      if (detail?.businessId !== businessId) return;
      const latestSession = syncAgentImportToast();
      if (!isAgentImportSessionRunning(latestSession)) finishWatching();
    };

    window.addEventListener(AGENT_IMPORT_SESSION_EVENT, handleSessionUpdate);
    return () => {
      window.clearInterval(interval);
      window.removeEventListener(AGENT_IMPORT_SESSION_EVENT, handleSessionUpdate);
    };
  }, [agentImportParam, businessId, fetchTransactions, router, searchParams]);

  useEffect(() => {
    const view = searchParams.get('view');
    if (view === 'recurring') {
      setActiveView('recurring');
    }

    const category = searchParams.get('category');
    if (category && CATEGORIES.includes(category as TransactionCategory)) {
      setCategoryFilter(category as TransactionCategory);
    }
    const start = searchParams.get('start');
    const end = searchParams.get('end');
    if (start || end) {
      setDateRange({ start: start ?? '', end: end ?? '' });
    }
    const contact = searchParams.get('contact');
    if (contact) {
      setContactFilter(contact);
    }
  }, [searchParams, setCategoryFilter, setDateRange, setContactFilter]);

  useEffect(() => {
    if (!detailParam) return;
    const transaction =
      allTransactions.find((item) => item.id === detailParam) ??
      transactions.find((item) => item.id === detailParam);

    if (transaction) {
      setDetailTransaction(transaction);
    }
  }, [allTransactions, detailParam, setDetailTransaction, transactions]);

  const handleCloseDetailModal = useCallback(() => {
    setDetailTransaction(null);

    if (!detailParam) return;
    const nextParams = new URLSearchParams(searchParams.toString());
    nextParams.delete('detail');
    const queryString = nextParams.toString();
    router.replace(queryString ? `/transactions?${queryString}` : '/transactions', { scroll: false });
  }, [detailParam, router, searchParams, setDetailTransaction]);

  // Compute highlighted transaction IDs based on ?highlight param
  const highlightParam = searchParams.get('highlight');
  const highlightIds = (() => {
    if (!highlightParam) return undefined;
    const endParam = searchParams.get('end');
    if (highlightParam === 'equity' && endParam) {
      // Highlight transaksi ekuitas ↔ kas (Dr Kas/Cr Ekuitas atau Dr Ekuitas/Cr Kas)
      const ids = new Set<string>();
      transactions.forEach(t => {
        if (!t.is_double_entry) return;
        const debitCode = t.debit_account?.account_code ?? '';
        const creditCode = t.credit_account?.account_code ?? '';
        const isCash = (code: string) => code === '1100' || code === '1200';
        const isEquity = (type?: string) => type === 'EQUITY';
        if (isCash(debitCode) && isEquity(t.credit_account?.account_type)) ids.add(t.id);
        if (isCash(creditCode) && isEquity(t.debit_account?.account_type)) ids.add(t.id);
      });
      return ids.size > 0 ? ids : undefined;
    }
    return new Set([highlightParam]);
  })();

  // Loading state
  if (businessLoading) {
    return <TableSkeleton />;
  }

  // Error state (no business)
  if (businessError) {
    return (
      <div className="p-8">
        <div className="max-w-md mx-auto text-center">
          <div className="w-16 h-16 bg-amber-50 dark:bg-amber-900/30 rounded-full flex items-center justify-center mx-auto mb-4">
            <span className="text-3xl">&#9888;&#65039;</span>
          </div>
          <h2 className="text-xl font-bold text-gray-800 dark:text-gray-100 mb-2">{t.common.businessNotFound}</h2>
          <p className="text-gray-600 dark:text-gray-400 mb-6">{businessError}</p>
          <a href="/setup-business" className="btn-primary">
            {t.common.setupBusiness}
          </a>
        </div>
      </div>
    );
  }

  return (
    <div className="p-4 pb-24 md:p-8">
      {/* Header — di HP judul dan baris aksi ditumpuk. Sebelumnya keduanya
          dipaksa satu baris sehingga tombol mendorong lebar halaman dan
          SELURUH halaman bisa digeser menyamping. */}
      <div className="mb-6 md:mb-8 flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <div className="min-w-0">
          <h1 className="text-2xl md:text-3xl font-bold text-gray-800 dark:text-gray-100 flex items-center gap-2 md:gap-3">
              <CreditCard className="w-6 h-6 md:w-7 md:h-7 flex-shrink-0 text-indigo-500 dark:text-indigo-400" />
              {t.transactions.manageTransactions}
            </h1>
        </div>
        <div className="flex items-center gap-2 md:gap-3">
          {/* Galeri Lampiran sengaja diakses dari sini, bukan menu sidebar baru:
              lampiran selalu milik transaksi, jadi pintunya duduk di halaman
              transaksi. Tersedia untuk semua role — investor boleh melihat bukti
              dokumen meski tidak boleh mencatat. */}
          <button
            onClick={() => router.push('/transactions/attachments')}
            className="btn-ghost flex min-h-[44px] items-center justify-center gap-2 px-3 sm:min-h-0 sm:px-4"
            title={t.attachmentGallery.navLabel}
            aria-label={t.attachmentGallery.navLabel}
          >
            <Paperclip className="h-4 w-4" />
            {/* Label disembunyikan di layar sempit supaya header tidak berdesakan —
                nama aksesibelnya tetap ada lewat aria-label di atas. */}
            <span className="hidden sm:inline">{t.attachmentGallery.navLabel}</span>
          </button>

          {canManageTransactions && (
            <>
              <button
                onClick={() => setShowImportModal(true)}
                className="btn-ghost flex min-h-[44px] items-center justify-center gap-2 px-3 sm:min-h-0 sm:px-4"
                title={t.transactions.importExcel}
                aria-label={t.transactions.importExcel}
              >
                <ArrowDownUp className="h-4 w-4 flex-shrink-0" />
                {/* Label ikut disembunyikan di layar sempit; nama aksesibelnya
                    tetap ada lewat aria-label di atas. */}
                <span className="hidden sm:inline">{t.transactions.importExcel}</span>
              </button>

              <button
                onClick={() => router.push('/transactions/journal-entry')}
                className="btn-primary-glow flex min-h-[44px] flex-1 items-center justify-center gap-2 whitespace-nowrap sm:min-h-0 md:flex-none"
              >
                <Plus className="h-4 w-4" />
                {t.transactions.journalEntry}
              </button>
            </>
          )}
        </div>
      </div>

      {/* Error */}
      {error && (
        <div className="mb-6 p-4 bg-red-50 dark:bg-red-900/30 border border-red-200 dark:border-red-800 rounded-xl">
          <p className="text-sm text-red-500 dark:text-red-400">{error}</p>
          <button onClick={fetchTransactions} className="text-red-500 dark:text-red-400 underline text-sm mt-2">
            {t.common.retry}
          </button>
        </div>
      )}

      {/* Transaction List */}
      <div className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm rounded-2xl border border-gray-200/60 dark:border-gray-700/60 shadow-[0_1px_3px_rgba(0,0,0,0.04),0_6px_24px_rgba(0,0,0,0.04)] p-3 md:p-5">

        {/* Status Filter Tabs + Tag Filter */}
        <div className="flex flex-wrap items-center mb-4 border-b border-gray-200 dark:border-gray-700">
          {/* Tab menggeser di dalam wadahnya sendiri (scrollbar-hide), bukan
              melebarkan halaman. */}
          <div className="flex items-center gap-1 flex-1 min-w-0 overflow-x-auto scrollbar-hide">
            {(() => {
              const isAll = activeView === 'transactions' && statusFilter === 'all';
              const isDraft = activeView === 'transactions' && statusFilter === 'draft';
              const isPosted = activeView === 'transactions' && statusFilter === 'posted';
              const isUnsettled = activeView === 'unsettled';
              const isRecurring = activeView === 'recurring';
              const tabClass = (active: boolean) =>
                `relative flex-shrink-0 whitespace-nowrap px-2.5 md:px-4 py-2.5 text-sm font-medium border-b-2 border-transparent transition-colors flex items-center gap-1.5 md:gap-2 ${
                  active
                    ? 'text-indigo-600 dark:text-indigo-400'
                    : 'text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300'
                }`;
              const underline = (
                <motion.span
                  layoutId={tabLayoutId}
                  className="absolute bottom-[-1px] left-0 right-0 h-0.5 bg-indigo-500 dark:bg-indigo-400"
                  transition={{ type: 'spring', stiffness: 500, damping: 40 }}
                />
              );
              return (
                <>
                  <button onClick={resetTransactionFilters} className={tabClass(isAll)}>
                    {t.transactions.allTab}
                    {isAll && underline}
                  </button>
                  <button
                    onClick={() => { setActiveView('transactions'); setStatusFilter('draft'); }}
                    className={tabClass(isDraft)}
                  >
                    {t.transactions.draft}
                    {draftCount > 0 && (
                      <span className="inline-flex items-center justify-center min-w-[20px] h-5 px-1.5 rounded-full text-xs font-semibold bg-gray-200 dark:bg-gray-600 text-gray-700 dark:text-gray-300">
                        {draftCount}
                      </span>
                    )}
                    {isDraft && underline}
                  </button>
                  <button
                    onClick={() => { setActiveView('transactions'); setStatusFilter('posted'); }}
                    className={tabClass(isPosted)}
                  >
                    {t.transactions.posted}
                    {isPosted && underline}
                  </button>
                  <button
                    onClick={() => setActiveView('unsettled')}
                    className={tabClass(isUnsettled)}
                  >
                    {t.transactions.unsettled}
                    {unsettledCount > 0 && (
                      <span className="inline-flex items-center justify-center min-w-[20px] h-5 px-1.5 rounded-full text-xs font-semibold bg-gray-200 dark:bg-gray-600 text-gray-700 dark:text-gray-300">
                        {unsettledCount}
                      </span>
                    )}
                    {isUnsettled && underline}
                  </button>
                  <button
                    onClick={() => setActiveView('recurring')}
                    className={tabClass(isRecurring)}
                  >
                    <RefreshCw className="w-3.5 h-3.5" />
                    {t.transactions.recurring}
                    {recurringActiveCount > 0 && (
                      <span className="inline-flex items-center justify-center min-w-[20px] h-5 px-1.5 rounded-full text-xs font-semibold bg-indigo-100 dark:bg-indigo-900/40 text-indigo-600 dark:text-indigo-300">
                        {recurringActiveCount}
                      </span>
                    )}
                    {isRecurring && underline}
                  </button>
                </>
              );
            })()}
          </div>

          {/* Tag Filter — scrollable chips ujung kanan */}
          {allTags.length > 0 && (
            <div className="flex w-full order-last items-center gap-1.5 overflow-x-auto scrollbar-hide pb-2 pt-1 md:order-none md:w-auto md:max-w-xs md:flex-shrink-0 md:pb-px md:pt-0 md:pl-2">
              {allTags.map((tag) => (
                <button
                  key={tag}
                  onClick={() => toggleTagFilter(tag)}
                  className={`flex-shrink-0 inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium border transition-colors whitespace-nowrap mb-1 ${
                    activeTagFilters.includes(tag)
                      ? 'bg-indigo-100 dark:bg-indigo-900/40 text-indigo-600 dark:text-indigo-300 border-indigo-300 dark:border-indigo-600'
                      : 'bg-gray-100 dark:bg-gray-700/60 text-gray-500 dark:text-gray-400 border-transparent hover:border-gray-300 dark:hover:border-gray-500 hover:text-gray-700 dark:hover:text-gray-200'
                  }`}
                >
                  {tag}
                </button>
              ))}
            </div>
          )}

          {/* Contact management shortcut */}
          {businessId && (
            <button
              onClick={() => router.push(`/businesses/${businessId}/config?tab=contacts`)}
              className="ml-1 md:ml-2 mb-1 flex-shrink-0 inline-flex min-h-[44px] min-w-[44px] md:min-h-0 md:min-w-0 items-center justify-center p-2 rounded-lg text-gray-400 dark:text-gray-500 hover:text-indigo-500 dark:hover:text-indigo-400 hover:bg-indigo-50 dark:hover:bg-indigo-900/30 transition-colors"
              title={t.transactionDetail.manageContacts}
            >
              <ContactIcon className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Recurring List View */}
        {activeView === 'recurring' && (
          <RecurringList
            items={recurringList}
            loading={recurringLoading}
            onPause={handleRecurringPause}
            onResume={handleRecurringResume}
            onStop={handleRecurringStop}
            onDelete={handleRecurringDelete}
          />
        )}

        {/* Unsettled View — piutang/hutang belum lunas + dividen declared.
            Klik baris membuka detail modal (tempat aksi pelunasan berada).
            Filter (Category/Contact/Description/Date) bekerja client-side
            atas subset unsettled — dropdown-nya fungsional, bukan read-only. */}
        {activeView === 'unsettled' && (
          <div className="md:overflow-auto md:max-h-[70vh]">
            <TransactionList
              transactions={filteredUnsettled}
              loading={loading}
              onRowClick={setDetailTransaction}
              onEdit={canManageTransactions ? setEditTransaction : undefined}
              onDelete={canManageTransactions ? setDeleteTransaction : undefined}
              highlightAfter={highlightAfter}
              highlightIds={highlightIds}
              savedHighlightIds={savedHighlightIds}
              closedUntilDate={closedUntilDate}
              contacts={contacts}
              categoryFilter={unsettledCategoryFilter}
              onCategoryFilterChange={setUnsettledCategoryFilter}
              contactFilter={unsettledContactFilter}
              onContactFilterChange={setUnsettledContactFilter}
              descriptionSearch={unsettledDescriptionSearch}
              onDescriptionSearchChange={setUnsettledDescriptionSearch}
              dateRange={unsettledDateRange}
              onDateRangeChange={setUnsettledDateRange}
              hasActiveFilters={hasActiveUnsettledFilters}
              onResetFilters={resetUnsettledFilters}
            />
          </div>
        )}

        {/* Transaction List View */}
        {activeView === 'transactions' && <>
        {/* Select Mode Action Bar */}
        {selectMode && (
          <div className="sticky top-0 z-20 flex flex-wrap items-center justify-between gap-2 mb-4 px-3 md:px-4 py-3 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg shadow-card">
            <div className="flex flex-wrap items-center gap-2 md:gap-3">
              <span className="text-sm font-medium text-gray-600 dark:text-gray-300">
                {t.transactions.selected.replace('{n}', String(selectedIds.size))}
              </span>
              {selectedIds.size > 0 && (
                <>
                  <button
                    onClick={handleBulkPost}
                    disabled={saving}
                    className="btn-primary-glow flex items-center gap-1.5"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    {t.transactions.posting}
                  </button>
                  <button
                    onClick={handleBulkDelete}
                    disabled={saving}
                    className="flex items-center gap-1.5 px-3 py-1.5 text-sm font-medium rounded-lg border border-red-200 dark:border-red-800 bg-white dark:bg-gray-700 text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors disabled:opacity-50"
                  >
                    {bulkDeleteProgress?.status === 'running' ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      <Trash2 className="w-3.5 h-3.5" />
                    )}
                    {bulkDeleteProgress?.status === 'running'
                      ? `${bulkDeleteProgress.current}/${bulkDeleteProgress.total}`
                      : `${t.common.delete} (${selectedIds.size})`}
                  </button>
                  {bulkInvoiceEligible && (
                    <button
                      onClick={handleBulkCreateInvoice}
                      disabled={saving || invoiceFromTxns.saving}
                      className="btn-secondary flex items-center gap-1.5 border-indigo-200 dark:border-indigo-700 text-indigo-600 dark:text-indigo-400 hover:bg-indigo-50 dark:hover:bg-indigo-900/20"
                      title={t.transactions.createInvoiceFromSelected}
                    >
                      <Receipt className="w-3.5 h-3.5" />
                      {t.transactions.createInvoice}
                    </button>
                  )}
                  <button
                    onClick={() => setShowSelectedSummary(!showSelectedSummary)}
                    className={`px-3 py-1.5 text-sm font-medium rounded-lg transition-colors flex items-center gap-1.5 ${showSelectedSummary ? 'bg-gray-900 text-white dark:bg-white dark:text-gray-900' : 'bg-white dark:bg-gray-700 text-gray-700 dark:text-gray-200 border border-gray-300 dark:border-gray-600 hover:bg-gray-50 dark:hover:bg-gray-600'}`}
                  >
                    <Calculator className="w-3.5 h-3.5" />
                    {t.transactions.summary}
                  </button>
                  <button
                    onClick={() => setShowPdfConfigModal(true)}
                    className="p-1.5 bg-white dark:bg-gray-700 text-gray-700 dark:text-gray-200 border border-gray-300 dark:border-gray-600 hover:bg-gray-50 dark:hover:bg-gray-600 rounded-lg transition-colors"
                    title={t.transactions.exportToPdf}
                  >
                    <Printer className="w-3.5 h-3.5" />
                  </button>
                </>
              )}
              {showSelectedSummary && selectedIds.size > 0 && (
                <div className="flex w-full flex-wrap items-center gap-x-3 gap-y-1 text-sm md:ml-2 md:w-auto">
                  <span className="text-gray-600 dark:text-gray-300 font-medium">
                    {t.transactions.cashIn} {selectedSummary.masuk.toLocaleString('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 })}
                  </span>
                  <span className="text-gray-600 dark:text-gray-300 font-medium">
                    {t.transactions.cashOut} {selectedSummary.keluar.toLocaleString('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 })}
                  </span>
                  <span className="font-semibold text-gray-700 dark:text-gray-200">
                    {t.transactions.difference} {selectedSummary.selisih.toLocaleString('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 })}
                  </span>
                </div>
              )}
            </div>
            <button
              onClick={handleExitSelectMode}
              className="p-1.5 text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200 transition-colors"
              title={t.common.cancel}
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        )}

        <div className="md:overflow-auto md:max-h-[70vh]">
          <TransactionList
            transactions={tagFilteredTransactions}
            loading={loading}
            onRowClick={selectMode ? undefined : setDetailTransaction}
            onEdit={canManageTransactions && !selectMode ? setEditTransaction : undefined}
            onDelete={canManageTransactions && !selectMode ? setDeleteTransaction : undefined}
            selectMode={selectMode}
            selectedIds={selectedIds}
            invoicedTransactionIds={invoiceFromTxns.linkedTransactionIds}
            onToggleSelect={handleToggleSelect}
            onSelectAll={handleSelectAll}
            highlightAfter={highlightAfter}
            highlightIds={highlightIds}
            savedHighlightIds={savedHighlightIds}
            categoryFilter={categoryFilter}
            onCategoryFilterChange={setCategoryFilter}
            contactFilter={contactFilter}
            onContactFilterChange={setContactFilter}
            descriptionSearch={descriptionSearch}
            onDescriptionSearchChange={setDescriptionSearch}
            dateRange={dateRange}
            onDateRangeChange={setDateRange}
            onEnterSelectMode={canManageTransactions ? handleEnterSelectMode : undefined}
            closedUntilDate={closedUntilDate}
            rowOffset={(currentPage - 1) * rowsPerPage}
            contacts={contacts}
            hasActiveFilters={hasActiveTransactionFilters}
            onResetFilters={resetTransactionFilters}
          />
        </div>

        {/* Pagination */}
        {!loading && transactions.length > 0 && (
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 mt-6 pt-4 border-t border-gray-200 dark:border-gray-700">
            <div className="flex min-w-0 items-center justify-between gap-1 sm:justify-start sm:gap-2">
              <button
                onClick={() => setCurrentPage((prev) => Math.max(prev - 1, 1))}
                disabled={currentPage === 1}
                className="flex-shrink-0 min-h-[44px] sm:min-h-0 px-3 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-1"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                </svg>
                <span className="hidden sm:inline">{t.common.previous}</span>
              </button>

              <div className="flex min-w-0 items-center gap-1 overflow-x-auto scrollbar-hide">
                {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => {
                  const showPage =
                    page === 1 ||
                    page === totalPages ||
                    (page >= currentPage - 1 && page <= currentPage + 1);

                  const showEllipsis =
                    (page === currentPage - 2 && currentPage > 3) ||
                    (page === currentPage + 2 && currentPage < totalPages - 2);

                  if (showEllipsis) {
                    return (
                      <span key={page} className="px-2 text-gray-500 dark:text-gray-400">
                        ...
                      </span>
                    );
                  }

                  if (!showPage) return null;

                  return (
                    <button
                      key={page}
                      onClick={() => setCurrentPage(page)}
                      className={`min-w-[40px] h-[40px] flex-shrink-0 rounded-lg text-sm font-medium transition-colors ${
                        currentPage === page
                          ? 'bg-gray-900 text-white dark:bg-gray-100 dark:text-gray-900'
                          : 'text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700'
                      }`}
                    >
                      {page}
                    </button>
                  );
                })}
              </div>

              <button
                onClick={() => setCurrentPage((prev) => Math.min(prev + 1, totalPages))}
                disabled={currentPage === totalPages}
                className="flex-shrink-0 min-h-[44px] sm:min-h-0 px-3 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-1"
              >
                <span className="hidden sm:inline">{t.common.next}</span>
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                </svg>
              </button>
            </div>

            <select
              value={rowsPerPage}
              onChange={(e) => setRowsPerPage(Number(e.target.value))}
              className="w-full sm:w-auto min-h-[44px] sm:min-h-0 px-3 py-2 text-sm border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-300 cursor-pointer focus:outline-none focus:ring-2 focus:ring-indigo-500 dark:focus:ring-indigo-400"
            >
              {[5, 8, 10, 20, 50].map((n) => (
                <option key={n} value={n}>{n} {t.common.perPage}</option>
              ))}
            </select>
          </div>
        )}
        </>}
      </div>

      {/* Quick Add Modal */}
      <Modal
        isOpen={showQuickAddModal}
        onClose={() => { setShowQuickAddModal(false); setMultiLineOcrPrefill(null); setOcrPreviewResult(null); setPendingOcrApply(null); }}
        title={multiLineOcrPrefill ? t.transactions.multiItemJournal : t.transactions.addTransaction}
        size={multiLineOcrPrefill ? '3xl' : 'md'}
        sidePanel={ocrSidePanel}
        confirmOnClose
      >
        {multiLineOcrPrefill ? (
          <MultiLineJournalForm
            initialData={multiLineOcrPrefill}
            onSubmit={async (data) => {
              await handleAddMultiLineTransaction(data);
              setMultiLineOcrPrefill(null);
            }}
            onCancel={() => { setShowQuickAddModal(false); setMultiLineOcrPrefill(null); }}
            loading={saving}
            businessId={businessId || undefined}
            submitLabel={t.journalEntry.form.saveJournal}
          />
        ) : (
          <QuickTransactionForm
            onSubmit={handleQuickAddTransaction}
            onCancel={() => setShowQuickAddModal(false)}
            loading={saving}
            businessId={businessId || undefined}
            transactions={transactions}
            onConvertStockToCOGS={handleConvertStockToCOGS}
            onOcrResult={setOcrPreviewResult}
            pendingOcrApply={pendingOcrApply}
          />
        )}
      </Modal>

      {/* Add Modal */}
      <Modal
        isOpen={showAddModal}
        onClose={() => { setShowAddModal(false); setTransactionMode(null); setFollowUpPrefill(null); setMultiLineOcrPrefill(null); setOcrPreviewResult(null); setPendingOcrApply(null); setIsDuplicateMode(false); }}
        title={
          isDuplicateMode ? t.transactions.duplicateTransaction :
          multiLineOcrPrefill ? t.transactions.multiItemJournal :
          followUpPrefill ? t.transactions.createCOGSEntry :
          transactionMode === 'in' ? t.transactions.moneyIn :
          transactionMode === 'out' ? t.transactions.moneyOut :
          t.transactions.fullForm
        }
        size={multiLineOcrPrefill ? '3xl' : 'md'}
        sidePanel={ocrSidePanel}
        confirmOnClose
      >
        {multiLineOcrPrefill ? (
          <MultiLineJournalForm
            initialData={multiLineOcrPrefill}
            onSubmit={async (data) => {
              await handleAddMultiLineTransaction(data);
              setMultiLineOcrPrefill(null);
              setIsDuplicateMode(false);
            }}
            onCancel={() => { setShowAddModal(false); setTransactionMode(null); setMultiLineOcrPrefill(null); setIsDuplicateMode(false); }}
            loading={saving}
            businessId={businessId || undefined}
            submitLabel={t.journalEntry.form.saveJournal}
          />
        ) : (
          <TransactionForm
            mode={transactionMode || 'full'}
            initialValues={followUpPrefill ?? undefined}
            onSubmit={async (data) => {
              await handleAddTransaction(data);
              setFollowUpPrefill(null);
              setIsDuplicateMode(false);
            }}
            onCancel={() => { setShowAddModal(false); setTransactionMode(null); setFollowUpPrefill(null); setIsDuplicateMode(false); }}
            loading={saving}
            businessId={businessId || undefined}
            onOcrResult={setOcrPreviewResult}
            pendingOcrApply={pendingOcrApply}
          />
        )}
      </Modal>

      {/* Edit Modal */}
      <Modal
        isOpen={!!editTransaction}
        onClose={() => setEditTransaction(null)}
        title={t.transactions.editTransaction}
        size={editTransaction?.is_multi_line ? '3xl' : editTransaction?.is_double_entry ? 'lg' : 'md'}
        confirmOnClose
      >
        {editTransaction?.is_multi_line ? (
          <MultiLineJournalForm
            initialData={editTransaction ? {
              date: editTransaction.date,
              category: editTransaction.category,
              name: editTransaction.name,
              description: editTransaction.description,
              notes: editTransaction.notes ?? undefined,
              sales_channel: editTransaction.sales_channel ?? null,
              attachments: editTransaction.meta?.attachments ?? (editTransaction.meta?.attachment ? [editTransaction.meta.attachment] : []),
              journal_lines: (editTransaction.journal_lines ?? []).map((l, i) => ({
                account_id: l.account_id,
                debit_amount: l.debit_amount,
                credit_amount: l.credit_amount,
                description: l.description ?? '',
                sort_order: l.sort_order ?? i,
              })),
            } : undefined}
            onSubmit={handleEditMultiLineTransaction as (data: MultiLineFormData) => Promise<void>}
            onCancel={() => setEditTransaction(null)}
            loading={saving}
            businessId={businessId || undefined}
            submitLabel={t.transactions.updateJournal}
          />
        ) : (
          <TransactionForm
            transaction={editTransaction}
            onSubmit={handleEditTransaction}
            onCancel={() => setEditTransaction(null)}
            loading={saving}
            businessId={businessId || undefined}
            onConvertToMultiLine={editTransaction?.is_double_entry ? handleConvertToMultiLine : undefined}
          />
        )}
      </Modal>

      {/* Transaction Detail Modal */}
      <TransactionDetailModal
        transaction={detailTransaction}
        isOpen={!!detailTransaction}
        onClose={handleCloseDetailModal}
        onEdit={canManageTransactions ? setEditTransaction : undefined}
        onDelete={canManageTransactions ? setDeleteTransaction : undefined}
        onDuplicate={canManageTransactions ? handleDuplicateTransaction : undefined}
        onPost={canManageTransactions ? handlePostTransaction : undefined}
        accounts={accounts}
        allTransactions={allTransactions}
        onCreateFollowUp={canManageTransactions ? handleCreateFollowUp : undefined}
        onTransactionUpdated={setDetailTransaction}
        allTags={allTags}
        onSettleReceivable={canManageTransactions ? handleSettleReceivable : undefined}
        onPartialSettleReceivable={canManageTransactions ? handlePartialSettleReceivable : undefined}
        onSettlePayable={canManageTransactions ? handleSettlePayable : undefined}
        onPartialSettlePayable={canManageTransactions ? handlePartialSettlePayable : undefined}
        onSettleDividend={canManageTransactions ? handleSettleDividend : undefined}
        onPartialSettleDividend={canManageTransactions ? handlePartialSettleDividend : undefined}
        settleLoading={saving}
        onShowRelatedTransaction={setDetailTransaction}
        contacts={contacts}
        onNavigatePrev={handleNavigatePrev}
        onNavigateNext={handleNavigateNext}
        hasPrev={detailIndex > 0}
        hasNext={detailIndex < visibleTransactions.length - 1}
      />

      {/* Delete Confirmation */}
      <DeleteConfirmModal
        isOpen={!!deleteTransaction}
        onClose={() => setDeleteTransaction(null)}
        onConfirm={handleDeleteTransaction}
        loading={saving}
        transactionDescription={deleteTransaction?.description || ''}
      />

      {/* Import Modal */}
      {businessId && user && (
        <TransactionImportModal
          isOpen={showImportModal}
          onClose={() => setShowImportModal(false)}
          businessId={businessId}
          businessName={activeBusiness?.business_name ?? 'Bisnis'}
          userId={user.id}
          onImportComplete={handleImportComplete}
        />
      )}

      {/* PDF Export Config Modal */}
      <Modal
        isOpen={showPdfConfigModal}
        onClose={() => { if (!pdfExporting) setShowPdfConfigModal(false); }}
        title={t.transactions.exportToPdf}
      >
        <div className="space-y-4">
          <p className="text-sm text-gray-600 dark:text-gray-400">
            {t.transactions.pdfSelectedCount.replace('{n}', String(selectedIds.size))}
          </p>
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              {t.transactions.pdfTitleLabel} <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              value={pdfTitle}
              onChange={(e) => setPdfTitle(e.target.value)}
              placeholder={t.transactions.transactionListTitle}
              disabled={pdfExporting}
              className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 focus:ring-2 focus:ring-indigo-500 focus:border-transparent disabled:opacity-50"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              {t.transactions.pdfSubtitleLabel} <span className="text-gray-400 text-xs">({t.common.optional})</span>
            </label>
            <input
              type="text"
              value={pdfSubtitle}
              onChange={(e) => setPdfSubtitle(e.target.value)}
              placeholder={t.transactions.pdfSubtitlePlaceholder}
              disabled={pdfExporting}
              className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 focus:ring-2 focus:ring-indigo-500 focus:border-transparent disabled:opacity-50"
            />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button
              onClick={() => setShowPdfConfigModal(false)}
              disabled={pdfExporting}
              className="btn-secondary"
            >
              {t.common.cancel}
            </button>
            <button
              onClick={handleExportSelectedPdf}
              disabled={pdfExporting || !pdfTitle.trim()}
              className="px-4 py-2 text-sm font-medium text-white bg-indigo-500 hover:bg-indigo-600 rounded-lg transition-colors flex items-center gap-2 disabled:opacity-50"
            >
              {pdfExporting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  {t.transactions.pdfProcessing}
                </>
              ) : (
                <>
                  <Printer className="w-4 h-4" />
                  {t.transactions.pdfExportButton}
                </>
              )}
            </button>
          </div>
        </div>
      </Modal>

      {/* Bulk: Create Invoice from selected transactions */}
      <CreateInvoiceFromTransactionsModal
        isOpen={showBulkInvoiceModal}
        onClose={() => setShowBulkInvoiceModal(false)}
        transactions={bulkInvoiceTransactions}
        onSuccess={() => {
          setShowBulkInvoiceModal(false);
          handleExitSelectMode();
        }}
      />

      {agentImportToastVisible && (
        <AgentProgressToast
          steps={agentImportSteps}
          isRunning={agentImportRunning}
          onDismiss={() => setAgentImportToastVisible(false)}
        />
      )}

      <BulkDeleteProgressToast
        progress={bulkDeleteProgress}
        onDismiss={dismissBulkDeleteProgress}
      />

    </div>
  );
}

export default function TransactionsPage() {
  return (
    <Suspense fallback={<TableSkeleton />}>
      <TransactionsPageInner />
    </Suspense>
  );
}
