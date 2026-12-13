/**
 * Peta strategi pelunasan — satu pintu untuk piutang, hutang & dividen.
 *
 * Hook transaksi, panel pelunasan di modal detail, dan picker Journal Entry
 * memakai peta ini alih-alih bercabang tiga di setiap tempat. Aturan detail
 * tiap jenis tetap di modul masing-masing (receivable/payable/dividendSettlement.ts).
 */

import type { Account, Transaction } from '@/types';
import {
  isReceivableTransaction,
  getReceivableLineAmount,
  getOutstandingAmount,
  getReceivableAccount,
  buildSettlementPrefill,
  buildPartialSettlementPrefill,
} from './receivableSettlement';
import {
  isPayableTransaction,
  getPayableLineAmount,
  getPayableOutstandingAmount,
  getPayableAccount,
  buildPayableSettlementPrefill,
  buildPayablePartialSettlementPrefill,
} from './payableSettlement';
import {
  isDividendDeclaration,
  getDividendLineAmount,
  getDividendOutstandingAmount,
  buildDividendSettlementPrefill,
  buildDividendPartialSettlementPrefill,
} from './dividendSettlement';
import type { SettlementPrefill } from './settlementCore';

export type SettlementKind = 'receivable' | 'payable' | 'dividend';

export interface SettlementStrategy {
  /** Transaksi ini termasuk jenis tersebut (belum melihat status lunas). */
  matches: (t: Transaction) => boolean;
  /**
   * Sisi kas pada jurnal pelunasan: piutang Dr Kas | Cr Piutang,
   * hutang & dividen Dr Kewajiban | Cr Kas.
   */
  cashSide: 'debit' | 'credit';
  /** Total yang harus dilunasi — baris piutang/hutang, bukan gross header amount. */
  getTotal: (t: Transaction) => number;
  getOutstanding: (t: Transaction, paymentTxns?: Transaction[]) => number;
  /** Akun piutang/hutang yang dilunasi (sisi lawan kas pada jurnal pelunasan). */
  getSettledAccount: (t: Transaction) => { id: string; account: Account | null | undefined };
  buildFull: (t: Transaction, accounts: Account[], paymentTxns?: Transaction[]) => SettlementPrefill;
  buildPartial: (t: Transaction, amount: number, accounts: Account[]) => SettlementPrefill;
}

export const SETTLEMENT_KINDS: Record<SettlementKind, SettlementStrategy> = {
  receivable: {
    matches: isReceivableTransaction,
    cashSide: 'debit',
    getTotal: getReceivableLineAmount,
    getOutstanding: getOutstandingAmount,
    getSettledAccount: getReceivableAccount,
    buildFull: buildSettlementPrefill,
    buildPartial: buildPartialSettlementPrefill,
  },
  payable: {
    matches: isPayableTransaction,
    cashSide: 'credit',
    getTotal: getPayableLineAmount,
    getOutstanding: getPayableOutstandingAmount,
    getSettledAccount: getPayableAccount,
    buildFull: buildPayableSettlementPrefill,
    buildPartial: buildPayablePartialSettlementPrefill,
  },
  dividend: {
    matches: isDividendDeclaration,
    cashSide: 'credit',
    getTotal: getDividendLineAmount,
    getOutstanding: getDividendOutstandingAmount,
    getSettledAccount: (t) => ({ id: t.credit_account_id ?? '', account: t.credit_account }),
    buildFull: buildDividendSettlementPrefill,
    buildPartial: buildDividendPartialSettlementPrefill,
  },
};

/**
 * Jenis pelunasan yang berlaku untuk satu transaksi (untuk panel di modal detail).
 * Urutan penting: deklarasi dividen juga mengkredit LIABILITY (lolos deteksi
 * hutang), dan transaksi yang sekaligus piutang & hutang diperlakukan sebagai
 * piutang — sama dengan urutan panel sebelum dikonsolidasi.
 */
export function getSettlementKind(t: Transaction): SettlementKind | null {
  if (isDividendDeclaration(t)) return 'dividend';
  if (isReceivableTransaction(t)) return 'receivable';
  if (isPayableTransaction(t)) return 'payable';
  return null;
}
