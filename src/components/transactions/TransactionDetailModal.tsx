'use client';

import { useState, useEffect, useMemo, useCallback } from 'react';
import Link from 'next/link';
import { Modal } from '@/components/ui/Modal';
import type { Transaction, Account, Contact, TransactionAttachment } from '@/types';
import type { TransactionFormData } from '@/components/transactions/TransactionForm';
import { formatDateWithDay } from '@/lib/utils';
import { getProfileName } from '@/lib/api/profiles';
import {
  detectMatchingPrincipleWarning,
  isTradeReceivableTransaction,
  getSettlementKind,
  getOutstandingAmount,
  getSettlementPaymentIds,
  isSettled,
  type SettlementKind,
} from '@/lib/accounting/guidance';
import { SettlementPanel } from '@/components/transactions/SettlementPanel';
import { AttachmentLightbox } from '@/components/transactions/AttachmentLightbox';
import { useInvoiceFromTransactions } from '@/hooks/useInvoiceFromTransactions';
import { CreateInvoiceFromTransactionsModal } from '@/components/invoices/CreateInvoiceFromTransactionsModal';
import { isAdvanceReceivableAccount } from '@/lib/accounting/classification';
import { useBusinessContext } from '@/context/BusinessContext';
import { useLanguage } from '@/context/LanguageContext';
import { Contact as ContactIcon, Receipt, CirclePlus, Loader2, Copy, Printer } from 'lucide-react';
import { TransactionAmountCard } from './detail/TransactionAmountCard';
import { MatchingWarningPanel } from './detail/MatchingWarningPanel';
import { TransactionTags } from './detail/TransactionTags';
import { TransactionJournalView } from './detail/TransactionJournalView';
import { TransactionRefText } from './detail/TransactionRefText';
import { TransactionAttachments } from './detail/TransactionAttachments';
import { SoldStockList } from './detail/SoldStockList';
import { RelatedTransactions } from './detail/RelatedTransactions';
import { TransactionMetadata } from './detail/TransactionMetadata';
import { TransactionAuditHistory } from './detail/TransactionAuditHistory';
import { TransactionDetailFooter } from './detail/TransactionDetailFooter';

interface TransactionDetailModalProps {
  transaction: Transaction | null;
  isOpen: boolean;
  onClose: () => void;
  onEdit?: (transaction: Transaction) => void;
  onDelete?: (transaction: Transaction) => void;
  onDuplicate?: (transaction: Transaction) => void;
  onPost?: (id: string) => void;
  accounts?: Account[];
  allTransactions?: Transaction[];
  onCreateFollowUp?: (prefillData: Partial<TransactionFormData>) => void;
  onTransactionUpdated?: (transaction: Transaction) => void;
  allTags?: string[];
  onSettle?: (kind: SettlementKind, transaction: Transaction) => void;
  onPartialSettle?: (kind: SettlementKind, transaction: Transaction, amount: number) => Promise<void>;
  settleLoading?: boolean;
  onShowRelatedTransaction?: (transaction: Transaction) => void;
  contacts?: Contact[];
  onNavigatePrev?: () => void;
  onNavigateNext?: () => void;
  hasPrev?: boolean;
  hasNext?: boolean;
}

const HEADER_ICON_BUTTON =
  'p-2 min-h-[44px] min-w-[44px] items-center justify-center rounded-lg text-gray-500 dark:text-gray-400 hover:text-gray-800 dark:hover:text-gray-100 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors';

/** Nomor transaksi, atau potongan id untuk yang belum bernomor. */
const numberOf = (tx: Transaction) => tx.transaction_number ?? tx.id.slice(0, 8);

/**
 * Modal detail transaksi. Tiap section punya komponen sendiri di `./detail/`;
 * di sini hanya data turunan yang dibagi antar-section, navigasi, dan aksi.
 */
export function TransactionDetailModal({
  transaction,
  isOpen,
  onClose,
  onEdit,
  onDelete,
  onDuplicate,
  onPost,
  accounts,
  allTransactions,
  onCreateFollowUp,
  onTransactionUpdated,
  allTags = [],
  onSettle,
  onPartialSettle,
  settleLoading = false,
  onShowRelatedTransaction,
  contacts,
  onNavigatePrev,
  onNavigateNext,
  hasPrev = false,
  hasNext = false,
}: TransactionDetailModalProps) {
  const { t, locale } = useLanguage();
  const { activeBusiness } = useBusinessContext();
  const { linkedTransactionIds, canInvoiceTransactions, canManage: canManageInvoices } =
    useInvoiceFromTransactions();
  const [showInvoiceModal, setShowInvoiceModal] = useState(false);
  const [warningExpanded, setWarningExpanded] = useState(false);
  const [previewIndex, setPreviewIndex] = useState<number | null>(null);
  const [printingPdf, setPrintingPdf] = useState(false);
  // Transaksi yang ditinggalkan lewat tautan di dalam modal, untuk tombol kembali
  const [trail, setTrail] = useState<Transaction[]>([]);

  useEffect(() => {
    if (!isOpen) setTrail([]);
  }, [isOpen]);

  // Lightbox & panel peringatan tidak terbawa saat pindah transaksi
  useEffect(() => {
    setPreviewIndex(null);
    setWarningExpanded(false);
  }, [transaction?.id]);

  const matchedContact = useMemo(() => {
    if (!transaction?.name) return null;
    return contacts?.find((contact) =>
      contact.id === transaction.contact_id ||
      contact.name.toLowerCase() === transaction.name.toLowerCase()
    ) ?? null;
  }, [contacts, transaction?.contact_id, transaction?.name]);

  const attachments = useMemo<TransactionAttachment[]>(() => {
    return (
      transaction?.meta?.attachments ??
      (transaction?.meta?.attachment ? [transaction.meta.attachment] : [])
    );
  }, [transaction?.meta?.attachments, transaction?.meta?.attachment]);

  // Panah kiri/kanan = transaksi sebelumnya/berikutnya (kecuali lightbox terbuka —
  // di sana panah milik navigasi lampiran).
  useEffect(() => {
    if (!isOpen || previewIndex !== null) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft' && hasPrev && onNavigatePrev) {
        e.preventDefault();
        onNavigatePrev();
      } else if (e.key === 'ArrowRight' && hasNext && onNavigateNext) {
        e.preventDefault();
        onNavigateNext();
      }
    };
    document.addEventListener('keydown', handleKey);
    return () => document.removeEventListener('keydown', handleKey);
  }, [isOpen, hasPrev, hasNext, onNavigatePrev, onNavigateNext, previewIndex]);

  const matchingWarning = useMemo(() => {
    if (!transaction || !accounts || accounts.length === 0) return null;
    return detectMatchingPrincipleWarning(transaction, accounts);
  }, [transaction, accounts]);

  const soldStockTransactions = useMemo(() => {
    if (!transaction?.meta?.sold_stock_ids || !allTransactions) return [];
    const soldIds = new Set(transaction.meta.sold_stock_ids);
    return allTransactions.filter((tx) => soldIds.has(tx.id));
  }, [transaction?.meta?.sold_stock_ids, allTransactions]);

  // Piutang talangan (advance receivable) — transaksi asli (bukan entry pelunasan)
  // yang debit-nya ke akun talangan. Hanya transaksi ini yang menampilkan tombol print.
  const isLoanReceivable = useMemo(() => {
    if (!transaction) return false;
    if (transaction.meta?.settlement_of_transaction_id) return false;
    if (transaction.is_multi_line && transaction.journal_lines) {
      return transaction.journal_lines.some(
        (line) => line.debit_amount > 0 && isAdvanceReceivableAccount(line.account)
      );
    }
    return transaction.is_double_entry && isAdvanceReceivableAccount(transaction.debit_account);
  }, [transaction]);

  // Peringatan HPP hanya bila penjualan belum menautkan stok (InventoryPicker dilewati)
  const showWarning = !!matchingWarning && !!onCreateFollowUp && !transaction?.meta?.sold_stock_ids?.length;

  const handleCreateCOGSEntry = useCallback(() => {
    if (!matchingWarning || !transaction || !onCreateFollowUp) return;
    onCreateFollowUp({
      category: 'VAR',
      date: transaction.date,
      name: `COGS untuk: ${transaction.name}`,
      description: `HPP untuk transaksi: ${transaction.name}`,
      debit_account_id: matchingWarning.cogsAccount?.id,
      credit_account_id: matchingWarning.inventoryAccount.id,
      is_double_entry: true,
      amount: 0,
      account: '',
    });
  }, [matchingWarning, transaction, onCreateFollowUp]);

  if (!transaction) return null;

  // Panah kiri/kanan bisa mendarat lagi di transaksi asalnya; langkah itu dilewati
  const steps = trail.at(-1)?.id === transaction.id ? trail.slice(0, -1) : trail;
  const previous = steps.at(-1);
  const openRelated = onShowRelatedTransaction
    ? (target: Transaction) => {
        setTrail([...steps, transaction]);
        onShowRelatedTransaction(target);
      }
    : undefined;

  // Invoice hanya dari piutang usaha (bukan talangan) — tombolnya ikut di panel pelunasan.
  const settlementKind = getSettlementKind(transaction);
  const canInvoiceFromHere =
    settlementKind === 'receivable' && canManageInvoices && isTradeReceivableTransaction(transaction);
  const alreadyInvoiced = linkedTransactionIds.has(transaction.id);
  const showActions = onEdit || onDelete || onDuplicate || (onPost && transaction.status === 'draft');
  const contactBaseHref = `/businesses/${transaction.business_id}/config?tab=contacts`;
  const contactManageHref = matchedContact
    ? `${contactBaseHref}&contact=${encodeURIComponent(matchedContact.id)}`
    : `${contactBaseHref}&search=${encodeURIComponent(transaction.name)}`;
  const counterpartyLabel = {
    EARN: t.transactionDetail.nameLabelCustomer,
    OPEX: t.transactionDetail.nameLabelVendor,
    VAR: t.transactionDetail.nameLabelVendor,
    CAPEX: t.transactionDetail.nameLabelVendor,
    TAX: t.transactionDetail.nameLabelTaxAuthority,
    FIN: t.transactionDetail.nameLabelRelatedParty,
  }[transaction.category] ?? t.transactionDetail.nameLabelDefault;

  const handlePrintLoanReceivablePdf = async () => {
    if (printingPdf) return;
    setPrintingPdf(true);
    try {
      // Kumpulkan pembayaran: partial settlements + pelunasan penuh (bila ada)
      const paymentIds = getSettlementPaymentIds(transaction);
      const paymentTxns = (allTransactions?.filter((tx) => paymentIds.includes(tx.id)) ?? [])
        .sort((a, b) => a.date.localeCompare(b.date));
      const outstanding = getOutstandingAmount(transaction, paymentTxns);
      const createdByName = transaction.created_by
        ? await getProfileName(transaction.created_by).catch(() => null)
        : null;
      const accountInfo = (acc: Transaction['debit_account']) =>
        acc ? { code: acc.account_code ?? '', name: acc.account_name ?? 'Unknown', type: acc.account_type ?? null } : null;

      // Import dinamis: '@/lib/export' menarik jsPDF + autotable (~440 KB) yang
      // hanya dipakai tombol cetak ini. Static import membuat setiap halaman
      // yang merender modal detail ikut mengunduhnya di initial load.
      const { exportLoanReceivablePDF } = await import('@/lib/export');
      await exportLoanReceivablePDF({
        businessName: activeBusiness?.business_name ?? '',
        transactionNumber: numberOf(transaction),
        date: transaction.date,
        description: transaction.description || transaction.name || '-',
        counterpartyName: transaction.name || null,
        amount: transaction.amount,
        totalPaid: Math.max(0, transaction.amount - outstanding),
        outstanding,
        isFullySettled: isSettled(transaction),
        debitAccount: accountInfo(transaction.debit_account),
        creditAccount: accountInfo(transaction.credit_account),
        payments: paymentTxns.map((pt) => ({
          date: pt.date,
          description: pt.description || pt.name || t.transactionDetail.paymentFallbackName,
          amount: pt.amount,
        })),
        attachments,
        createdByName,
        notes: transaction.notes || null,
      });
    } finally {
      setPrintingPdf(false);
    }
  };

  const handleDuplicate = onDuplicate
    ? () => {
        onClose();
        setTimeout(() => onDuplicate(transaction), 200);
      }
    : undefined;

  // Di desktop, tombol Duplicate menggantikan icon close di header (close diwakili
  // klik di luar modal / Esc). Di mobile, tombol close tetap ada & Duplicate muncul
  // di footer. Tombol print PDF khusus piutang talangan (bukti pemberian pinjaman).
  const headerActions = (isLoanReceivable || handleDuplicate) ? (
    <>
      {isLoanReceivable && (
        <button
          onClick={handlePrintLoanReceivablePdf}
          disabled={printingPdf}
          title={t.transactionDetail.printLoanReceipt}
          aria-label={t.transactionDetail.printLoanReceipt}
          className={`flex ${HEADER_ICON_BUTTON} disabled:opacity-50 disabled:cursor-wait`}
        >
          {printingPdf ? <Loader2 className="w-[18px] h-[18px] animate-spin" /> : <Printer className="w-[18px] h-[18px]" />}
        </button>
      )}
      {handleDuplicate && (
        <button
          onClick={handleDuplicate}
          title={t.transactionDetail.duplicateBtn}
          aria-label={t.transactionDetail.duplicateBtn}
          className={`hidden sm:flex ${HEADER_ICON_BUTTON}`}
        >
          <Copy className="w-[18px] h-[18px]" />
        </button>
      )}
    </>
  ) : undefined;

  return (
    <>
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={
        <div className="flex flex-col gap-0.5">
          <div className="text-xs font-mono font-normal text-gray-400 dark:text-gray-500">
            #{numberOf(transaction)}
          </div>
          <div className="text-base font-semibold text-gray-800 dark:text-gray-100">
            {formatDateWithDay(transaction.date, locale)}
          </div>
        </div>
      }
      footer={showActions ? (
        <TransactionDetailFooter
          transaction={transaction}
          onClose={onClose}
          onEdit={onEdit}
          onDelete={onDelete}
          onDuplicate={handleDuplicate}
          onPost={onPost}
        />
      ) : undefined}
      headerAction={headerActions}
      closeButtonClassName={onDuplicate ? 'sm:hidden' : ''}
      back={previous && onShowRelatedTransaction ? {
        label: t.transactionDetail.backTo.replace('{number}', numberOf(previous)),
        onClick: () => {
          setTrail(steps.slice(0, -1));
          onShowRelatedTransaction(previous);
        },
      } : undefined}
      sideNavPrev={onNavigatePrev ? { onClick: onNavigatePrev, disabled: !hasPrev, title: t.transactionDetail.prevTransaction } : undefined}
      sideNavNext={onNavigateNext ? { onClick: onNavigateNext, disabled: !hasNext, title: t.transactionDetail.nextTransaction } : undefined}
    >
      <div className="space-y-6">
        {showWarning && warningExpanded && matchingWarning && (
          <MatchingWarningPanel
            warning={matchingWarning}
            onCreateCogsEntry={handleCreateCOGSEntry}
            onClose={() => setWarningExpanded(false)}
          />
        )}

        <TransactionAmountCard
          transaction={transaction}
          warningAction={showWarning && !warningExpanded && matchingWarning ? (
            <button
              onClick={() => setWarningExpanded(true)}
              title={matchingWarning.title}
              className="min-w-[24px] min-h-[24px] w-5 h-5 rounded-full border border-gray-300 dark:border-gray-500 text-gray-400 dark:text-gray-500 hover:border-gray-400 hover:text-gray-500 dark:hover:text-gray-300 transition-colors flex items-center justify-center flex-shrink-0"
            >
              <span className="text-[10px] font-bold leading-none">!</span>
            </button>
          ) : undefined}
        />

        {/* Info utama — deskripsi sebagai judul, lalu pihak terkait, tag, dan jurnal */}
        <div className="space-y-3">
          <div>
            {transaction.meta?.catalog_item?.name && (
              <span className="inline-flex items-center gap-1 mb-1.5 px-2 py-0.5 rounded-full text-xs font-medium bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300">
                {transaction.meta.catalog_item.name}
              </span>
            )}
            <p className="text-base font-semibold text-gray-900 dark:text-gray-100 leading-snug">
              <TransactionRefText
                text={transaction.description}
                businessId={transaction.business_id}
                onOpen={openRelated}
              />
            </p>
            <p className="mt-1 text-xs text-gray-500 dark:text-gray-400 flex items-center gap-1.5">
              {matchedContact && (
                <ContactIcon className="w-3.5 h-3.5 text-gray-400 dark:text-gray-500 flex-shrink-0" />
              )}
              {transaction.name ? (
                <Link
                  href={contactManageHref}
                  className="inline-flex items-center gap-1 font-medium text-gray-700 dark:text-gray-300 hover:text-indigo-600 dark:hover:text-indigo-300 hover:underline underline-offset-2 transition-colors"
                  title={t.transactionDetail.manageContacts}
                >
                  <span>{transaction.name}</span>
                </Link>
              ) : (
                <span className="font-medium text-gray-700 dark:text-gray-300">-</span>
              )}
              <span className="text-gray-300 dark:text-gray-600">·</span>
              <span>{counterpartyLabel}</span>
            </p>
          </div>

          <div className="flex items-start gap-2 flex-wrap">
            <TransactionTags
              key={transaction.id}
              transaction={transaction}
              allTags={allTags}
              onTransactionUpdated={onTransactionUpdated}
            />
          </div>

          <TransactionJournalView transaction={transaction} onShowRelatedTransaction={openRelated} />
        </div>

        <TransactionAttachments attachments={attachments} onOpenPreview={setPreviewIndex} />

        <SoldStockList stocks={soldStockTransactions} onShowRelatedTransaction={openRelated} />

        {/* Pelunasan piutang / hutang / dividen */}
        {settlementKind && onSettle && (
          <SettlementPanel
            key={transaction.id}
            kind={settlementKind}
            transaction={transaction}
            allTransactions={allTransactions}
            accounts={accounts}
            onSettle={onSettle}
            onPartialSettle={onPartialSettle}
            settleLoading={settleLoading}
            onShowRelatedTransaction={openRelated}
            extraActions={
              canInvoiceFromHere && !alreadyInvoiced ? (
                <button
                  type="button"
                  onClick={() => {
                    if (canInvoiceTransactions([transaction])) return; // toast sudah tampil
                    setShowInvoiceModal(true);
                  }}
                  className="shrink-0 flex items-center justify-center gap-1.5 px-3 py-2 text-sm font-medium text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-xl transition-colors"
                >
                  <CirclePlus className="w-4 h-4" />
                  {t.transactionDetail.invoiceShort}
                </button>
              ) : undefined
            }
            footer={
              canInvoiceFromHere && alreadyInvoiced ? (
                <div className="flex items-center justify-center gap-2 px-4 py-2 text-xs font-medium text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-900/20 rounded-lg">
                  <Receipt className="w-3.5 h-3.5" />
                  {t.transactionDetail.alreadyInvoiced}
                </div>
              ) : undefined
            }
          />
        )}

        {/* Pelunasan akhir piutang/dividen sudah tampil di riwayat pembayaran panel di atas */}
        <RelatedTransactions
          transaction={transaction}
          allTransactions={allTransactions}
          showSettledBy={settlementKind === null}
          onShowRelatedTransaction={openRelated}
        />

        <TransactionMetadata transaction={transaction} />

        <TransactionAuditHistory transactionId={transaction.id} accounts={accounts} />
      </div>
    </Modal>

    {previewIndex !== null && (
      <AttachmentLightbox
        attachments={attachments}
        index={previewIndex}
        onIndexChange={setPreviewIndex}
        onClose={() => setPreviewIndex(null)}
      />
    )}

    {showInvoiceModal && (
      <CreateInvoiceFromTransactionsModal
        isOpen={showInvoiceModal}
        onClose={() => setShowInvoiceModal(false)}
        transactions={[transaction]}
      />
    )}
    </>
  );
}
