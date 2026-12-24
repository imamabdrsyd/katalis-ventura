/**
 * Inti pelunasan yang sama untuk piutang, hutang & dividen: penanda di `meta`,
 * hitung sisa, dan bentuk transaksi pelunasan.
 *
 * Aturan per jenis (deteksi, akun yang dilunasi, kategori, jumlah valas) ada di
 * receivableSettlement.ts / payableSettlement.ts / dividendSettlement.ts.
 * Peta strateginya — yang dipakai hook, modal detail & picker Journal Entry —
 * ada di settlement.ts.
 */

import type { Transaction, TransactionCategory } from '@/types';
import { todayLocal } from '@/lib/utils/date';

/** Data transaksi pelunasan yang dikirim ke RPC `settle_transaction`. */
export interface SettlementPrefill {
  debit_account_id: string;
  credit_account_id: string;
  amount: number;
  original_amount?: number | null;
  currency_code?: string | null;
  fx_rate?: number | null;
  fx_rate_date?: string | null;
  date: string;
  name: string;
  description: string;
  category: TransactionCategory;
  is_double_entry: true;
  account: string;
  status: 'posted';
  meta: {
    settlement_of_transaction_id: string;
    settlement_amount?: number;
  };
}

/** Sudah lunas penuh (RPC menulis `settled_by_transaction_id` saat pelunasan akhir). */
export function isSettled(transaction: Transaction): boolean {
  return !!transaction.meta?.settled_by_transaction_id;
}

/** Transaksi ini sendiri adalah pelunasan dari transaksi lain. */
export function isSettlementEntry(transaction: Transaction): boolean {
  return !!transaction.meta?.settlement_of_transaction_id;
}

/** ID transaksi cicilan (pelunasan sebagian) yang sudah tercatat. */
export function getPartialSettlementIds(transaction: Transaction): string[] {
  return transaction.meta?.partial_settlements ?? [];
}

/** Semua pembayaran: cicilan + pelunasan akhir (bila sudah lunas). */
export function getSettlementPaymentIds(transaction: Transaction): string[] {
  const partialIds = getPartialSettlementIds(transaction);
  const finalId = transaction.meta?.settled_by_transaction_id;
  return finalId && !partialIds.includes(finalId) ? [...partialIds, finalId] : partialIds;
}

/**
 * Sisa yang belum dilunasi:
 * - lunas → 0
 * - `meta.remaining_amount` (ditulis RPC settle_transaction) bila ada
 * - kalau tidak: `total` dikurangi cicilan yang tercatat — data cicilan lama
 *   sebelum `remaining_amount` disimpan di DB.
 */
export function computeOutstanding(
  transaction: Transaction,
  total: number,
  paymentTxns?: Transaction[],
  paidOf: (payment: Transaction) => number = (p) => p.amount
): number {
  if (isSettled(transaction)) return 0;
  if (transaction.meta?.remaining_amount !== undefined) {
    return Math.max(0, transaction.meta.remaining_amount);
  }
  if (paymentTxns && paymentTxns.length > 0) {
    const partialIds = getPartialSettlementIds(transaction);
    const related = paymentTxns.filter((p) => partialIds.includes(p.id));
    if (related.length > 0) {
      const totalPaid = related.reduce((sum, p) => sum + paidOf(p), 0);
      return Math.max(0, total - totalPaid);
    }
  }
  return total;
}

/** Jumlah rupiah dikonversi ke mata uang transaksi asal (kurs transaksi asal). */
export function toOriginalCurrency(original: Transaction, amountIdr: number): number {
  return original.currency_code && original.currency_code !== 'IDR' && original.fx_rate
    ? amountIdr / original.fx_rate
    : amountIdr;
}

interface SettlementEntryFields {
  debit_account_id: string;
  credit_account_id: string;
  amount: number;
  original_amount: number | null | undefined;
  category: TransactionCategory;
  /** Dicatat di meta transaksi pelunasan; hutang tidak mencatatnya. */
  settlement_amount?: number;
}

/** Bentuk transaksi pelunasan: double-entry, posted, bertanggal hari ini. */
export function buildSettlementEntry(
  original: Transaction,
  fields: SettlementEntryFields
): SettlementPrefill {
  const today = todayLocal();
  const { settlement_amount, ...rest } = fields;
  return {
    ...rest,
    currency_code: original.currency_code ?? 'IDR',
    fx_rate: original.fx_rate ?? 1,
    fx_rate_date: today,
    date: today,
    name: original.name,
    description: original.description,
    is_double_entry: true,
    account: '',
    status: 'posted',
    meta:
      settlement_amount === undefined
        ? { settlement_of_transaction_id: original.id }
        : { settlement_of_transaction_id: original.id, settlement_amount },
  };
}
