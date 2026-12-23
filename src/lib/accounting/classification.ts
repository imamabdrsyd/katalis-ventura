/**
 * Account Classification Helpers
 *
 * Pusat logika klasifikasi akun: kas & setara kas, piutang usaha (trade
 * receivable), dan hutang operasional (operating payable). Dipakai oleh:
 *   - calculateBalanceSheet() / calculateCashFlow() di calculations.ts
 *   - classifyCashFlow() di calculations.ts (IAS 7 / PSAK 2)
 *   - receivableSettlement.ts (deteksi pelunasan piutang)
 *   - useArApAging.ts (laporan aging)
 *
 * Kas & setara kas: flag-only (lihat isCashAccount).
 *
 * Piutang & hutang: flag-first dengan heuristic fallback.
 *   1. Jika kolom DB is_trade_receivable / is_operating_payable di-set (TRUE/FALSE
 *      eksplisit), gunakan itu. Ini diisi oleh migration 085 saat backfill atau
 *      saat user toggle di AccountForm.
 *   2. Jika flag tidak ada (data lama sebelum migration, atau akun yang belum
 *      di-classify), fallback ke heuristic berbasis default_category + nama akun.
 *
 * Ini memastikan:
 *   - Bisnis yang pakai nama akun standar tetap jalan tanpa migration data
 *   - Bisnis yang pakai nama akun custom ("Tagihan Pelanggan", "Outstanding
 *     Bills") bisa ditandai eksplisit lewat UI toggle → tetap ter-klasifikasi
 *     dengan benar di Cash Flow Statement
 */

import type { Account, Transaction } from '@/types';

// ─────────────────── Kas & Setara Kas ───────────────────

/**
 * Apakah akun ini kas / setara kas (Kas, Bank, e-wallet, deposito jangka
 * pendek)? Dasar Laporan Arus Kas dan baris "Kas & Setara Kas" di Neraca.
 * Ini SATU-SATUNYA predikat kas di aplikasi.
 *
 * Sengaja flag-only, TANPA fallback kode 1100/1200:
 *   - Kode bukan penanda yang andal. CoA custom bisa memakai 1100/1200 untuk
 *     akun induk "Current Assets"/"Fixed Assets" (migrasi 071 sengaja tidak
 *     mem-flag-nya), sedangkan rekening kas custom (mis. 1101 Kas Kecil)
 *     tidak berkode 1100/1200.
 *   - Fallback kode dulu menutupi Issue #43: create_default_accounts berhenti
 *     memasang flag (regresi migrasi 090), Neraca tetap tampak benar karena
 *     fallback, sementara Arus Kas (flag-only) kosong — tanpa ada yang sadar.
 *
 * Konsekuensinya, query yang memuat akun untuk predikat ini wajib menyertakan
 * kolom is_cash_equivalent (pakai `accounts(*)`, jangan select parsial).
 */
export function isCashAccount(
  account: Pick<Account, 'account_type' | 'is_cash_equivalent'> | null | undefined
): boolean {
  return account?.account_type === 'ASSET' && account.is_cash_equivalent === true;
}

export type CashDirection = 'in' | 'out' | 'neutral';

/**
 * Arah uang sebuah transaksi, dilihat dari akun kas/setara kas yang disentuhnya.
 *   - multi-line   → net (debit − kredit) baris kas; tidak menyentuh kas atau
 *                    net 0 (transfer antar rekening) = 'neutral'
 *   - double-entry → debit kas = 'in', kredit kas = 'out', selain itu 'neutral'
 *                    (mis. penjualan kredit Dr Piutang / Cr Pendapatan, beban akrual)
 *   - legacy (tanpa akun) → tebakan kategori: EARN/FIN = 'in', lainnya 'out'
 */
export function getCashDirection(txn: Transaction): CashDirection {
  const lines = txn.journal_lines ?? [];
  if (lines.length > 0) {
    let net = 0;
    let touchesCash = false;
    for (const line of lines) {
      if (!isCashAccount(line.account)) continue;
      touchesCash = true;
      net += line.debit_amount - line.credit_amount;
    }
    if (!touchesCash || net === 0) return 'neutral';
    return net > 0 ? 'in' : 'out';
  }
  if (txn.is_double_entry && (txn.debit_account || txn.credit_account)) {
    if (isCashAccount(txn.debit_account)) return 'in';
    if (isCashAccount(txn.credit_account)) return 'out';
    return 'neutral';
  }
  return txn.category === 'EARN' || txn.category === 'FIN' ? 'in' : 'out';
}

/**
 * Perubahan kas bersih (Rp) akibat satu transaksi: + masuk, − keluar. Nol bila
 * tidak menyentuh kas, atau hanya memindahkan uang antar rekening kas sendiri.
 *
 * Pakai ini untuk MENJUMLAH uang masuk/keluar, bukan `amount`: penjualan OTA
 * yang dipotong komisi mencatat `amount` bruto, padahal kas yang diterima neto.
 * Hasilnya selalu sama dengan `calculateCashFlow()` untuk transaksi yang sama.
 */
export function getNetCashChange(txn: Transaction): number {
  const lines = txn.journal_lines ?? [];
  if (lines.length > 0) {
    return lines.reduce(
      (net, line) => (isCashAccount(line.account) ? net + line.debit_amount - line.credit_amount : net),
      0
    );
  }
  return (isCashAccount(txn.debit_account) ? txn.amount : 0) - (isCashAccount(txn.credit_account) ? txn.amount : 0);
}

/**
 * Arah satu baris di daftar transaksi: true = uang masuk. Mengikuti kas yang
 * berpindah, jadi setoran modal dan pinjaman yang diterima terbaca masuk walau
 * kategorinya FIN. Kategori hanya dipakai bila kas tidak berubah: belum dibayar,
 * pindah antar rekening kas sendiri, atau draft tanpa akun.
 */
export function isInflowRow(txn: Transaction): boolean {
  const net = getNetCashChange(txn);
  return net === 0 ? txn.category === 'EARN' : net > 0;
}

// ─────────────────── Patterns (single source of truth) ───────────────────

const TRADE_RECEIVABLE_NAME_PATTERN =
  /piutang usaha|piutang dagang|piutang pelanggan|trade receivable|account receivable|accounts receivable/i;

const ADVANCE_RECEIVABLE_NAME_PATTERN = /talangan|advance/i;

const OPERATING_PAYABLE_NAME_PATTERN =
  /hutang usaha|utang usaha|hutang dagang|utang dagang|trade payable|account payable|accounts payable|accrued/i;

const FINANCING_LIABILITY_NAME_PATTERN =
  /pinjaman|loan|kredit bank|hutang bank|utang bank/i;

// ─────────────────── Trade Receivable ───────────────────

/**
 * Returns true if the given ASSET account represents a trade receivable
 * (piutang usaha) — cash received from customers, classified as Operating
 * Activity per IAS 7.14.
 *
 * Excludes advances/talangan/loan receivable — those are Financing activity.
 *
 * @param account The account to classify (must be ASSET type)
 */
export function isTradeReceivableAccount(account: Account | null | undefined): boolean {
  if (!account) return false;
  if (account.account_type !== 'ASSET') return false;

  // Flag-first: if explicitly set TRUE in DB, trust it
  if (account.is_trade_receivable === true) return true;

  // Heuristic fallback for accounts without backfilled flag.
  // Talangan/advance are explicitly excluded (they go to Financing).
  const name = (account.account_name || '').toLowerCase();

  if (account.default_category === 'FIN') {
    // FIN-category ASSETs: only trade receivable if name says so AND not talangan
    if (ADVANCE_RECEIVABLE_NAME_PATTERN.test(name)) return false;
    return TRADE_RECEIVABLE_NAME_PATTERN.test(name);
  }

  if (ADVANCE_RECEIVABLE_NAME_PATTERN.test(name)) return false;

  // EARN-category ASSETs → trade receivable
  if (account.default_category === 'EARN') return true;

  // Name-based fallback
  return TRADE_RECEIVABLE_NAME_PATTERN.test(name);
}

/**
 * Returns true if the given ASSET account represents a non-trade receivable
 * such as talangan, advance, or loan receivable. These are Financing activity
 * (cash paid on behalf of others, to be reimbursed).
 */
export function isAdvanceReceivableAccount(account: Account | null | undefined): boolean {
  if (!account) return false;
  if (account.account_type !== 'ASSET') return false;
  // If flagged as trade receivable, it's NOT advance
  if (account.is_trade_receivable === true) return false;

  const name = (account.account_name || '').toLowerCase();
  if (ADVANCE_RECEIVABLE_NAME_PATTERN.test(name)) return true;
  if (account.default_category === 'FIN') {
    // FIN-category ASSET without trade-receivable name → advance
    return !TRADE_RECEIVABLE_NAME_PATTERN.test(name);
  }
  return false;
}

/**
 * Returns true if the account is ANY kind of receivable (trade or advance).
 * Useful for the broader settlement detection (isReceivableTransaction).
 */
export function isAnyReceivableAccount(account: Account | null | undefined): boolean {
  return isTradeReceivableAccount(account) || isAdvanceReceivableAccount(account);
}

// ─────────────────── Operating Payable ───────────────────

/**
 * Returns true if the given LIABILITY account represents an operating payable
 * (hutang usaha, accrued expenses) — cash paid to suppliers/operating
 * obligations, classified as Operating Activity per IAS 7.14.
 *
 * Excludes bank loans / long-term debt — those are Financing activity.
 *
 * @param account The account to classify (must be LIABILITY type)
 */
export function isOperatingPayableAccount(account: Account | null | undefined): boolean {
  if (!account) return false;
  if (account.account_type !== 'LIABILITY') return false;

  // Flag-first: if explicitly set TRUE in DB, trust it
  if (account.is_operating_payable === true) return true;

  // Heuristic fallback for accounts without backfilled flag.
  const name = (account.account_name || '').toLowerCase();
  const cat = account.default_category;

  // Explicit financing-debt names override category
  if (cat === 'FIN' && FINANCING_LIABILITY_NAME_PATTERN.test(name)) return false;

  // Operating expense categories → operating payable
  if (cat === 'OPEX' || cat === 'VAR' || cat === 'TAX') return true;

  // Name-based fallback
  return OPERATING_PAYABLE_NAME_PATTERN.test(name);
}

/**
 * Returns true if the account is ANY kind of liability that can be settled by
 * paying cash — baik hutang operasional (hutang usaha, accrued) maupun hutang
 * pembiayaan (pinjaman, Flexi Cash, kartu kredit).
 *
 * Mirror dari isAnyReceivableAccount() di sisi piutang, dipakai oleh deteksi
 * pelunasan hutang (isPayableTransaction).
 *
 * Sengaja TIDAK menguji nama akun: sebuah liabilitas bisa dilunasi karena
 * account_type-nya LIABILITY, bukan karena kebetulan dinamai "hutang".
 * Penyempitan berbasis nama membuat pinjaman seperti "Flexi Cash" atau
 * "Credit Card" hilang diam-diam dari picker pelunasan.
 */
export function isAnyPayableAccount(account: Account | null | undefined): boolean {
  if (!account) return false;
  return account.account_type === 'LIABILITY';
}
