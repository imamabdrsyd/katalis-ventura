/**
 * Receivable Settlement (Pelunasan Piutang)
 * Deteksi transaksi piutang & bentuk jurnal pelunasannya. Bagian yang sama
 * dengan hutang/dividen ada di settlementCore.ts.
 */

import type { Transaction, TransactionCategory, Account } from '@/types';
import { findDefaultCashAccount } from '@/lib/utils/quickTransactionHelper';
import {
  isTradeReceivableAccount,
  isAnyReceivableAccount,
} from '@/lib/accounting/classification';
import {
  buildSettlementEntry,
  computeOutstanding,
  toOriginalCurrency,
  type SettlementPrefill,
} from './settlementCore';

export {
  isSettled,
  isSettlementEntry,
  getPartialSettlementIds,
} from './settlementCore';

/**
 * Returns true if the transaction represents ANY receivable (piutang),
 * including both trade receivables (piutang usaha) and advances/talangan.
 *
 * Used by the settlement flow — any kind of receivable can be settled.
 */
export function isReceivableTransaction(transaction: Transaction): boolean {
  // Multi-line dicek lebih dulu: transaksi multi-line punya is_double_entry = TRUE
  // (lihat update_multi_line_transaction RPC), tapi debit_account-nya NULL karena
  // akun ada di journal_lines. Cek struktur multi-line dulu agar tidak salah jalur.
  if (transaction.is_multi_line && transaction.journal_lines) {
    return transaction.journal_lines.some(
      (line) => line.debit_amount > 0 && isAnyReceivableAccount(line.account)
    );
  }

  if (transaction.is_double_entry) {
    return isAnyReceivableAccount(transaction.debit_account);
  }

  return false;
}

/**
 * Returns true if the transaction represents a TRADE receivable only (piutang usaha):
 * - Excludes talangan/advance/loan receivable
 * - Used for AR aging report and invoice generation
 */
export function isTradeReceivableTransaction(transaction: Transaction): boolean {
  // Multi-line dicek lebih dulu (lihat catatan di isReceivableTransaction).
  if (transaction.is_multi_line && transaction.journal_lines) {
    return transaction.journal_lines.some(
      (line) => line.debit_amount > 0 && isTradeReceivableAccount(line.account)
    );
  }

  if (transaction.is_double_entry) {
    return isTradeReceivableAccount(transaction.debit_account);
  }

  return false;
}

/**
 * Returns the receivable (piutang) amount yang sebenarnya tercatat pada transaksi —
 * yaitu net debit pada akun receivable saja, BUKAN total header `amount`.
 *
 * Penting untuk multi-line: pada transaksi seperti penjualan OTA, `transaction.amount`
 * = total debit (gross revenue, mis. 1.200.000), tapi yang menjadi piutang & yang akan
 * masuk ke kas hanyalah baris akun piutang (net diterima, mis. 969.563). Baris beban
 * (komisi/biaya/pajak) sudah memotong gross di muka. Memakai header `amount` membuat
 * settlement meng-overstate kas masuk & meng-overclear piutang (lihat Issue #26).
 *
 * Single double-entry: baris piutang = seluruh `transaction.amount`, jadi sama saja.
 */
export function getReceivableLineAmount(transaction: Transaction): number {
  if (transaction.is_multi_line && transaction.journal_lines) {
    const net = transaction.journal_lines
      .filter((l) => isAnyReceivableAccount(l.account))
      .reduce((sum, l) => sum + (l.debit_amount - l.credit_amount), 0);
    // Fallback ke header amount kalau (tak terduga) tidak ada baris receivable terdeteksi.
    return net > 0 ? net : transaction.amount;
  }
  return transaction.amount;
}

/**
 * Sisa piutang yang belum dilunasi (net baris piutang, bukan gross header amount).
 */
export function getOutstandingAmount(transaction: Transaction, paymentTxns?: Transaction[]): number {
  return computeOutstanding(transaction, getReceivableLineAmount(transaction), paymentTxns);
}

/**
 * Akun piutang yang dikredit saat pelunasan.
 * Single double-entry: akun debit. Multi-line: baris debit pertama yang mengenai
 * akun piutang — konsisten dengan isReceivableTransaction. Penjualan campuran
 * (Dr Bank + Dr Piutang) tidak boleh memilih baris Bank hanya karena ASSET
 * pertama (audit ACC-H2).
 */
export function getReceivableAccount(
  original: Transaction
): { id: string; account: Account | null | undefined } {
  if (original.is_multi_line && original.journal_lines) {
    const line = original.journal_lines.find(
      (l) => l.debit_amount > 0 && isAnyReceivableAccount(l.account)
    );
    if (line) return { id: line.account_id, account: line.account };
  }
  return { id: original.debit_account_id!, account: original.debit_account };
}

/**
 * Kategori pelunasan mengikuti akun piutangnya:
 * - Talangan/advance (FIN) → FIN (penerimaan kembali dana, bukan revenue)
 * - Piutang usaha → EARN (pelunasan dari customer)
 */
function getSettlementCategory(original: Transaction): TransactionCategory {
  if (original.is_multi_line && original.journal_lines) {
    const line = original.journal_lines.find(
      (l) => l.debit_amount > 0 && isAnyReceivableAccount(l.account)
    );
    if (line?.account?.default_category === 'FIN') return 'FIN';
  }
  if (original.debit_account?.default_category === 'FIN') return 'FIN';
  return 'EARN';
}

/**
 * Pelunasan PENUH: Dr Kas/Bank | Cr Piutang (EARN, atau FIN untuk talangan).
 */
export function buildSettlementPrefill(
  original: Transaction,
  accounts: Account[],
  paymentTxns?: Transaction[]
): SettlementPrefill {
  const outstanding = getOutstandingAmount(original, paymentTxns);
  return buildSettlementEntry(original, {
    debit_account_id: findDefaultCashAccount(accounts)?.id ?? '',
    credit_account_id: getReceivableAccount(original).id,
    amount: outstanding,
    original_amount: original.original_amount ?? outstanding,
    category: getSettlementCategory(original),
    settlement_amount: outstanding,
  });
}

/**
 * Pelunasan SEBAGIAN: Dr Kas/Bank | Cr Piutang (EARN, atau FIN untuk talangan).
 */
export function buildPartialSettlementPrefill(
  original: Transaction,
  partialAmount: number,
  accounts: Account[]
): SettlementPrefill {
  return buildSettlementEntry(original, {
    debit_account_id: findDefaultCashAccount(accounts)?.id ?? '',
    credit_account_id: getReceivableAccount(original).id,
    amount: partialAmount,
    original_amount: toOriginalCurrency(original, partialAmount),
    category: getSettlementCategory(original),
    settlement_amount: partialAmount,
  });
}
