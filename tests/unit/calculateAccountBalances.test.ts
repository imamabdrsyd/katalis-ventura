import { describe, it, expect, beforeEach } from 'vitest';
import { calculateAccountBalances, calculateBalanceSheet } from '@/lib/calculations';
import { isCashAccount } from '@/lib/accounting/classification';
import { ACC, doubleEntryTxn, multiLineTxn, resetSeq } from './fixtures';

beforeEach(() => resetSeq());

function ledger() {
  return [
    // Modal masuk ke Bank 100jt
    doubleEntryTxn({ amount: 100_000_000, category: 'FIN', debit: ACC.bank, credit: ACC.equity }),
    // Tarik tunai Bank → Kas 5jt (transfer antar rekening)
    doubleEntryTxn({ amount: 5_000_000, category: 'FIN', debit: ACC.kas, credit: ACC.bank }),
    // Beban listrik dibayar tunai 1jt
    doubleEntryTxn({ amount: 1_000_000, category: 'OPEX', debit: ACC.opexExpense, credit: ACC.kas }),
    // Pinjaman bank 20jt masuk Bank
    doubleEntryTxn({ amount: 20_000_000, category: 'FIN', debit: ACC.bank, credit: ACC.loan }),
    // Penjualan multi-line: 3jt tunai + 2jt ke Bank
    multiLineTxn({
      amount: 5_000_000,
      category: 'EARN',
      lines: [
        { account: ACC.kas, debit: 3_000_000 },
        { account: ACC.bank, debit: 2_000_000 },
        { account: ACC.revenue, credit: 5_000_000 },
      ],
    }),
    // Beban akrual → Hutang Usaha 4jt
    doubleEntryTxn({ amount: 4_000_000, category: 'OPEX', debit: ACC.opexExpense, credit: ACC.payable }),
  ];
}

describe('calculateAccountBalances', () => {
  it('rincian kas per rekening (double-entry + multi-line)', () => {
    const lines = calculateAccountBalances(ledger(), isCashAccount);
    expect(lines.map((l) => [l.accountCode, l.balance])).toEqual([
      ['1100', 5_000_000 - 1_000_000 + 3_000_000],
      ['1200', 100_000_000 - 5_000_000 + 20_000_000 + 2_000_000],
    ]);
  });

  it('jumlah rincian kas = Kas & Bank di neraca', () => {
    const txns = ledger();
    const total = calculateAccountBalances(txns, isCashAccount).reduce((s, l) => s + l.balance, 0);
    expect(total).toBe(calculateBalanceSheet(txns).assets.cash);
  });

  it('liabilitas per akun bersaldo kredit-positif, jumlahnya = total liabilitas', () => {
    const txns = ledger();
    const lines = calculateAccountBalances(txns, (a) => a.account_type === 'LIABILITY');
    expect(lines.map((l) => [l.accountName, l.balance])).toEqual([
      ['Hutang Bank', 20_000_000],
      ['Hutang Usaha', 4_000_000],
    ]);
    expect(lines.reduce((s, l) => s + l.balance, 0)).toBe(
      calculateBalanceSheet(txns).liabilities.totalLiabilities
    );
  });

  it('akun bersaldo nol dibuang', () => {
    const txns = [
      doubleEntryTxn({ amount: 1_000, category: 'FIN', debit: ACC.kas, credit: ACC.loan }),
      doubleEntryTxn({ amount: 1_000, category: 'FIN', debit: ACC.loan, credit: ACC.kas }),
    ];
    expect(calculateAccountBalances(txns, isCashAccount)).toEqual([]);
  });
});
