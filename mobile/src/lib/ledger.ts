import { useSyncExternalStore } from 'react';
import { supabase } from '@/lib/supabase';
import { fetchAllRows, newestFirst } from '@shared/fetchAllRows';
import type { Account, Transaction } from '@shared/types';

/**
 * Every active transaction of a business (draft & posted), newest first.
 *
 * Accounts are fetched whole and journal lines are included, as on the web: the
 * calculations read account flags (e.g. is_cash_equivalent) and multi-line journals,
 * so a partial select makes the reports wrong without any error.
 */
export async function fetchTransactions(businessId: string): Promise<Transaction[]> {
  const rows = await fetchAllRows<Transaction>((afterId) =>
    supabase
      .from('transactions')
      .select(
        `*,
        debit_account:accounts!transactions_debit_account_id_fkey(*),
        credit_account:accounts!transactions_credit_account_id_fkey(*),
        journal_lines(*, account:accounts(*))`,
        { count: 'exact' }
      )
      .eq('business_id', businessId)
      .is('deleted_at', null)
      .gt('id', afterId)
      .order('id')
  );
  return rows.sort(newestFirst);
}

/** Input of every report: posted transactions, active accounts (for depreciation), capital. */
export async function fetchReportInputs(businessId: string) {
  const [transactions, accounts, business] = await Promise.all([
    fetchTransactions(businessId),
    supabase.from('accounts').select('*').eq('business_id', businessId).eq('is_active', true),
    supabase
      .from('businesses')
      .select('capital_investment, operations_start_date')
      .eq('id', businessId)
      .single(),
  ]);

  if (accounts.error) throw new Error(accounts.error.message);
  if (business.error) throw new Error(business.error.message);

  return {
    transactions: transactions.filter((t) => !t.status || t.status === 'posted'),
    accounts: accounts.data as Account[],
    capital: (business.data.capital_investment ?? 0) as number,
    operationsStartDate: business.data.operations_start_date as string | null,
  };
}

let revision = 0;
const listeners = new Set<() => void>();

/** Call after every write: screens stay mounted behind the tabs and would keep old numbers. */
export function notifyLedgerChanged() {
  revision += 1;
  listeners.forEach((listener) => listener());
}

/** Changes after every write. As an effect dependency it reloads the screen. */
export function useLedgerRevision(): number {
  return useSyncExternalStore(subscribe, () => revision);
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}
