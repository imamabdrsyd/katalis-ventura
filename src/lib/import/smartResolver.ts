/**
 * Smart Resolver — Auto-resolve category, name, and accounts from transaction description
 */

import type { Account, AccountType, TransactionCategory } from '@/types';
import { isCashAccount, isOperatingPayableAccount } from '@/lib/accounting/classification';
import { detectPatternFromName, hasWord } from '@/lib/accounting/guidance/transactionPatterns';
import type { TransactionPattern } from '@/lib/accounting/types';
import { detectCategory as categoryOfAccounts } from '@/lib/utils/transactionHelpers';
import type { ParsedRow } from './types';

export interface SmartResolveResult {
  category: TransactionCategory;
  name: string;
  /** Kode dan id kosong bila tidak ada akun yang cocok, atau pilihannya tidak bisa ditentukan. */
  debit_account_code: string;
  credit_account_code: string;
  debit_account_id: string;
  credit_account_id: string;
  pattern_id: string | null;
  confidence: 'high' | 'medium' | 'low';
  resolve_source: string;
}

/** Akun seperti apa yang bisa mengisi satu sisi jurnal. */
interface AccountRole {
  /** Akun yang penandanya memang untuk peran ini. */
  is: (account: Account) => boolean;
  /** Akun sejenis yang belum diberi penanda, jadi mungkin cocok. */
  maybe?: (account: Account) => boolean;
  /** Kode yang lazim untuk peran ini, urut prioritas. */
  codes?: string[];
}

/** Dilihat dari `default_category`, bukan kodenya saja: di sebagian bisnis 5300 itu akun transportasi. */
const byCategory = (type: AccountType, category: TransactionCategory, codes: string[]): AccountRole => ({
  is: (a) => a.account_type === type && a.default_category === category,
  maybe: (a) => a.account_type === type && !a.default_category,
  codes,
});

const REVENUE = byCategory('REVENUE', 'EARN', ['4100']);
const OPEX = byCategory('EXPENSE', 'OPEX', ['5100']);
const COGS = byCategory('EXPENSE', 'VAR', ['5200']);
const TAX = byCategory('EXPENSE', 'TAX', ['5300']);

const CASH: AccountRole = { is: isCashAccount, codes: ['1100', '1200'] };
const BANK: AccountRole = { is: isCashAccount, codes: ['1200', '1100'] };

const FIXED_ASSET: AccountRole = {
  is: (a) => a.account_type === 'ASSET' && a.default_category === 'CAPEX' && !isCashAccount(a),
  maybe: (a) => a.account_type === 'ASSET' && !a.default_category && !isCashAccount(a) && !a.is_trade_receivable,
};

const CAPITAL: AccountRole = {
  is: (a) => a.account_type === 'EQUITY' && a.is_stock,
  maybe: (a) => a.account_type === 'EQUITY' && !a.is_stock && !a.is_dividend && !a.is_retained_earnings,
};
const DRAWING: AccountRole = { is: (a) => a.account_type === 'EQUITY' && a.is_dividend };

const isDebt = (a: Account) => a.account_type === 'LIABILITY' && !a.is_dividend_payable;
const isUnmarkedDebt = (a: Account) => isDebt(a) && !a.default_category && !isOperatingPayableAccount(a);
const DEBT: AccountRole = { is: isDebt };
const LOAN: AccountRole = {
  is: (a) => isDebt(a) && a.default_category === 'FIN' && !isOperatingPayableAccount(a),
  maybe: isUnmarkedDebt,
};
const ACCRUED: AccountRole = { is: (a) => isDebt(a) && isOperatingPayableAccount(a), maybe: isUnmarkedDebt };
const CUSTOMER_DEPOSIT: AccountRole = { is: (a) => isDebt(a) && a.default_category === 'EARN', maybe: isUnmarkedDebt };

/** Kategori dan kedua sisi jurnal. Peran pertama yang dicari, sisanya cadangan. */
interface JournalEntry {
  category: TransactionCategory;
  debit: AccountRole[];
  credit: AccountRole[];
}

const PATTERN_ENTRIES: Record<string, JournalEntry> = {
  capital_injection: { category: 'FIN', debit: [CASH], credit: [CAPITAL] },
  receive_revenue: { category: 'EARN', debit: [CASH], credit: [REVENUE] },
  receive_loan: { category: 'FIN', debit: [CASH], credit: [LOAN] },
  pay_opex: { category: 'OPEX', debit: [OPEX], credit: [CASH] },
  pay_variable_cost: { category: 'VAR', debit: [COGS, OPEX], credit: [CASH] },
  buy_asset: { category: 'CAPEX', debit: [FIXED_ASSET], credit: [CASH] },
  pay_loan: { category: 'FIN', debit: [DEBT], credit: [CASH] },
  pay_tax: { category: 'TAX', debit: [TAX, OPEX], credit: [CASH] },
  owner_withdrawal: { category: 'FIN', debit: [DRAWING, CAPITAL], credit: [CASH] },
  accrued_expense: { category: 'OPEX', debit: [OPEX], credit: [ACCRUED] },
  unearned_revenue_received: { category: 'FIN', debit: [CASH], credit: [CUSTOMER_DEPOSIT] },
  unearned_revenue_recognized: { category: 'EARN', debit: [CUSTOMER_DEPOSIT], credit: [REVENUE] },
  // Dari hutang mana ke hutang mana tidak bisa diketahui dari deskripsinya
  liability_reclassification: { category: 'FIN', debit: [], credit: [] },
  revenue_return: { category: 'EARN', debit: [REVENUE], credit: [CASH] },
  expense_reimbursement: { category: 'OPEX', debit: [CASH], credit: [OPEX] },
};

/** Jurnal bila hanya kategorinya yang diketahui. */
const CATEGORY_ENTRIES: Record<TransactionCategory, JournalEntry> = {
  EARN: { category: 'EARN', debit: [BANK], credit: [REVENUE] },
  OPEX: { category: 'OPEX', debit: [OPEX], credit: [BANK] },
  VAR: { category: 'VAR', debit: [COGS, OPEX], credit: [BANK] },
  CAPEX: { category: 'CAPEX', debit: [FIXED_ASSET], credit: [BANK] },
  TAX: { category: 'TAX', debit: [TAX, OPEX], credit: [BANK] },
  // Modal, pinjaman, cicilan, dan prive sama-sama FIN: uangnya masuk atau keluar pun belum tentu
  FIN: { category: 'FIN', debit: [], credit: [] },
};

/**
 * Keyword-based category fallback when no pattern matches. Kata yang sudah dikenali pola tidak
 * diulang di sini: "penjualan" baru sampai ke sini kalau polanya memang menolak.
 */
const KEYWORD_CATEGORY_MAP: Array<{ keywords: string[]; category: TransactionCategory }> = [
  { keywords: ['harga pokok', 'hpp'], category: 'VAR' },
  { keywords: ['piutang'], category: 'FIN' },
  { keywords: ['revenue', 'income'], category: 'EARN' },
  { keywords: ['bayar', 'biaya', 'beban', 'expense', 'telepon', 'wifi', 'keamanan', 'sewa kantor', 'operasional', 'bbm', 'bensin', 'solar', 'atk', 'cetak', 'alat tulis', 'gaji', 'listrik', 'air'], category: 'OPEX' },
  { keywords: ['bahan baku', 'bahan kemasan', 'bahan', 'kemasan', 'packaging', 'persediaan', 'stok', 'variabel', 'botol', 'plastik', 'karton'], category: 'VAR' },
  { keywords: ['renovasi', 'bangunan', 'perbaikan besar', 'investasi aset', 'peralatan', 'mesin', 'kendaraan'], category: 'CAPEX' },
  { keywords: ['pajak', 'pph', 'pbb', 'ppn', 'retribusi', 'tax'], category: 'TAX' },
  { keywords: ['pinjaman', 'angsuran', 'bunga bank', 'transfer modal', 'modal', 'prive', 'cicilan'], category: 'FIN' },
];

/**
 * Akun yang bisa dipakai di jurnal. Akun induk ("1000 Aset") hanya judul kelompok,
 * kecuali di bagan akun lama yang tidak memakai induk sama sekali.
 */
export function postableAccounts(accounts: Account[]): Account[] {
  const active = accounts.filter((a) => a.is_active);
  const subAccounts = active.filter((a) => a.parent_account_id);
  return subAccounts.length > 0 ? subAccounts : active;
}

/**
 * Akun untuk satu sisi jurnal. `certain` berarti tidak ada akun lain yang sama cocoknya.
 * Kalau tidak ada yang bertanda dan calonnya lebih dari satu, sisinya dikosongkan.
 */
function pickAccount(roles: AccountRole[], accounts: Account[]): { account?: Account; certain: boolean } {
  for (const role of roles) {
    const marked = accounts.filter(role.is);
    const candidates = [...marked, ...accounts.filter((a) => role.maybe?.(a))];
    const usual = role.codes?.map((code) => candidates.find((a) => a.account_code === code)).find(Boolean);
    const account = usual ?? marked[0] ?? (candidates.length === 1 ? candidates[0] : undefined);
    if (account) {
      const onlyChoice = candidates.length === 1 && marked.length === 1;
      return { account, certain: role === roles[0] && (Boolean(usual) || onlyChoice) };
    }
  }
  return { certain: false };
}

/**
 * Extract a short name from description (first 3-5 meaningful words, max 50 chars)
 */
function extractName(description: string): string {
  const stopWords = ['di', 'ke', 'dari', 'untuk', 'dan', 'atau', 'yang', 'dengan', 'pada', 'oleh'];
  const words = description.trim().split(/\s+/);

  let name = '';
  let wordCount = 0;

  for (const word of words) {
    if (wordCount >= 4) break;
    if (name.length + word.length + 1 > 50) break;

    name += (name ? ' ' : '') + word;
    // Don't count stop words toward the limit
    if (!stopWords.includes(word.toLowerCase())) {
      wordCount++;
    }
  }

  // Capitalize first letter
  return name.charAt(0).toUpperCase() + name.slice(1);
}

/**
 * Detect category from a category code ("EARN") or description keywords
 */
function detectCategory(text: string): TransactionCategory | null {
  const code = text.trim().toUpperCase();
  if (code in CATEGORY_ENTRIES) return code as TransactionCategory;

  const lower = text.toLowerCase();

  for (const entry of KEYWORD_CATEGORY_MAP) {
    for (const keyword of entry.keywords) {
      // Kata pendek harus utuh: "air" ada di "Airbnb", "tax" di "taxi"
      if (keyword.length <= 3 ? hasWord(lower, keyword) : lower.includes(keyword)) {
        return entry.category;
      }
    }
  }

  return null;
}

/**
 * Kata yang mengubah arti kata lain: "pengembalian uang sewa" bukan pendapatan, "gaji belum
 * dibayar" bukan kas keluar. Polanya tetap dipakai sebagai tebakan, tapi harus dicek user.
 */
const CHANGES_MEANING =
  /pengembalian|refund|retur|klaim|penggantian|reimburse|pengakuan|belum dibayar|terutang|deposit|muka|dari rekening pribadi/i;

interface TextMatch {
  entry: JournalEntry;
  pattern: TransactionPattern | null;
}

function matchText(text: string): TextMatch | null {
  const pattern = detectPatternFromName(text);
  if (pattern) return { entry: PATTERN_ENTRIES[pattern.id], pattern };

  const category = detectCategory(text);
  return category ? { entry: CATEGORY_ENTRIES[category], pattern: null } : null;
}

/**
 * Main smart resolve function.
 * @param categoryHint - Petunjuk bila deskripsinya tidak dikenali: isi kolom kategori di file
 *                       user (e.g. "Bahan / Kemasan") atau kode kategori tebakan AI (e.g. "EARN")
 */
export function smartResolveTransaction(
  description: string,
  accounts: Account[],
  categoryHint?: string
): SmartResolveResult {
  const match = matchText(description);
  if (match) return toResult(description, match, accounts);

  const hinted = matchText(categoryHint ?? '');
  return toResult(description, hinted && { entry: hinted.entry, pattern: null }, accounts);
}

/**
 * Sama, tapi kategorinya sudah diputuskan user atau AI, jadi akunnya mengikuti kategori itu.
 * Deskripsi hanya membedakan transaksi yang kategorinya sama, mis. setoran modal dan cicilan.
 */
export function resolveForCategory(
  description: string,
  accounts: Account[],
  category: TransactionCategory
): SmartResolveResult {
  const match = matchText(description);
  if (match?.entry.category === category) return toResult(description, match, accounts);
  return toResult(description, { entry: CATEGORY_ENTRIES[category], pattern: null }, accounts);
}

type RowAccounts = Pick<ParsedRow, 'debit_account' | 'credit_account'>;

/**
 * Akun sebuah baris setelah user mengganti kategorinya. Kas atau banknya tetap yang tadi, karena
 * yang berubah hanya untuk apa uangnya. Akun yang sudah cocok dengan kategori barunya dibiarkan:
 * user mungkin memilih akunnya lebih dulu.
 */
export function accountsForCategory(
  row: Pick<ParsedRow, 'description' | 'name'> & RowAccounts,
  accounts: Account[],
  category: TransactionCategory
): RowAccounts {
  const byCode = (code?: string) => accounts.find((a) => a.account_code === code);
  const debit = byCode(row.debit_account);
  const credit = byCode(row.credit_account);
  if (debit && credit) {
    // Kas ke bank milik sendiri dicatat sebagai FIN
    const current = [debit, credit].every(isCashAccount)
      ? 'FIN'
      : categoryOfAccounts(debit.account_code, credit.account_code, debit, credit);
    if (current === category) return { debit_account: debit.account_code, credit_account: credit.account_code };
  }

  const resolved = resolveForCategory(row.description || row.name, accounts, category);
  const keepCash = (code: string, sameSide?: Account, otherSide?: Account) =>
    (isCashAccount(byCode(code)) && [sameSide, otherSide].find(isCashAccount)?.account_code) || code;
  return {
    debit_account: keepCash(resolved.debit_account_code, debit, credit),
    credit_account: keepCash(resolved.credit_account_code, credit, debit),
  };
}

function toResult(description: string, match: TextMatch | null, accounts: Account[]): SmartResolveResult {
  const entry = match?.entry ?? CATEGORY_ENTRIES.OPEX;
  // Diurutkan supaya hasilnya tidak bergantung pada urutan baris dari database
  const usable = postableAccounts(accounts).sort((a, b) => a.account_code.localeCompare(b.account_code));
  const debit = pickAccount(entry.debit, usable);
  const credit = pickAccount(entry.credit, usable);

  let confidence: SmartResolveResult['confidence'] = 'low';
  if (match) {
    const certain = match.pattern && debit.certain && credit.certain && !CHANGES_MEANING.test(description);
    confidence = certain ? 'high' : 'medium';
  }

  let source = 'Default: OPEX';
  if (match) source = match.pattern ? `Pola: ${match.pattern.name}` : `Keyword: ${entry.category}`;

  return {
    category: entry.category,
    name: extractName(description),
    debit_account_code: debit.account?.account_code ?? '',
    credit_account_code: credit.account?.account_code ?? '',
    debit_account_id: debit.account?.id ?? '',
    credit_account_id: credit.account?.id ?? '',
    pattern_id: match?.pattern?.id ?? null,
    confidence,
    resolve_source: source,
  };
}
