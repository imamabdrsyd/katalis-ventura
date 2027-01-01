/**
 * Payable Settlement (Pelunasan Hutang)
 * Deteksi transaksi hutang & bentuk jurnal pelunasannya — sisi AP dari
 * receivableSettlement.ts. Bagian yang sama ada di settlementCore.ts.
 */

import type { Transaction, Account } from '@/types';
import { findDefaultCashAccount } from '@/lib/utils/quickTransactionHelper';
import { isAnyPayableAccount, isOperatingPayableAccount } from '@/lib/accounting/classification';
import {
  buildSettlementEntry,
  computeOutstanding,
  type SettlementPrefill,
} from './settlementCore';

/**
 * Penangguhan pendapatan: Dr Pendapatan | Cr Pendapatan Diterima Dimuka.
 * Kewajibannya selesai saat pendapatan diakui (Dr Kewajiban | Cr Pendapatan),
 * bukan dengan membayar kas, jadi bukan hutang yang bisa dilunasi.
 *
 * Kredit ke hutang usaha tetap hutang: itu refund ke pelanggan yang belum dibayar.
 */
function isRevenueDeferral(transaction: Transaction): boolean {
  return (
    transaction.debit_account?.account_type === 'REVENUE' &&
    !isOperatingPayableAccount(transaction.credit_account)
  );
}

/**
 * Returns true if the transaction represents a payable (hutang) yang bisa dilunasi:
 * - is double-entry: akun kredit adalah LIABILITY
 * - OR is multi-line: ada baris kredit yang mengenai akun LIABILITY
 *
 * Kedua jalur memakai classifier yang sama (isAnyPayableAccount). Sebelumnya jalur
 * double-entry menambah tes nama /hutang|utang|payable/, sementara jalur multi-line
 * tidak — akibatnya pinjaman dengan nama akun seperti "Flexi Cash" atau "Credit Card"
 * hanya terdeteksi kalau kebetulan dicatat multi-line, dan hilang dari picker
 * pelunasan kalau dicatat sebagai double-entry biasa.
 */
export function isPayableTransaction(transaction: Transaction): boolean {
  // Multi-line dicek lebih dulu: transaksi multi-line punya is_double_entry = TRUE
  // (lihat update_multi_line_transaction RPC) tapi credit_account-nya NULL karena
  // akun ada di journal_lines. Cek struktur multi-line dulu agar tidak salah jalur.
  if (transaction.is_multi_line && transaction.journal_lines) {
    return transaction.journal_lines.some(
      (line) => line.credit_amount > 0 && isAnyPayableAccount(line.account)
    );
  }

  // Single double-entry path
  if (transaction.is_double_entry) {
    return isAnyPayableAccount(transaction.credit_account) && !isRevenueDeferral(transaction);
  }

  return false;
}

/**
 * Returns the payable (hutang) amount yang sebenarnya tercatat pada transaksi —
 * yaitu net credit pada baris akun LIABILITY saja, BUKAN total header `amount`.
 *
 * Penting untuk multi-line: pembelian Dr Peralatan 10jt / Cr Kas 3jt + Cr Hutang 7jt
 * punya header amount 10jt, tapi hutangnya hanya 7jt. Memakai header amount membuat
 * pelunasan meng-overclear hutang & meng-overstate kas keluar (mirror Issue #26
 * sisi AP — audit 2026-06-11, ACC-H1).
 *
 * Single double-entry: baris hutang = seluruh `transaction.amount`, jadi sama saja.
 */
export function getPayableLineAmount(transaction: Transaction): number {
  if (transaction.is_multi_line && transaction.journal_lines) {
    const net = transaction.journal_lines
      .filter((l) => l.account?.account_type === 'LIABILITY')
      .reduce((sum, l) => sum + (l.credit_amount - l.debit_amount), 0);
    // Fallback ke header amount kalau (tak terduga) tidak ada baris liability terdeteksi.
    return net > 0 ? net : transaction.amount;
  }
  return transaction.amount;
}

/**
 * Sisa hutang yang belum dibayar (net baris hutang, bukan gross header amount).
 */
export function getPayableOutstandingAmount(transaction: Transaction, paymentTxns?: Transaction[]): number {
  return computeOutstanding(transaction, getPayableLineAmount(transaction), paymentTxns);
}

/**
 * Akun hutang yang didebit saat pelunasan.
 * Single double-entry: akun kredit. Multi-line: baris kredit pertama yang
 * mengenai akun hutang.
 */
export function getPayableAccount(
  original: Transaction
): { id: string; account: Account | null | undefined } {
  if (original.is_multi_line && original.journal_lines) {
    const line = original.journal_lines.find(
      (l) => l.credit_amount > 0 && isAnyPayableAccount(l.account)
    );
    if (line) return { id: line.account_id, account: line.account };
  }
  return { id: original.credit_account_id!, account: original.credit_account };
}

/**
 * Pelunasan PENUH: Dr Hutang (LIABILITY) | Cr Kas/Bank (FIN).
 * Bukan kebalikan jurnal asal.
 */
export function buildPayableSettlementPrefill(
  original: Transaction,
  accounts: Account[],
  paymentTxns?: Transaction[]
): SettlementPrefill {
  const outstanding = getPayableOutstandingAmount(original, paymentTxns);
  return buildSettlementEntry(original, {
    debit_account_id: getPayableAccount(original).id,
    credit_account_id: findDefaultCashAccount(accounts)?.id ?? '',
    amount: outstanding,
    original_amount: original.is_multi_line ? outstanding : (original.original_amount ?? outstanding),
    category: 'FIN',
  });
}

/**
 * Cicilan hutang: jurnal sama dengan pelunasan penuh, jumlahnya `partialAmount`.
 */
export function buildPayablePartialSettlementPrefill(
  original: Transaction,
  partialAmount: number,
  accounts: Account[]
): SettlementPrefill {
  return buildSettlementEntry(original, {
    debit_account_id: getPayableAccount(original).id,
    credit_account_id: findDefaultCashAccount(accounts)?.id ?? '',
    amount: partialAmount,
    original_amount: partialAmount,
    category: 'FIN',
  });
}
