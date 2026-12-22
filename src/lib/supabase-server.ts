import { createServerClient as createSupabaseServerClient } from '@supabase/ssr';
import { createClient } from '@supabase/supabase-js';
import { cookies } from 'next/headers';
import { isManagerRole, normalizeRole } from '@/lib/roles';
import type { UserRole } from '@/types';
import type { Database } from '@/types/database.types';

/**
 * Create an authenticated Supabase client for API route handlers.
 * Uses the user's session cookie — respects RLS policies.
 */
export async function createServerClient() {
  const cookieStore = await cookies();

  return createSupabaseServerClient<Database>(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return cookieStore.getAll();
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value, options }) => {
            cookieStore.set(name, value, options);
          });
        },
      },
    }
  );
}

/**
 * Create a Supabase admin client with service role.
 * Bypasses RLS — use only when necessary and ALWAYS validate auth first.
 */
export function createAdminClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!url || !key) {
    throw new Error('Missing Supabase environment variables');
  }

  return createClient<Database>(url, key);
}

/**
 * Extract and verify the authenticated user from an API route request.
 * Uses @supabase/ssr to read session cookies and verify the user server-side.
 * Returns the user object or null if not authenticated.
 */
export async function getAuthenticatedUser() {
  const supabase = await createServerClient();
  const { data: { user }, error } = await supabase.auth.getUser();

  if (error || !user) return null;
  return user;
}

export async function getBusinessRoleForUser(
  supabase: Awaited<ReturnType<typeof createServerClient>>,
  userId: string,
  businessId: string
): Promise<UserRole | null> {
  const [{ data: role }, { data: business }] = await Promise.all([
    supabase
      .from('user_business_roles')
      .select('role')
      .eq('user_id', userId)
      .eq('business_id', businessId)
      .maybeSingle(),
    supabase
      .from('businesses')
      .select('created_by')
      .eq('id', businessId)
      .maybeSingle(),
  ]);

  const normalized = normalizeRole(role?.role);
  if (normalized) return normalized;
  if (business?.created_by === userId) return 'business_manager';
  return null;
}

export async function canManageBusiness(
  supabase: Awaited<ReturnType<typeof createServerClient>>,
  userId: string,
  businessId: string
): Promise<boolean> {
  return isManagerRole(await getBusinessRoleForUser(supabase, userId, businessId));
}

/**
 * Pemilik bisnis = pembuat bisnis atau superadmin bisnis itu (RPC
 * `is_business_owner`, migr 161). Dipakai untuk pengelolaan anggota:
 * approve/tolak request gabung, label & keluarkan anggota, kode undangan.
 * Staff berakses penuh tidak lolos — kalau lolos, mereka bisa memasukkan
 * orang berakses penuh tanpa persetujuan pemilik.
 */
export async function isBusinessOwner(
  supabase: Awaited<ReturnType<typeof createServerClient>>,
  businessId: string
): Promise<boolean> {
  const { data, error } = await supabase.rpc('is_business_owner', { bid: businessId });
  if (error) throw error;
  return data === true;
}

/**
 * Hanya pemilik (pembuat bisnis) dan superadmin bisnis itu yang boleh
 * menghapus transaksi. Anggota berakses penuh lain (staff/admin/akuntan)
 * boleh mencatat & mengubah, tapi hapus harus lewat pemilik.
 *
 * Penegak sebenarnya adalah trigger `trg_guard_transaction_delete` (migr 160)
 * yang juga menutup jalur langsung dari browser; cek ini hanya supaya route
 * bisa menjawab 403 yang rapi sebelum menyentuh data. Tetap panggil
 * `canManageBusiness()` lebih dulu.
 */
export async function canDeleteBusinessTransactions(
  supabase: Awaited<ReturnType<typeof createServerClient>>,
  businessId: string
): Promise<boolean> {
  const { data, error } = await supabase.rpc('can_delete_business_transactions', { bid: businessId });
  if (error) throw error;
  return data === true;
}

/**
 * Privilege khusus untuk mengubah transaksi yang normalnya terkunci.
 *
 * - `isSuperadmin` (profiles.default_role) → boleh edit transaksi posted DAN
 *   menembus period lock.
 * - `isBusinessCreator` (businesses.created_by) → boleh edit transaksi posted
 *   di bisnis buatannya sendiri, tapi TETAP tunduk pada period lock (kunci
 *   periode adalah keputusan tutup buku bisnis itu sendiri; creator bisa
 *   membukanya lewat PeriodLockManager bila perlu).
 *
 * Ini bukan pengganti cek akses tulis — route tetap wajib `canManageBusiness()`.
 * Aturan yang sama ditegakkan ulang di RPC `update_multi_line_transaction`
 * (migr 153).
 */
export async function getTransactionEditPrivileges(
  supabase: Awaited<ReturnType<typeof createServerClient>>,
  userId: string,
  businessId: string
): Promise<{ isSuperadmin: boolean; isBusinessCreator: boolean }> {
  const [{ data: profile }, { data: business }] = await Promise.all([
    supabase.from('profiles').select('default_role').eq('id', userId).maybeSingle(),
    supabase.from('businesses').select('created_by').eq('id', businessId).maybeSingle(),
  ]);

  return {
    isSuperadmin: normalizeRole(profile?.default_role) === 'superadmin',
    isBusinessCreator: !!business?.created_by && business.created_by === userId,
  };
}
