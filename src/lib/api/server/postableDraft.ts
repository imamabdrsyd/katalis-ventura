/**
 * Guard: hanya draft yang LENGKAP boleh transisi ke `posted`.
 *
 * Fitur "Save Draft" mengizinkan user menyimpan transaksi yang baru sebagian
 * terisi (mis. jumlah sudah diisi tapi akun belum dipilih) supaya bisa
 * dilanjutkan nanti. Draft seperti itu belum boleh masuk ke laporan keuangan,
 * jadi posting-nya diblokir sampai field wajib (flag double-entry, akun debit &
 * kredit, jumlah > 0) terpenuhi.
 */
export interface PostableDraftFields {
  amount: number | null;
  is_multi_line?: boolean | null;
  is_double_entry?: boolean | null;
  debit_account_id?: string | null;
  credit_account_id?: string | null;
}

/** Pesan tunggal untuk semua jalur yang menolak posting transaksi belum lengkap. */
export const INCOMPLETE_DRAFT_MESSAGE =
  'Draft belum lengkap. Lengkapi akun debit & kredit dan jumlah sebelum mem-posting.';

export function isPostableDraft(tx: PostableDraftFields): boolean {
  if (!tx.amount || tx.amount <= 0) return false;
  // Multi-line: akun header WAJIB NULL (constraint transactions_account_rules) —
  // akunnya hidup di journal_lines dan keseimbangannya sudah divalidasi RPC
  // saat create/update, jadi cukup cek amount.
  if (tx.is_multi_line) return true;
  // Tanpa flag double-entry, laporan tidak membaca akunnya sama sekali
  // (lihat getPostings di calculations.ts) — walau kedua akun terisi.
  if (!tx.is_double_entry) return false;
  if (!tx.debit_account_id || !tx.credit_account_id) return false;
  if (tx.debit_account_id === tx.credit_account_id) return false;
  return true;
}

/**
 * Invariant "posted ⇒ jurnal lengkap": draft boleh belum lengkap, transaksi
 * posted (baru dibuat, baru di-posting, atau diedit) wajib isPostableDraft.
 * Dipakai skema create/bulk (validations.ts) dan jalur update (PUT, sync) dengan
 * baris hasil patch `{ ...existing, ...patch }`.
 */
export function satisfiesPostedJournal(
  tx: PostableDraftFields & { status?: string | null }
): boolean {
  return tx.status !== 'posted' || isPostableDraft(tx);
}
