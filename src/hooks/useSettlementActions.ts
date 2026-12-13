'use client';

import { useCallback } from 'react';
import { toast } from 'sonner';
import * as transactionsApi from '@/lib/api/transactions';
import { SETTLEMENT_KINDS, type SettlementKind } from '@/lib/accounting/guidance/settlement';
import { getPartialSettlementIds } from '@/lib/accounting/guidance/settlementCore';
import { useLanguage } from '@/context/LanguageContext';
import type { Account, Transaction } from '@/types';

interface Options {
  accounts: Account[];
  allTransactions: Transaction[];
  /** Transaksi asal dengan meta terbaru — untuk menyegarkan modal detail. */
  onSettled: (updated: Transaction) => void;
  invalidateTransactions: () => void;
  setSaving: (saving: boolean) => void;
}

/**
 * Pelunasan piutang / hutang / dividen lewat RPC settle_transaction — insert
 * pelunasan + update meta transaksi asal secara atomik dengan FOR UPDATE lock
 * di DB (migration 073). Aturan per jenis ada di SETTLEMENT_KINDS.
 */
export function useSettlementActions({
  accounts,
  allTransactions,
  onSettled,
  invalidateTransactions,
  setSaving,
}: Options) {
  const { t: i18n } = useLanguage();

  const settle = useCallback(async (
    kind: SettlementKind,
    original: Transaction,
    partialAmount?: number
  ) => {
    const strategy = SETTLEMENT_KINDS[kind];
    const partialIds = getPartialSettlementIds(original);
    const paymentTxns = allTransactions.filter((p) => partialIds.includes(p.id));
    const outstanding = strategy.getOutstanding(original, paymentTxns);
    if (partialAmount !== undefined && (partialAmount <= 0 || partialAmount >= outstanding)) {
      throw new Error(i18n.settlement.invalidPartialAmount);
    }

    const { updated_meta } = await transactionsApi.settleTransaction({
      originalTransactionId: original.id,
      settlementData:
        partialAmount === undefined
          ? strategy.buildFull(original, accounts, paymentTxns)
          : strategy.buildPartial(original, partialAmount, accounts),
      partialAmount,
      outstandingAmount: outstanding,
    });

    onSettled({ ...original, meta: updated_meta });
    invalidateTransactions();
    toast.success(i18n.settlement.success[kind][partialAmount === undefined ? 'full' : 'partial']);
  }, [accounts, allTransactions, onSettled, invalidateTransactions, i18n]);

  /** Pelunasan penuh — error ditampilkan sebagai toast. */
  const handleSettle = useCallback(async (kind: SettlementKind, original: Transaction) => {
    setSaving(true);
    try {
      await settle(kind, original);
    } catch (err) {
      toast.error(err instanceof Error && err.message ? err.message : i18n.journalEntry.picker.failed);
    } finally {
      setSaving(false);
    }
  }, [settle, setSaving, i18n]);

  /** Pelunasan sebagian — error dilempar ke pemanggil (panel menampilkannya inline). */
  const handlePartialSettle = useCallback(async (
    kind: SettlementKind,
    original: Transaction,
    partialAmount: number
  ) => {
    setSaving(true);
    try {
      await settle(kind, original, partialAmount);
    } finally {
      setSaving(false);
    }
  }, [settle, setSaving]);

  return { handleSettle, handlePartialSettle };
}
