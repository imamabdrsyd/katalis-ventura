import { beforeEach, describe, expect, it, vi } from 'vitest';
import { createFakeSupabase } from './fakePostgrest';
import { ACC, doubleEntryTxn, journallessTxn, multiLineTxn, resetSeq } from './fixtures';
import type { Transaction } from '@/types';

let supabase: ReturnType<typeof createFakeSupabase>['client'];
vi.mock('@/lib/supabase', () => ({ createClient: () => supabase }));

import { calculateCashFlow } from '@/lib/calculations';
import { getNetCashChange } from '@/lib/accounting/classification';
import { newestFirst } from '@/lib/api/fetchAllRows';
import { getTransactionsPaginated, matchesTransactionFilters, type TransactionFilters } from '@/lib/api/transactions';
import {
  buildTimeline,
  countThroughMonth,
  daysBetween,
  describeFlow,
  flowDirection,
  limitTimeline,
  settlementStatus,
} from '@/lib/transactionTimeline';

beforeEach(resetSeq);

const timeline = (rows: Transaction[]) => buildTimeline([...rows].sort(newestFirst));

/** Booking OTA: dicatat piutang, uangnya masuk belakangan, komisi memotong pembayaran. */
const otaSale = (date: string) =>
  multiLineTxn({
    date,
    amount: 1_200_000,
    category: 'EARN',
    lines: [
      { account: ACC.bank, debit: 1_000_000 },
      { account: ACC.cogs, debit: 200_000 },
      { account: ACC.revenue, credit: 1_200_000 },
    ],
  });
const creditSale = (date: string, meta?: Transaction['meta']) =>
  doubleEntryTxn({ date, amount: 900_000, category: 'EARN', debit: ACC.piutang, credit: ACC.revenue, meta });
const settlement = (date: string, of: string) =>
  doubleEntryTxn({ date, amount: 900_000, category: 'EARN', debit: ACC.bank, credit: ACC.piutang, meta: { settlement_of_transaction_id: of } });
const expense = (date: string, amount = 300_000) =>
  doubleEntryTxn({ date, amount, category: 'OPEX', debit: ACC.opexExpense, credit: ACC.bank });
const transfer = (date: string) =>
  doubleEntryTxn({ date, amount: 500_000, category: 'FIN', debit: ACC.bank, credit: ACC.kas });

describe('buildTimeline', () => {
  it('mengelompokkan per bulan lalu per hari, terbaru dulu', () => {
    const months = timeline([expense('2026-11-28'), expense('2026-12-20'), expense('2026-12-19'), expense('2026-12-20')]);

    expect(months.map((m) => [m.key, m.count, m.days.map((d) => d.date)])).toEqual([
      ['2026-12', 3, ['2026-12-20', '2026-12-19']],
      ['2026-11', 1, ['2026-11-28']],
    ]);
  });

  it('menghitung hari kosong sampai transaksi sebelumnya, juga lintas bulan', () => {
    const months = timeline([expense('2026-12-20'), expense('2026-12-19'), expense('2026-12-03'), expense('2026-11-28')]);

    expect(months.flatMap((m) => m.days.map((d) => d.emptyDaysBefore))).toEqual([0, 15, 4, 0]);
  });

  it('total bulan sama dengan laporan Arus Kas, pelunasan piutang tidak dihitung dua kali', () => {
    const sale = creditSale('2026-12-19');
    const rows = [
      otaSale('2026-12-09'),
      sale,
      settlement('2026-12-20', sale.id),
      expense('2026-12-20'),
      transfer('2026-12-03'),
      doubleEntryTxn({ date: '2026-12-02', amount: 5_000_000, category: 'FIN', debit: ACC.bank, credit: ACC.equity }),
    ];
    const [december] = timeline(rows);

    expect(december.cashIn).toBe(1_000_000 + 900_000 + 5_000_000);
    expect(december.cashOut).toBe(300_000);
    expect(december.cashIn - december.cashOut).toBe(calculateCashFlow(rows).netCashFlow);
  });

  it('draft tampil di timeline tapi tidak ikut total', () => {
    const [december] = timeline([{ ...expense('2026-12-20'), status: 'draft' }, expense('2026-12-20', 50_000)]);

    expect(december.count).toBe(2);
    expect(december.cashOut).toBe(50_000);
  });
});

describe('limitTimeline & countThroughMonth', () => {
  const months = timeline([
    ...Array.from({ length: 4 }, () => expense('2026-12-20')),
    expense('2026-12-18'),
    expense('2026-11-10'),
    expense('2026-11-09'),
  ]);

  it('tidak pernah memotong satu hari di tengah', () => {
    const { months: visible, shown } = limitTimeline(months, 2);

    expect(shown).toBe(4);
    expect(visible.map((m) => m.days.map((d) => d.date))).toEqual([['2026-12-20']]);
  });

  it('jumlah & total bulan tetap sebulan penuh walau baru sebagian yang dirender', () => {
    const [december] = limitTimeline(months, 2).months;

    expect(december.count).toBe(5);
    expect(december.cashOut).toBe(5 * 300_000);
  });

  it('batas render untuk lompat bulan mencakup bulan itu sampai habis', () => {
    const limit = countThroughMonth(months, '2026-11');

    expect(limit).toBe(7);
    expect(limitTimeline(months, limit).shown).toBe(7);
  });
});

describe('describeFlow', () => {
  it('uang masuk/keluar menyebut rekening kasnya', () => {
    expect(describeFlow(expense('2026-12-20'))).toEqual({ kind: 'out', account: 'Bank', cash: undefined });
    // Kategori FIN, tapi uangnya masuk: rekening penerima yang disebut, bukan akun modal
    const capital = doubleEntryTxn({ amount: 100, category: 'FIN', debit: ACC.bank, credit: ACC.equity });
    expect(describeFlow(capital)).toEqual({ kind: 'in', account: 'Bank', cash: undefined });
  });

  it('menyebut kas yang benar-benar diterima bila beda dari nominal transaksi', () => {
    expect(describeFlow(otaSale('2026-12-09'))).toEqual({ kind: 'in', account: 'Bank', cash: 1_000_000 });
  });

  it('pembayaran ke dua rekening menyebut keduanya', () => {
    const split = multiLineTxn({
      amount: 100,
      category: 'EARN',
      lines: [{ account: ACC.kas, debit: 60 }, { account: ACC.bank, debit: 40 }, { account: ACC.revenue, credit: 100 }],
    });
    expect(describeFlow(split)).toEqual({ kind: 'in', account: 'Kas, Bank', cash: undefined });
  });

  it('pindah antar rekening sendiri bukan uang masuk maupun keluar', () => {
    const t = transfer('2026-12-03');
    expect(getNetCashChange(t)).toBe(0);
    expect(describeFlow(t)).toEqual({ kind: 'transfer', from: 'Kas', to: 'Bank' });
    expect(flowDirection(t, describeFlow(t))).toBe('neutral');
  });

  it('tanpa kas menyebut akun piutang/hutangnya', () => {
    expect(describeFlow(creditSale('2026-12-19'))).toEqual({ kind: 'none', account: 'Piutang Usaha' });
    const accrued = doubleEntryTxn({ amount: 100, category: 'OPEX', debit: ACC.opexExpense, credit: ACC.payable });
    expect(describeFlow(accrued)).toEqual({ kind: 'none', account: 'Hutang Usaha' });
  });

  it('draft tanpa akun: arahnya ditebak dari kategori', () => {
    const draft = journallessTxn({ amount: 100, category: 'OPEX' });
    expect(describeFlow(draft)).toEqual({ kind: 'none', account: null });
    expect(flowDirection(draft, describeFlow(draft))).toBe('out');
  });
});

describe('settlementStatus', () => {
  it('membedakan belum lunas, lunas, pelunasannya sendiri, dan yang tak perlu dilunasi', () => {
    expect(settlementStatus(creditSale('2026-12-19'))).toBe('unsettled');
    expect(settlementStatus(creditSale('2026-12-19', { settled_by_transaction_id: 'txn-9' }))).toEqual({ settledBy: 'txn-9' });
    expect(settlementStatus(settlement('2026-12-20', 'txn-1'))).toBeNull();
    expect(settlementStatus(expense('2026-12-20'))).toBeNull();
  });
});

describe('daysBetween', () => {
  it('menghitung hari kalender lintas bulan dan tahun', () => {
    expect(daysBetween('2027-01-01', '2026-12-31')).toBe(1);
    expect(daysBetween('2026-12-20', '2026-12-21')).toBe(-1);
  });
});

describe('matchesTransactionFilters memilih transaksi yang sama dengan query daftar', () => {
  const sale = creditSale('2026-12-19');
  const rows: Transaction[] = [
    sale,
    settlement('2026-12-20', sale.id),
    { ...expense('2026-12-20'), name: 'Toko Asri', description: 'Wifi 100 Mbps' },
    { ...expense('2026-11-02'), name: 'Toko Asri', description: 'Token LISTRIK' },
    { ...journallessTxn({ date: '2026-12-01', amount: 10, category: 'VAR' }), description: 'Galon' },
    doubleEntryTxn({ date: '2026-12-05', amount: 10, category: 'VAR', debit: ACC.inventory, credit: ACC.kas, description: 'Stok sabun' }),
    doubleEntryTxn({ date: '2026-12-06', amount: 10, category: 'VAR', debit: ACC.cogs, credit: ACC.kas, description: 'Laundry' }),
    otaSale('2026-12-09'),
  ];

  beforeEach(() => {
    supabase = createFakeSupabase({
      transactions: rows.map((t) => ({ ...t, deleted_at: null }) as unknown as Record<string, unknown>),
    }).client;
  });

  const cases: Array<[string, TransactionFilters, number]> = [
    ['tanpa filter', { status: 'all', category: '', contact: '', description: '', startDate: '', endDate: '' }, 8],
    ['status draft', { status: 'draft' }, 1],
    ['status posted', { status: 'posted' }, 7],
    ['kategori', { category: 'OPEX' }, 2],
    ['SETTLE', { category: 'SETTLE' }, 1],
    ['STOCK', { category: 'STOCK' }, 1],
    ['kontak', { contact: 'Toko Asri' }, 2],
    ['keterangan, tanpa peduli huruf besar', { description: 'listrik' }, 1],
    ['rentang tanggal inklusif', { startDate: '2026-12-05', endDate: '2026-12-19' }, 4],
    ['gabungan', { status: 'posted', contact: 'Toko Asri', startDate: '2026-12-01' }, 1],
  ];

  it.each(cases)('%s', async (_label, filters, expected) => {
    const { data } = await getTransactionsPaginated('biz-1', 1, 100, filters);
    const mirrored = rows.filter((t) => matchesTransactionFilters(t, filters));

    expect(mirrored).toHaveLength(expected);
    expect(mirrored.map((t) => t.id).sort()).toEqual(data.map((t) => t.id).sort());
  });
});
