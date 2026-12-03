import { describe, it, expect } from 'vitest';
import type { Account } from '@/types';
import {
  resolveQuickTransaction,
  listCashAccounts,
  findDefaultCashAccount,
} from '@/lib/utils/quickTransactionHelper';
import { ACC, makeAccount } from './fixtures';

// listCashAccounts hanya menerima sub-akun (punya parent).
const child = (a: Account): Account => ({ ...a, parent_account_id: 'acc-1000' });

const kas = child(ACC.kas);
const bank = child(ACC.bank);
const ewallet = child(
  makeAccount({ code: '1150', name: 'GoPay', type: 'ASSET', is_cash_equivalent: true })
);
const piutang = child(ACC.piutang);
const beban = child(ACC.opexExpense);
const pendapatan = child(ACC.revenue);
const accounts = [kas, bank, ewallet, piutang, beban, pendapatan];

const base = { amount: 50_000, name: 'Listrik', date: '2026-12-03' };

describe('Quick Entry — pilihan rekening kas/bank', () => {
  it('listCashAccounts hanya rekening kas/setara kas', () => {
    expect(listCashAccounts(accounts).map((a) => a.id).sort()).toEqual(
      [kas.id, bank.id, ewallet.id].sort()
    );
  });

  it('tanpa pilihan → default lama tetap Bank', () => {
    expect(findDefaultCashAccount(accounts)?.id).toBe(bank.id);
    const r = resolveQuickTransaction({ ...base, selectedAccountId: beban.id }, accounts);
    expect('error' in r).toBe(false);
    if (!('error' in r)) expect(r.credit_account_id).toBe(bank.id);
  });

  it('beban dibayar tunai → kredit Kas, bukan Bank', () => {
    const r = resolveQuickTransaction(
      { ...base, selectedAccountId: beban.id, cashAccountId: kas.id },
      accounts
    );
    if ('error' in r) throw new Error(r.error);
    expect(r.debit_account_id).toBe(beban.id);
    expect(r.credit_account_id).toBe(kas.id);
  });

  it('pendapatan masuk e-wallet → debit GoPay', () => {
    const r = resolveQuickTransaction(
      { ...base, selectedAccountId: pendapatan.id, cashAccountId: ewallet.id },
      accounts
    );
    if ('error' in r) throw new Error(r.error);
    expect(r.debit_account_id).toBe(ewallet.id);
    expect(r.credit_account_id).toBe(pendapatan.id);
  });

  it('cashAccountId bukan rekening kas (mis. Piutang) diabaikan → fallback Bank', () => {
    const r = resolveQuickTransaction(
      { ...base, selectedAccountId: beban.id, cashAccountId: piutang.id },
      accounts
    );
    if ('error' in r) throw new Error(r.error);
    expect(r.credit_account_id).toBe(bank.id);
  });
});
