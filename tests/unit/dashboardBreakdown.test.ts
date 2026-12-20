import { beforeEach, describe, expect, it } from 'vitest';
import {
  applyDepreciationToSummary,
  calculateBalanceSheet,
  calculateFinancialSummary,
} from '@/lib/calculations';
import {
  cashSteps,
  layoutWaterfall,
  percentCells,
  profitStepAccounts,
  profitSteps,
  revenueSources,
} from '@/lib/dashboardBreakdown';
import type { Transaction } from '@/types';
import { ACC, doubleEntryTxn, journallessTxn, makeAccount, multiLineTxn, resetSeq } from './fixtures';

beforeEach(resetSeq);

const sum = (steps: Array<{ delta: number }>) => steps.reduce((total, s) => total + s.delta, 0);

/** Satu bulan usaha lengkap: semua kategori, retur, reimbursement, jurnal multi-baris, transfer antar kas. */
function busyMonth(): Transaction[] {
  return [
    doubleEntryTxn({ category: 'FIN', amount: 50_000_000, debit: ACC.bank, credit: ACC.equity }),
    doubleEntryTxn({ category: 'FIN', amount: 20_000_000, debit: ACC.bank, credit: ACC.loan }),
    doubleEntryTxn({ category: 'CAPEX', amount: 30_000_000, debit: ACC.fixedAsset, credit: ACC.bank }),
    doubleEntryTxn({ category: 'EARN', name: 'Rina', amount: 9_000_000, debit: ACC.bank, credit: ACC.revenue }),
    doubleEntryTxn({ category: 'EARN', name: 'Dimas', amount: 4_000_000, debit: ACC.piutang, credit: ACC.revenue }),
    doubleEntryTxn({ category: 'EARN', name: 'Dimas', amount: 4_000_000, debit: ACC.kas, credit: ACC.piutang }),
    doubleEntryTxn({ category: 'EARN', name: 'Rina', amount: 500_000, debit: ACC.revenue, credit: ACC.kas }),
    doubleEntryTxn({ category: 'VAR', amount: 2_500_000, debit: ACC.cogs, credit: ACC.kas }),
    doubleEntryTxn({ category: 'VAR', amount: 1_000_000, debit: ACC.inventory, credit: ACC.kas }),
    doubleEntryTxn({ category: 'OPEX', amount: 3_000_000, debit: ACC.opexExpense, credit: ACC.bank }),
    doubleEntryTxn({ category: 'OPEX', amount: 250_000, debit: ACC.kas, credit: ACC.opexExpense }),
    doubleEntryTxn({ category: 'OPEX', amount: 700_000, debit: ACC.opexExpense, credit: ACC.payable }),
    doubleEntryTxn({ category: 'TAX', amount: 150_000, debit: ACC.tax, credit: ACC.bank }),
    doubleEntryTxn({ category: 'FIN', amount: 400_000, debit: ACC.interest, credit: ACC.bank }),
    doubleEntryTxn({ category: 'FIN', amount: 1_000_000, debit: ACC.prive, credit: ACC.kas }),
    doubleEntryTxn({ category: 'OPEX', amount: 600_000, debit: ACC.kas, credit: ACC.bank }),
    multiLineTxn({
      category: 'EARN',
      name: 'Sari',
      amount: 2_000_000,
      lines: [
        { account: ACC.bank, debit: 1_900_000 },
        { account: ACC.opexExpense, debit: 100_000 },
        { account: ACC.revenue, credit: 2_000_000 },
      ],
    }),
    journallessTxn({ category: 'EARN', amount: 99_000_000 }),
  ];
}

describe('profitSteps', () => {
  it('langkahnya berjumlah tepat laba bersih di kartu, termasuk penyusutan', () => {
    const summary = applyDepreciationToSummary(calculateFinancialSummary(busyMonth()), 312_500);
    const steps = profitSteps(summary);

    expect(sum(steps)).toBeCloseTo(summary.netProfit, 6);
    expect(steps.map((s) => s.key)).toEqual(['revenue', 'cogs', 'opex', 'depreciation', 'interest', 'tax']);
  });

  it('kelompok biaya yang nol tidak ditampilkan, pendapatan nol tetap ditampilkan', () => {
    const summary = calculateFinancialSummary([
      doubleEntryTxn({ category: 'OPEX', amount: 350_000, debit: ACC.opexExpense, credit: ACC.kas }),
    ]);

    expect(profitSteps(summary)).toEqual([
      { key: 'revenue', delta: 0 },
      { key: 'opex', delta: -350_000 },
    ]);
  });

  it('reimbursement yang melebihi beban muncul sebagai penambah', () => {
    const summary = calculateFinancialSummary([
      doubleEntryTxn({ category: 'OPEX', amount: 100_000, debit: ACC.opexExpense, credit: ACC.kas }),
      doubleEntryTxn({ category: 'OPEX', amount: 175_000, debit: ACC.kas, credit: ACC.opexExpense }),
    ]);

    expect(profitSteps(summary)).toContainEqual({ key: 'opex', delta: 75_000 });
  });
});

describe('profitStepAccounts', () => {
  it('menyebut akun dari nominal terbesar', () => {
    const listrik = makeAccount({ code: '5110', name: 'Listrik', type: 'EXPENSE', default_category: 'OPEX' });
    const accounts = profitStepAccounts([
      doubleEntryTxn({ category: 'OPEX', amount: 100_000, debit: ACC.opexExpense, credit: ACC.kas }),
      doubleEntryTxn({ category: 'OPEX', amount: 900_000, debit: listrik, credit: ACC.kas }),
    ]);

    expect(accounts.opex).toEqual(['Listrik', 'Beban Operasional']);
    expect(accounts.cogs).toEqual([]);
  });
});

describe('cashSteps', () => {
  it('langkahnya berjumlah tepat saldo kas di kartu', () => {
    const transactions = busyMonth();
    const cash = calculateBalanceSheet(transactions, 0).assets.cash;
    const steps = cashSteps(transactions, cash, 0);

    expect(sum(steps)).toBeCloseTo(cash, 6);
    expect(steps.map((s) => s.key)).toEqual(['financing', 'investing', 'operating']);
  });

  it('modal yang hanya ada di pengaturan bisnis jadi langkah sendiri', () => {
    const transactions = [
      doubleEntryTxn({ category: 'EARN', amount: 3_200_000, debit: ACC.bank, credit: ACC.revenue }),
      doubleEntryTxn({ category: 'OPEX', amount: 1_100_000, debit: ACC.opexExpense, credit: ACC.bank }),
    ];
    const cash = calculateBalanceSheet(transactions, 15_000_000).assets.cash;

    expect(cashSteps(transactions, cash, 15_000_000)).toEqual([
      { key: 'settingsCapital', delta: 15_000_000 },
      { key: 'operating', delta: 2_100_000 },
    ]);
  });

  it('modal di pengaturan tidak dihitung dua kali kalau sudah ada jurnal modalnya', () => {
    const transactions = [
      doubleEntryTxn({ category: 'FIN', amount: 15_000_000, debit: ACC.bank, credit: ACC.equity }),
    ];
    const cash = calculateBalanceSheet(transactions, 15_000_000).assets.cash;

    expect(cashSteps(transactions, cash, 15_000_000)).toEqual([{ key: 'financing', delta: 15_000_000 }]);
  });

  it('kosong kalau belum ada uang yang bergerak', () => {
    expect(cashSteps([], 0, 0)).toEqual([]);
  });
});

describe('revenueSources', () => {
  const total = (result: ReturnType<typeof revenueSources>) =>
    result.sources.reduce((acc, s) => acc + s.amount, 0) + (result.rest?.amount ?? 0);

  it('satu akun pendapatan → dikelompokkan per nama, retur mengurangi, pelunasan tidak ikut', () => {
    const transactions = busyMonth();
    const result = revenueSources(transactions, 'Tanpa Nama');

    expect(result.sources).toEqual([
      { label: 'Rina', amount: 8_500_000, transactionCount: 2 },
      { label: 'Dimas', amount: 4_000_000, transactionCount: 1 },
      { label: 'Sari', amount: 2_000_000, transactionCount: 1 },
    ]);
    expect(result.transactionCount).toBe(4);
    expect(total(result)).toBeCloseTo(calculateFinancialSummary(transactions).totalEarn, 6);
  });

  it('lebih dari satu akun → dikelompokkan per akun', () => {
    const sewa = makeAccount({ code: '4200', name: 'Sewa', type: 'REVENUE', default_category: 'EARN' });
    const result = revenueSources(
      [
        doubleEntryTxn({ category: 'EARN', name: 'A', amount: 1_000_000, debit: ACC.kas, credit: ACC.revenue }),
        doubleEntryTxn({ category: 'EARN', name: 'A', amount: 3_000_000, debit: ACC.kas, credit: sewa }),
      ],
      'Tanpa Nama'
    );

    expect(result.sources.map((s) => s.label)).toEqual(['Sewa', 'Pendapatan Penjualan']);
  });

  it('sumber di luar batas digabung tanpa mengubah jumlahnya', () => {
    const transactions = Array.from({ length: 9 }, (_, i) =>
      doubleEntryTxn({ category: 'EARN', name: `Tamu ${i}`, amount: (i + 1) * 100_000, debit: ACC.kas, credit: ACC.revenue })
    );
    const result = revenueSources(transactions, 'Tanpa Nama', 5);

    expect(result.sources).toHaveLength(5);
    expect(result.rest).toEqual({ amount: 1_000_000, sourceCount: 4 });
    expect(total(result)).toBe(4_500_000);
  });

  it('kelebihan satu sumber tetap disebut namanya', () => {
    const transactions = Array.from({ length: 6 }, (_, i) =>
      doubleEntryTxn({ category: 'EARN', name: `Tamu ${i}`, amount: 100_000, debit: ACC.kas, credit: ACC.revenue })
    );

    expect(revenueSources(transactions, 'Tanpa Nama', 5)).toMatchObject({ rest: null, sources: { length: 6 } });
  });

  it('transaksi tanpa nama memakai label pengganti', () => {
    const result = revenueSources(
      [doubleEntryTxn({ category: 'EARN', name: '  ', amount: 100_000, debit: ACC.kas, credit: ACC.revenue })],
      'Tanpa Nama'
    );

    expect(result.sources[0].label).toBe('Tanpa Nama');
  });
});

describe('layoutWaterfall', () => {
  it('tiap batang mulai di ujung batang sebelumnya', () => {
    const { bars, total, zero } = layoutWaterfall([100, -25, -15]);

    expect(zero).toBe(0);
    expect(bars).toEqual([
      { left: 0, width: 100, end: 100 },
      { left: 75, width: 25, end: 75 },
      { left: 60, width: 15, end: 60 },
    ]);
    expect(total).toEqual({ left: 0, width: 60, end: 60 });
  });

  it('rugi: garis nol bergeser dan batang total ada di kirinya', () => {
    const { bars, total, zero } = layoutWaterfall([100, -300]);

    expect(zero).toBeCloseTo(66.667, 2);
    expect(bars[1]).toEqual({ left: 0, width: 100, end: 0 });
    expect(total.left).toBe(0);
    expect(total.width).toBeCloseTo(66.667, 2);
  });

  it('semua nol tidak membagi dengan nol', () => {
    expect(layoutWaterfall([0]).total).toEqual({ left: 0, width: 0, end: 0 });
  });
});

describe('percentCells', () => {
  it('mengisi kotak sebanyak persennya, kotak terakhir sebagian', () => {
    const cells = percentCells(7.5);
    expect(cells.slice(0, 9)).toEqual([1, 1, 1, 1, 1, 1, 1, 0.5, 0]);
    expect(cells.reduce((a, c) => a + c, 0)).toBeCloseTo(7.5, 6);
  });

  it('rugi memakai besarnya saja, di atas 100% penuh', () => {
    expect(percentCells(-3).reduce((a, c) => a + c, 0)).toBe(3);
    expect(percentCells(250).reduce((a, c) => a + c, 0)).toBe(100);
  });
});
