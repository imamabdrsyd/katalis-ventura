import { useState, useEffect } from 'react';
import type { z } from 'zod';
import { supabase } from '@/lib/supabase';
import { fetchTransactions, notifyLedgerChanged, useLedgerRevision } from '@/lib/ledger';
import { createTransactionSchema } from '@shared/validations';
import type { Transaction } from '@shared/types';

interface UseTransactionsResult {
  transactions: Transaction[];
  isLoading: boolean;
  error: Error | null;
}

export function useTransactions(businessId: string): UseTransactionsResult {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);
  const revision = useLedgerRevision();

  useEffect(() => {
    if (!businessId) {
      setTransactions([]);
      setIsLoading(false);
      return;
    }

    let current = true; // false once a newer load has started
    const loadTransactions = async () => {
      setIsLoading(true);
      try {
        const rows = await fetchTransactions(businessId);
        if (!current) return;
        setTransactions(rows);
        setError(null);
      } catch (err) {
        if (current) setError(err instanceof Error ? err : new Error('Failed to fetch transactions'));
      } finally {
        if (current) setIsLoading(false);
      }
    };

    loadTransactions();
    return () => {
      current = false;
    };
  }, [businessId, revision]);

  return { transactions, isLoading, error };
}

/**
 * Same rules as POST /api/transactions on the web. The database itself checks the role (RLS)
 * and that posted transactions have a journal, but not the closed period. Nothing checks that
 * the accounts belong to the business, so only offer accounts that do.
 */
export async function createTransaction(
  input: z.input<typeof createTransactionSchema>
): Promise<void> {
  const parsed = createTransactionSchema.safeParse(input);
  if (!parsed.success) throw new Error(parsed.error.issues[0].message);
  const transaction = parsed.data;

  await assertPeriodOpen(
    transaction.business_id,
    transaction.date,
    'Tidak dapat membuat transaksi di periode ini.'
  );

  const { error } = await supabase.from('transactions').insert({
    ...transaction,
    original_amount: transaction.amount,
    fx_rate_date: transaction.date,
  });
  if (error) {
    throw new Error(
      error.code === '42501'
        ? 'Kamu tidak punya izin menambah transaksi di bisnis ini.'
        : error.message
    );
  }
  notifyLedgerChanged();
}

export async function updateTransaction(
  id: string,
  data: Partial<Transaction>
): Promise<Transaction> {
  const { data: result, error } = await supabase
    .from('transactions')
    .update({
      ...data,
      updated_at: new Date().toISOString(),
    })
    .eq('id', id)
    .select()
    .single();

  if (error) throw new Error(error.message);
  notifyLedgerChanged();
  return result as Transaction;
}

/** The database function checks the role but not the closed period, so that is checked here. */
export async function deleteTransaction(
  transaction: Pick<Transaction, 'id' | 'business_id' | 'date'>
): Promise<void> {
  await assertPeriodOpen(transaction.business_id, transaction.date, 'Transaksi tidak dapat dihapus.');
  const { error } = await supabase.rpc('soft_delete_transaction', {
    transaction_id: transaction.id,
  });
  if (error) throw new Error(error.message);
  notifyLedgerChanged();
}

/** Same rule and message as assertPeriodOpen on the web: dates up to closed_until_date are locked. */
async function assertPeriodOpen(businessId: string, date: string, action: string): Promise<void> {
  const { data, error } = await supabase
    .from('businesses')
    .select('closed_until_date')
    .eq('id', businessId)
    .single();
  if (error) throw new Error(error.message);

  const closedUntil: string | null = data.closed_until_date;
  if (closedUntil && date <= closedUntil) {
    throw new Error(`Periode hingga ${closedUntil} sudah dikunci. ${action}`);
  }
}
