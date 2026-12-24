'use client';

import { useState, useCallback, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { Modal } from '@/components/ui/Modal';
import { QuickTransactionForm } from './QuickTransactionForm';
import { MultiLineJournalForm } from './MultiLineJournalForm';
import type { MultiLineFormData } from './MultiLineJournalForm';
import { OcrResultPreviewModal } from './OcrResultPreviewModal';
import { useBusinessContext } from '@/context/BusinessContext';
import { useLanguage } from '@/context/LanguageContext';
import * as transactionsApi from '@/lib/api/transactions';
import { getAccounts } from '@/lib/api/accounts';
import { findCogsAccount } from '@/lib/utils/inventoryHelper';
import { showTransactionSavedToast } from '@/lib/transactionToast';
import { isManagerRole } from '@/lib/roles';
import type { Transaction, Account } from '@/types';
import type { TransactionFormData } from './TransactionForm';
import type { OcrResult } from '@/lib/ocr/types';
import { getErrorMessage } from '@/lib/utils';

/**
 * Modal Entri Cepat global (dipasang sekali di dashboard layout). Pemicunya ada
 * di luar komponen ini: tombol header (desktop), FAB "+" mobile, CTA halaman
 * transaksi (lewat OPEN_QUICK_ADD_EVENT), dan FAB AI. Hanya untuk manager.
 */

/**
 * Event window untuk membuka Entri Cepat global dari halaman mana pun
 * (state modalnya hidup di dashboard layout). Pasangan dari 'transaction-saved'.
 */
export const OPEN_QUICK_ADD_EVENT = 'open-quick-add';

export function FloatingQuickAdd({
  isOpen: controlledIsOpen,
  onOpenChange,
}: {
  isOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
} = {}) {
  const router = useRouter();
  const { user, activeBusinessId: businessId, userRole } = useBusinessContext();
  const canManage = isManagerRole(userRole);
  const { t, locale } = useLanguage();

  const [internalIsOpen, setInternalIsOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [accounts, setAccounts] = useState<Account[]>([]);

  // OCR preview & multi-line state
  const [ocrPreviewResult, setOcrPreviewResult] = useState<OcrResult | null>(null);
  const [pendingOcrApply, setPendingOcrApply] = useState<OcrResult | null>(null);
  const [multiLineOcrPrefill, setMultiLineOcrPrefill] = useState<MultiLineFormData | null>(null);

  // Use controlled state if provided, otherwise use internal state
  const isOpen = controlledIsOpen !== undefined ? controlledIsOpen : internalIsOpen;
  const setIsOpen = onOpenChange || setInternalIsOpen;

  // Fetch transactions and accounts when modal opens
  useEffect(() => {
    if (isOpen && businessId) {
      transactionsApi.getTransactions(businessId).then(setTransactions).catch(() => {});
      getAccounts(businessId).then(setAccounts).catch(() => {});
    }
  }, [isOpen, businessId]);

  // keepOpen = "Simpan & tambah lagi": modal tetap terbuka, form mengosongkan
  // dirinya sendiri bila fungsi ini mengembalikan true.
  const createQuickTransaction = useCallback(
    async (data: TransactionFormData, keepOpen: boolean): Promise<boolean> => {
      if (!businessId || !user) return false;
      setSaving(true);
      try {
        const createdTransaction = await transactionsApi.createTransaction({
          ...data,
          business_id: businessId,
          created_by: user.id,
        });
        if (!keepOpen) setIsOpen(false);
        window.dispatchEvent(new CustomEvent('transaction-saved'));
        showTransactionSavedToast({
          message: t.journalEntry.form.savedToast,
          createdAt: createdTransaction.created_at,
          locale,
          onOpenDetail: () => router.push(`/transactions?detail=${createdTransaction.id}`),
        });
        return true;
      } catch (err) {
        toast.error(getErrorMessage(err, t.quickForm.addFailed));
        return false;
      } finally {
        setSaving(false);
      }
    },
    [businessId, router, setIsOpen, user, t, locale]
  );

  const handleSubmit = useCallback(
    async (data: TransactionFormData) => {
      await createQuickTransaction(data, false);
    },
    [createQuickTransaction]
  );

  const handleSubmitAndContinue = useCallback(
    (data: TransactionFormData) => createQuickTransaction(data, true),
    [createQuickTransaction]
  );

  const handleSaveDraft = useCallback(
    async (data: TransactionFormData) => {
      if (!businessId || !user) return;
      setSaving(true);
      try {
        await transactionsApi.createTransaction({
          ...data,
          business_id: businessId,
          created_by: user.id,
          status: 'draft',
        });
        setIsOpen(false);
        window.dispatchEvent(new CustomEvent('transaction-saved'));
        toast.success(t.quickForm.draftSavedToast);
      } catch (err) {
        toast.error(getErrorMessage(err, t.quickForm.draftFailed));
      } finally {
        setSaving(false);
      }
    },
    [businessId, setIsOpen, user, t]
  );

  const handleSubmitMultiLine = useCallback(
    async (data: MultiLineFormData) => {
      if (!businessId || !user) return;
      setSaving(true);
      try {
        const created = await transactionsApi.createMultiLineTransaction({
          business_id: businessId,
          created_by: user.id,
          date: data.date,
          category: data.category,
          name: data.name,
          description: data.description,
          notes: data.notes,
          journal_lines: data.journal_lines,
          attachments: data.attachments,
        });
        setIsOpen(false);
        setMultiLineOcrPrefill(null);
        window.dispatchEvent(new CustomEvent('transaction-saved'));
        showTransactionSavedToast({
          message: t.quickForm.multiLineSavedToast,
          createdAt: created.created_at,
          locale,
          onOpenDetail: () => router.push(`/transactions?detail=${created.id}`),
        });
      } catch (err) {
        toast.error(getErrorMessage(err, t.quickForm.journalFailed));
      } finally {
        setSaving(false);
      }
    },
    [businessId, router, setIsOpen, user, t, locale]
  );

  const handleCloseModal = useCallback(() => {
    setIsOpen(false);
    setMultiLineOcrPrefill(null);
    setOcrPreviewResult(null);
    setPendingOcrApply(null);
  }, [setIsOpen]);

  const handleConvertStockToCOGS = useCallback(
    async (transactionIds: string[]) => {
      if (transactionIds.length === 0) return;
      const cogsAccount = findCogsAccount(accounts);
      if (!cogsAccount) {
        throw new Error(t.quickForm.noCogsAccount);
      }
      for (const txId of transactionIds) {
        await transactionsApi.updateTransaction(txId, {
          debit_account_id: cogsAccount.id,
        });
      }
    },
    [accounts, t]
  );

  if (!canManage || !businessId) return null;

  const ocrSidePanel = ocrPreviewResult ? (
    <OcrResultPreviewModal
      result={ocrPreviewResult}
      accounts={accounts}
      onChooseSingle={(result) => {
        setPendingOcrApply(result);
        setOcrPreviewResult(null);
      }}
      onChooseMultiLine={(data) => {
        setMultiLineOcrPrefill(data);
        setOcrPreviewResult(null);
      }}
      onClose={() => setOcrPreviewResult(null)}
    />
  ) : null;

  return (
    <>
      {/* Quick Add Modal */}
      <Modal
        isOpen={isOpen}
        onClose={handleCloseModal}
        title={multiLineOcrPrefill ? t.transactions.multiItemJournal : t.transactions.addTransaction}
        size={multiLineOcrPrefill ? '3xl' : 'md'}
        sidePanel={ocrSidePanel}
        confirmOnClose
      >
        {multiLineOcrPrefill ? (
          <MultiLineJournalForm
            initialData={multiLineOcrPrefill}
            onSubmit={handleSubmitMultiLine}
            onCancel={handleCloseModal}
            loading={saving}
            businessId={businessId}
            submitLabel={t.journalEntry.form.saveJournal}
          />
        ) : (
          <QuickTransactionForm
            onSubmit={handleSubmit}
            onSubmitAndContinue={handleSubmitAndContinue}
            onSaveDraft={handleSaveDraft}
            onCancel={() => setIsOpen(false)}
            loading={saving}
            businessId={businessId}
            transactions={transactions}
            onConvertStockToCOGS={handleConvertStockToCOGS}
            onOcrResult={setOcrPreviewResult}
            pendingOcrApply={pendingOcrApply}
          />
        )}
      </Modal>
    </>
  );
}
