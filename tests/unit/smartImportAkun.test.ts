/**
 * Smart Import memilih akun yang benar, atau mengosongkannya kalau tidak bisa dipastikan (Issue #62).
 * Bentuk bagan akunnya diambil dari bisnis sungguhan, karena kode yang sama bisa berarti lain.
 */
import { describe, expect, it } from 'vitest';
import { TRANSACTION_PATTERNS } from '@/lib/accounting/guidance/transactionPatterns';
import { accountsForCategory, postableAccounts, resolveForCategory, smartResolveTransaction } from '@/lib/import/smartResolver';
import type { Account, TransactionCategory } from '@/types';

type Spec = [code: string, type: Account['account_type'], extra?: Partial<Account>];

const account = ([code, account_type, extra]: Spec, parent?: string) =>
  ({ id: `id-${code}`, account_code: code, account_name: code, account_type, parent_account_id: parent, is_active: true, ...extra }) as Account;

/** Akun induk selalu ikut dan ada di depan, seperti urutan dari database. */
const chart = (...specs: Spec[]) => [
  ...(['ASSET', 'LIABILITY', 'EQUITY', 'REVENUE', 'EXPENSE'] as const).map((type, i) => account([`${i + 1}000`, type])),
  ...specs.map((spec) => account(spec, `id-${spec[0][0]}000`)),
];

const cash = { is_cash_equivalent: true };
const as = (default_category: TransactionCategory) => ({ default_category });

const DEFAULT = chart(
  ['1100', 'ASSET', cash], ['1200', 'ASSET', cash], ['1300', 'ASSET', as('CAPEX')],
  ['2100', 'LIABILITY', as('FIN')],
  ['3100', 'EQUITY', { ...as('FIN'), is_stock: true }], ['3200', 'EQUITY', { is_retained_earnings: true }],
  ['4100', 'REVENUE', as('EARN')], ['4200', 'REVENUE', as('FIN')],
  ['5100', 'EXPENSE', as('OPEX')], ['5200', 'EXPENSE', as('VAR')], ['5300', 'EXPENSE', as('TAX')], ['5400', 'EXPENSE', as('FIN')]
);
/** 1300 di sini persediaan, 5300 transportasi, dan dua kartu kredit belum diberi kategori. */
const TRADING = chart(
  ['1100', 'ASSET', cash], ['1200', 'ASSET', cash], ['1300', 'ASSET', as('VAR')], ['1400', 'ASSET', { is_trade_receivable: true }],
  ['2100', 'LIABILITY'], ['2200', 'LIABILITY'], ['2300', 'LIABILITY', as('FIN')],
  ['3100', 'EQUITY', { is_stock: true }], ['3200', 'EQUITY', { is_dividend: true, is_retained_earnings: true }],
  ['4100', 'REVENUE', as('EARN')],
  ['5100', 'EXPENSE'], ['5300', 'EXPENSE', as('VAR')], ['5500', 'EXPENSE', as('OPEX')]
);
/** Semua peran ada akunnya, termasuk uang muka pelanggan dan beban terutang. */
const COMPLETE = [
  ...DEFAULT,
  ...chart(['2200', 'LIABILITY', as('EARN')], ['2300', 'LIABILITY', { is_operating_payable: true }], ['3300', 'EQUITY', { is_dividend: true }]).slice(5),
];

const read = (r: ReturnType<typeof smartResolveTransaction>) =>
  `${r.category} ${r.debit_account_code || '-'}/${r.credit_account_code || '-'} ${r.confidence}`;

it.each([
  // Dulu semua ini jatuh ke akun induk 1000/2000/3000 dengan label yakin
  ['Beli AC untuk kantor baru', 'CAPEX 1300/1100 high'],
  ['Renovasi ruko', 'CAPEX 1300/1100 high'],
  ['Setoran modal awal', 'FIN 1100/3100 high'],
  ['Pencairan KPR', 'FIN 1100/2100 high'],
  ['Bayar cicilan KPR', 'FIN 2100/1100 high'],
  ['Bayar utang supplier', 'FIN 2100/1100 high'],
  ['Ambil prive', 'FIN 3100/1100 medium'],
  ['Uang muka pelanggan', 'FIN 1100/- medium'],
  ['Reklasifikasi hutang', 'FIN -/- medium'],
  // Potongan kata lain: ac, fee, air, tax
  ['Beli snack untuk tamu', 'OPEX 5100/1200 low'],
  ['Meeting di coffee shop', 'OPEX 5100/1200 low'],
  ['Payout Airbnb', 'OPEX 5100/1200 low'],
  ['Taxi ke bandara', 'OPEX 5100/1200 low'],
  ['Fee konsultasi', 'EARN 1100/4100 high'],
  // Arahnya dulu terbalik
  ['Harga pokok penjualan', 'VAR 5200/1200 medium'],
  ['Komisi penjualan', 'VAR 5200/1100 high'],
  ['Beli barang untuk dijual', 'OPEX 5100/1200 low'],
  ['Pembelian stok jualan', 'VAR 5200/1100 high'],
  ['Beli bensin motor', 'OPEX 5100/1100 high'],
  ['Pajak penjualan Mei', 'TAX 5300/1100 high'],
  ['Setoran PPN masa Mei', 'TAX 5300/1100 high'],
  ['Setoran penjualan harian', 'EARN 1100/4100 high'],
  ['Cicilan KPR Juni', 'FIN 2100/1100 high'],
  ['Pinjaman modal usaha', 'FIN 1100/2100 high'],
  ['Bunga pinjaman bank', 'FIN -/- medium'],
  ['Pelunasan piutang sewa Budi', 'FIN -/- medium'],
  ['Pelunasan konten Mei', 'OPEX 5100/1200 low'],
  // Tetap seperti semula
  ['Penjualan bensin eceran', 'EARN 1100/4100 high'],
  ['Penjualan bunga mawar', 'EARN 1100/4100 high'],
  ['Bayar listrik', 'OPEX 5100/1100 high'],
  ['Setoran tunai', 'FIN 1100/3100 high'],
])('%s → %s', (description, expected) => {
  expect(read(smartResolveTransaction(description, DEFAULT))).toBe(expected);
});

it.each([
  ['Beli AC', 'CAPEX -/1100 medium'], // 1300 persediaan dan 1400 piutang bukan aset tetap
  ['Bayar pajak', 'TAX 5100/1100 medium'], // 5300 transportasi bukan beban pajak
  ['Pencairan pinjaman', 'FIN 1100/2300 medium'], // kartu kredit tanpa kategori bisa juga pinjaman
  ['Ambil prive', 'FIN 3200/1100 high'],
  ['Bayar listrik', 'OPEX 5100/1100 high'],
])('kode yang sama bisa berarti lain: %s → %s', (description, expected) => {
  expect(read(smartResolveTransaction(description, TRADING))).toBe(expected);
});

describe('kategori yang sudah diputuskan user atau AI', () => {
  it.each<[TransactionCategory, string]>([
    ['EARN', 'EARN 1200/4100 medium'], ['OPEX', 'OPEX 5100/1200 medium'], ['VAR', 'VAR 5200/1200 medium'],
    ['CAPEX', 'CAPEX 1300/1200 medium'], ['TAX', 'TAX 5300/1200 medium'],
    ['FIN', 'FIN -/- medium'], // modal, pinjaman, dan prive arahnya berbeda-beda
  ])('%s menentukan akunnya', (category, expected) => {
    expect(read(resolveForCategory('Reservation John', DEFAULT, category))).toBe(expected);
    expect(read(smartResolveTransaction('Reservation John', DEFAULT, category))).toBe(expected);
  });

  it('mengalahkan deskripsi yang menunjuk kategori lain', () => {
    expect(read(resolveForCategory('Bayar listrik', DEFAULT, 'VAR'))).toBe('VAR 5200/1200 medium');
  });

  it('deskripsi tetap dipakai kalau kategorinya sama', () => {
    expect(read(resolveForCategory('Setoran modal', DEFAULT, 'FIN'))).toBe('FIN 1100/3100 high');
    expect(read(resolveForCategory('Bayar cicilan', DEFAULT, 'FIN'))).toBe('FIN 2100/1100 high');
  });

  it.each([['Bahan / Kemasan', 'VAR 5200/1200 medium'], ['Harga Pokok Penjualan', 'VAR 5200/1200 medium']])(
    'isi kolom kategori di file juga dikenali: %s',
    (hint, expected) => expect(read(smartResolveTransaction('Toko Makmur', DEFAULT, hint))).toBe(expected)
  );
});

describe('user mengganti kategori di pratinjau (Issue #65)', () => {
  it.each<[string, string, TransactionCategory, string, Account[]?]>([
    // Dulu hanya kategorinya yang berganti: tercatat beban, jurnalnya masih pendapatan
    ['Penjualan kopi', '1100/4100', 'OPEX', '5100/1100'],
    ['Beli snack', '5100/1100', 'EARN', '1100/4100'],
    ['Beli snack', '5100/1200', 'VAR', '5200/1200'],
    ['Setor tunai ke bank', '1200/1100', 'OPEX', '5100/1100'],
    // Deskripsinya membedakan pinjaman, modal, dan prive. Kalau tidak menyebut apa-apa, dikosongkan
    ['Bayar cicilan motor', '5100/1200', 'FIN', '2100/1200'],
    ['Transfer ke Budi', '5100/1200', 'FIN', '-/-'],
    // Sudah cocok, berarti user memilih akunnya lebih dulu
    ['Biaya admin', '5400/1200', 'FIN', '5400/1200'],
    ['Setor tunai ke bank', '1200/1100', 'FIN', '1200/1100'],
    // Baru satu sisi yang diketahui, atau bisnisnya tidak punya akun untuk kategori itu
    ['Beli AC', '-/1100', 'OPEX', '5100/1100'],
    ['Beli AC', '5500/1100', 'CAPEX', '-/1100', TRADING],
  ])('%s: %s menjadi %s → %s', (description, before, category, after, accounts = DEFAULT) => {
    const [debit_account, credit_account] = before.split('/').map((code) => code.replace('-', ''));
    const next = accountsForCategory({ description, name: '', debit_account, credit_account }, accounts, category);
    expect(`${next.debit_account || '-'}/${next.credit_account || '-'}`).toBe(after);
  });
});

describe('contoh kalimat tiap pola', () => {
  const examples = TRANSACTION_PATTERNS.flatMap(({ id, examples: list }) => list.map((example) => [example, id] as const));

  it.each(examples)('"%s" tidak yakin dibaca sebagai selain %s', (example, id) => {
    const result = smartResolveTransaction(example, COMPLETE);
    if (result.confidence === 'high') expect(result.pattern_id).toBe(id);
  });

  it.each(examples)('"%s": akunnya sesuai jenis di polanya, bukan akun induk, dan tidak kembar', (example) => {
    for (const accounts of [DEFAULT, TRADING, COMPLETE]) {
      const result = smartResolveTransaction(example, accounts);
      const pattern = TRANSACTION_PATTERNS.find(({ id }) => id === result.pattern_id);
      const [debit, credit] = [result.debit_account_id, result.credit_account_id].map((id) => accounts.find((a) => a.id === id));
      if (pattern && debit) expect(debit.account_type).toBe(pattern.debitAccountType);
      if (pattern && credit) expect(credit.account_type).toBe(pattern.creditAccountType);
      for (const side of [debit, credit]) if (side) expect(side.parent_account_id).toBeDefined();
      if (debit) expect(debit).not.toBe(credit);
    }
  });
});

describe('akun yang boleh dipakai', () => {
  it('akun nonaktif dilewati', () => {
    const accounts = DEFAULT.map((a) => (a.account_code === '1100' ? { ...a, is_active: false } : a));
    expect(read(smartResolveTransaction('Bayar listrik', accounts))).toBe('OPEX 5100/1200 high');
  });

  it('bagan akun lama tanpa induk tetap bisa dipakai', () => {
    const flat = [account(['1100', 'ASSET', cash]), account(['4100', 'REVENUE', as('EARN')])];
    expect(postableAccounts(flat)).toEqual(flat);
    expect(read(smartResolveTransaction('Penjualan kopi', flat))).toBe('EARN 1100/4100 high');
  });

  it('urutan baris dari database tidak mengubah hasil', () => {
    for (const description of ['Beli AC', 'Ambil prive', 'Bayar cicilan', 'Setoran modal']) {
      expect(smartResolveTransaction(description, [...COMPLETE].reverse())).toEqual(smartResolveTransaction(description, COMPLETE));
    }
  });
});
