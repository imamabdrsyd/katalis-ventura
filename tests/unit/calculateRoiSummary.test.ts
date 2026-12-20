import { beforeEach, describe, expect, it } from 'vitest';
import {
  calculateBalanceSheet,
  calculateFinancialSummary,
  calculateROI,
  calculateRoiSummary,
} from '@/lib/calculations';
import { ACC, doubleEntryTxn, makeAccount, resetSeq } from './fixtures';

beforeEach(resetSeq);

// Rp 48 juta, masa manfaat 48 bulan → Rp 1 juta per bulan, mulai Januari 2025.
const perabot = makeAccount({
  code: '1510',
  name: 'Perabot',
  type: 'ASSET',
  default_category: 'CAPEX',
  useful_life_months: 48,
  residual_value: 0,
  acquisition_date: '2025-01-10',
});
const accounts = [ACC.bank, perabot];
const asOf = new Date(2025, 11, 31);

const ledger = () => [
  doubleEntryTxn({ date: '2025-01-05', category: 'FIN', amount: 100_000_000, debit: ACC.bank, credit: ACC.equity }),
  doubleEntryTxn({ date: '2025-01-10', category: 'CAPEX', amount: 48_000_000, debit: perabot, credit: ACC.bank }),
  doubleEntryTxn({ date: '2025-03-15', category: 'OPEX', amount: 3_000_000, debit: ACC.opexExpense, credit: ACC.bank }),
  doubleEntryTxn({ date: '2025-07-01', category: 'EARN', amount: 30_000_000, debit: ACC.bank, credit: ACC.revenue }),
  doubleEntryTxn({ date: '2025-08-01', category: 'OPEX', amount: 5_000_000, debit: ACC.opexExpense, credit: ACC.bank }),
];

describe('calculateRoiSummary', () => {
  it('tanpa tanggal mulai operasi: laba sejak awal dikurangi seluruh akumulasi penyusutan', () => {
    const summary = calculateRoiSummary(ledger(), accounts, null, asOf);

    expect(summary.totalDepreciation).toBe(12_000_000); // 12 bulan
    expect(summary.netProfit).toBe(10_000_000); // 30jt − 8jt − 12jt
    expect(calculateROI(summary.netProfit, 100_000_000)).toBe(10);
  });

  it('labanya sama dengan laba ditahan di Neraca', () => {
    const transactions = ledger();
    const { equity, assets } = calculateBalanceSheet(transactions, 0, accounts, asOf);
    const summary = calculateRoiSummary(transactions, accounts, null, asOf);

    expect(summary.netProfit).toBe(equity.retainedEarnings);
    expect(summary.totalDepreciation).toBe(assets.accumulatedDepreciation);
  });

  it('dengan tanggal mulai operasi: transaksi dan penyusutan sebelum bulan itu tidak ikut', () => {
    const summary = calculateRoiSummary(ledger(), accounts, '2025-07-01', asOf);

    expect(summary.totalEarn).toBe(30_000_000);
    expect(summary.totalOpex).toBe(5_000_000); // beban Maret tidak ikut
    expect(summary.totalDepreciation).toBe(6_000_000); // Juli–Desember
    expect(summary.netProfit).toBe(19_000_000);
  });

  it('aset yang dibeli sebelum mulai operasi tetap disusutkan', () => {
    // Harga perolehan harus diambil dari semua transaksi, bukan hanya yang dihitung.
    const onlyAssetBefore = ledger().slice(0, 2);
    expect(calculateRoiSummary(onlyAssetBefore, accounts, '2025-12-01', asOf).netProfit).toBe(-1_000_000);
  });

  it('tanpa aset yang disusutkan hasilnya sama dengan laba biasa', () => {
    const transactions = ledger();
    expect(calculateRoiSummary(transactions, [ACC.bank], null, asOf)).toEqual(
      calculateFinancialSummary(transactions)
    );
  });
});
