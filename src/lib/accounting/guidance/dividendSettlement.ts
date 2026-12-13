/**
 * Dividend Settlement (Pelunasan Dividen)
 *
 * Mendukung dua mode pencatatan dividen:
 *   1. Cashout langsung — Dr Dividen / Cr Kas/Bank          (1 transaksi, selesai)
 *   2. Declare (commitment) — Dr Dividen / Cr Hutang Dividen (perlu pelunasan menyusul)
 *      → Pay (full/partial) — Dr Hutang Dividen / Cr Kas/Bank
 *
 * Bagian yang sama dengan piutang/hutang ada di settlementCore.ts.
 */

import type { Transaction, Account } from '@/types';
import { findDefaultCashAccount } from '@/lib/utils/quickTransactionHelper';
import {
  buildSettlementEntry,
  computeOutstanding,
  toOriginalCurrency,
  type SettlementPrefill,
} from './settlementCore';

/**
 * Returns the LIABILITY account flagged as Hutang Dividen for this business,
 * or null kalau belum ada (user perlu buat akun-nya dulu).
 */
export function findDividendPayableAccount(accounts: Account[]): Account | null {
  return (
    accounts.find(
      (acc) =>
        acc.is_active &&
        acc.account_type === 'LIABILITY' &&
        acc.is_dividend_payable
    ) ?? null
  );
}

/**
 * Returns true kalau akun ini adalah akun Dividen / Prive (EQUITY drawing).
 * Pakai flag persistent `is_dividend` (bukan string match nama).
 */
export function isDividendAccount(account: Account): boolean {
  return account.account_type === 'EQUITY' && account.is_dividend === true;
}

/**
 * Returns true kalau transaksi ini merepresentasikan DECLARATION dividen
 * (commitment yang belum dibayar):
 *   - double-entry: debit = akun Dividen (EQUITY), credit = akun Hutang Dividen (LIABILITY)
 */
export function isDividendDeclaration(transaction: Transaction): boolean {
  if (transaction.is_double_entry) {
    if (!transaction.debit_account || !transaction.credit_account) return false;
    return (
      transaction.debit_account.account_type === 'EQUITY' &&
      transaction.debit_account.is_dividend === true &&
      transaction.credit_account.account_type === 'LIABILITY' &&
      transaction.credit_account.is_dividend_payable === true
    );
  }
  return false;
}

/** Jumlah dividen yang di-declare (dalam mata uang asal bila multi-currency). */
export function getDividendLineAmount(transaction: Transaction): number {
  return transaction.original_amount ?? transaction.amount;
}

/**
 * Sisa dividen yang belum dibayar. Cicilan lama dijumlah dalam mata uang asal.
 */
export function getDividendOutstandingAmount(transaction: Transaction, paymentTxns?: Transaction[]): number {
  return computeOutstanding(
    transaction,
    getDividendLineAmount(transaction),
    paymentTxns,
    (p) => p.original_amount ?? p.amount
  );
}

/**
 * Pelunasan dividen PENUH: Dr Hutang Dividen (LIABILITY) | Cr Kas/Bank (FIN).
 */
export function buildDividendSettlementPrefill(
  original: Transaction,
  accounts: Account[],
  paymentTxns?: Transaction[]
): SettlementPrefill {
  const outstanding = getDividendOutstandingAmount(original, paymentTxns);
  return buildSettlementEntry(original, {
    debit_account_id: original.credit_account_id ?? '',
    credit_account_id: findDefaultCashAccount(accounts)?.id ?? '',
    amount: outstanding,
    original_amount: original.original_amount ?? outstanding,
    category: 'FIN',
    settlement_amount: outstanding,
  });
}

/**
 * Pelunasan dividen SEBAGIAN.
 */
export function buildDividendPartialSettlementPrefill(
  original: Transaction,
  partialAmount: number,
  accounts: Account[]
): SettlementPrefill {
  return buildSettlementEntry(original, {
    debit_account_id: original.credit_account_id ?? '',
    credit_account_id: findDefaultCashAccount(accounts)?.id ?? '',
    amount: partialAmount,
    original_amount: toOriginalCurrency(original, partialAmount),
    category: 'FIN',
    settlement_amount: partialAmount,
  });
}
