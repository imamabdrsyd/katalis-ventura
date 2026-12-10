import { NextResponse } from 'next/server';
import type { createServerClient } from '@/lib/supabase-server';
import { serverError } from './responses';

type ServerSupabase = Awaited<ReturnType<typeof createServerClient>>;

/**
 * Tutup buku (period lock). Transaksi bertanggal <= `businesses.closed_until_date`
 * tidak boleh dibuat, diubah, atau dihapus. RPC multi-line memeriksanya lagi di DB
 * (migr 082/153). Jalur double-entry hanya dijaga di route, lewat helper ini.
 */

/** Tanggal tutup buku (YYYY-MM-DD), atau null bila belum dikunci. Melempar bila query gagal. */
export async function getClosedUntilDate(
  supabase: ServerSupabase,
  businessId: string
): Promise<string | null> {
  const { data, error } = await supabase
    .from('businesses')
    .select('closed_until_date')
    .eq('id', businessId)
    .single();
  if (error) throw error;
  return data?.closed_until_date ?? null;
}

/** Apakah tanggal (YYYY-MM-DD) jatuh di periode yang sudah dikunci. */
export function isDateLocked(date: string, closedUntil: string | null): boolean {
  return closedUntil !== null && date <= closedUntil;
}

/**
 * Respons 423 bila salah satu `dates` jatuh di periode terkunci, atau null bila aman.
 * `action` melengkapi pesan, mis. "Transaksi tidak dapat dihapus."
 *
 * Fail-closed: kalau tanggal kunci gagal dibaca, tulisan ditolak (500), bukan
 * diloloskan seolah periode terbuka.
 */
export async function assertPeriodOpen(
  supabase: ServerSupabase,
  businessId: string,
  dates: string[],
  action?: string
): Promise<NextResponse | null> {
  let closedUntil: string | null;
  try {
    closedUntil = await getClosedUntilDate(supabase, businessId);
  } catch (err) {
    return serverError(err);
  }
  if (!dates.some((date) => isDateLocked(date, closedUntil))) return null;
  return NextResponse.json(
    { error: `Periode hingga ${closedUntil} sudah dikunci.${action ? ` ${action}` : ''}` },
    { status: 423 }
  );
}
