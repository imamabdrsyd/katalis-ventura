import { describe, it, expect } from 'vitest';
import type { Account, JournalLine, Transaction } from '@/types';
import { SETTLEMENT_KINDS, getSettlementKind } from '@/lib/accounting/guidance/settlement';
import { getSettlementPaymentIds, computeOutstanding } from '@/lib/accounting/guidance/settlementCore';

const acc = (id: string, code: string, type: Account['account_type'], extra: Partial<Account> = {}): Account =>
  ({ id, account_code: code, account_name: id, account_type: type, is_active: true, ...extra }) as Account;

const bank = acc('bank', '1200', 'ASSET', { is_cash_equivalent: true, parent_account_id: 'assets', sort_order: 1 });
const ar = acc('ar', '1400', 'ASSET', { is_trade_receivable: true });
const commission = acc('commission', '5100', 'EXPENSE');
const revenue = acc('revenue', '4100', 'REVENUE');
const divPayable = acc('divp', '2300', 'LIABILITY', { is_dividend_payable: true });
const dividend = acc('div', '3300', 'EQUITY', { is_dividend: true });
const payable = acc('ap', '2100', 'LIABILITY');

const line = (account: Account, debit: number, credit: number): JournalLine =>
  ({ id: `${account.id}-${debit}-${credit}`, account_id: account.id, account, debit_amount: debit, credit_amount: credit }) as JournalLine;

/** Penjualan OTA: gross 1.200.000, komisi 230.437, piutang bersih 969.563. */
const otaSale = {
  id: 'ota',
  amount: 1_200_000,
  is_double_entry: true,
  is_multi_line: true,
  journal_lines: [line(ar, 969_563, 0), line(commission, 230_437, 0), line(revenue, 0, 1_200_000)],
  meta: { settled_by_transaction_id: 'pay-final' },
} as unknown as Transaction;

const declaration = {
  id: 'dec',
  amount: 5_000_000,
  is_double_entry: true,
  debit_account_id: dividend.id,
  debit_account: dividend,
  credit_account_id: divPayable.id,
  credit_account: divPayable,
  meta: {},
} as unknown as Transaction;

const bill = {
  id: 'bill',
  amount: 700_000,
  is_double_entry: true,
  debit_account_id: commission.id,
  debit_account: commission,
  credit_account_id: payable.id,
  credit_account: payable,
  meta: {},
} as unknown as Transaction;

describe('getSettlementKind', () => {
  it('deklarasi dividen → dividend, walau akun kreditnya LIABILITY (lolos deteksi hutang)', () => {
    expect(SETTLEMENT_KINDS.payable.matches(declaration)).toBe(true);
    expect(getSettlementKind(declaration)).toBe('dividend');
  });

  it('piutang & hutang biasa', () => {
    expect(getSettlementKind(otaSale)).toBe('receivable');
    expect(getSettlementKind(bill)).toBe('payable');
  });

  it('transaksi kas biasa → null', () => {
    const cashSale = { ...bill, debit_account: bank, credit_account: revenue } as Transaction;
    expect(getSettlementKind(cashSale)).toBeNull();
  });
});

describe('SETTLEMENT_KINDS.receivable — piutang multi-baris (OTA)', () => {
  it('total = baris piutang bersih, bukan gross header (dasar "Total dibayar" di panel)', () => {
    expect(SETTLEMENT_KINDS.receivable.getTotal(otaSale)).toBe(969_563);
  });

  it('akun yang dilunasi = baris piutang, bukan debit_account (NULL di multi-baris)', () => {
    expect(SETTLEMENT_KINDS.receivable.getSettledAccount(otaSale)).toEqual({ id: 'ar', account: ar });
  });
});

describe('arah jurnal pelunasan', () => {
  it('piutang Dr Kas; hutang & dividen Cr Kas', () => {
    expect(SETTLEMENT_KINDS.receivable.cashSide).toBe('debit');
    expect(SETTLEMENT_KINDS.payable.cashSide).toBe('credit');
    expect(SETTLEMENT_KINDS.dividend.cashSide).toBe('credit');
  });

  it('prefill dividen: Dr Hutang Dividen | Cr Bank, kategori FIN', () => {
    const p = SETTLEMENT_KINDS.dividend.buildFull(declaration, [bank]);
    expect(p).toMatchObject({ debit_account_id: 'divp', credit_account_id: 'bank', amount: 5_000_000, category: 'FIN' });
  });
});

describe('settlementCore', () => {
  it('payment ids: cicilan + pelunasan akhir, tanpa duplikat', () => {
    const t = { meta: { partial_settlements: ['p1', 'p2'], settled_by_transaction_id: 'p3' } } as unknown as Transaction;
    expect(getSettlementPaymentIds(t)).toEqual(['p1', 'p2', 'p3']);
    const dup = { meta: { partial_settlements: ['p1'], settled_by_transaction_id: 'p1' } } as unknown as Transaction;
    expect(getSettlementPaymentIds(dup)).toEqual(['p1']);
  });

  it('outstanding: lunas → 0; remaining_amount dipakai; fallback total − cicilan', () => {
    const base = { amount: 1000 } as Transaction;
    expect(computeOutstanding({ ...base, meta: { settled_by_transaction_id: 'x' } } as Transaction, 1000)).toBe(0);
    expect(computeOutstanding({ ...base, meta: { remaining_amount: -5 } } as Transaction, 1000)).toBe(0);
    expect(computeOutstanding({ ...base, meta: { remaining_amount: 400 } } as Transaction, 1000)).toBe(400);
    const legacy = { ...base, meta: { partial_settlements: ['p1'] } } as Transaction;
    expect(computeOutstanding(legacy, 1000, [{ id: 'p1', amount: 300 } as Transaction, { id: 'zz', amount: 50 } as Transaction])).toBe(700);
  });
});
