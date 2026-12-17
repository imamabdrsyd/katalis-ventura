import type { SupabaseClient } from '@supabase/supabase-js';
import { fetchAllRows } from '@/lib/api/fetchAllRows';
import type { Transaction } from '@/types';
import type { Database } from '@/types/database.types';

/**
 * Seluruh transaksi posted sebuah bisnis beserta akun LENGKAP dan baris jurnal —
 * bentuk data yang sama dengan laporan di aplikasi. Dipakai AXION Agent dan bot
 * Telegram supaya angkanya tidak menyimpang dari halaman laporan.
 *
 * Kalkulasi membaca flag akun (kas, modal, kategori) dan baris jurnal multi-line,
 * jadi select parsial membuat laporan salah diam-diam. Sengaja tidak memakai view
 * `active_transactions`: daftar kolomnya beku sejak view dibuat (tanpa is_multi_line).
 *
 * @param range Batas tanggal inklusif (YYYY-MM-DD). Kosong = sejak awal pembukuan.
 */
export function fetchPostedTransactions(
  supabase: SupabaseClient<Database>,
  businessId: string,
  range: { from?: string; to?: string } = {}
): Promise<Transaction[]> {
  return fetchAllRows((afterId) => {
    let query = supabase
      .from('transactions')
      .select(`
        *,
        debit_account:accounts!transactions_debit_account_id_fkey(*),
        credit_account:accounts!transactions_credit_account_id_fkey(*),
        journal_lines(*, account:accounts(*))
      `, { count: 'exact' })
      .eq('business_id', businessId)
      .is('deleted_at', null)
      .or('status.is.null,status.eq.posted')
      .gt('id', afterId);

    if (range.from) query = query.gte('date', range.from);
    if (range.to) query = query.lte('date', range.to);

    return query.order('id').overrideTypes<Transaction[], { merge: false }>();
  });
}
