import type { createAdminClient } from '@/lib/supabase-server';

type AdminClient = ReturnType<typeof createAdminClient>;

/** Pesan tunggal saat bisnis aktif bot sudah bukan bisnis user lagi. */
export const NO_LONGER_MEMBER_MESSAGE =
  '❌ Kamu sudah tidak punya akses ke bisnis aktif. Ketik /bisnis untuk memilih bisnis lain.';

/**
 * Apakah user masih anggota bisnis (role apa pun) atau pembuatnya.
 *
 * Bot menyimpan bisnis aktif di `telegram_connections.default_business_id`, dan
 * tidak ada yang mengosongkannya saat anggota dikeluarkan. Karena bot memakai
 * admin client (tanpa RLS), setiap pembacaan data bisnis wajib lewat cek ini.
 */
export async function canReadBusiness(
  admin: AdminClient,
  userId: string,
  businessId: string
): Promise<boolean> {
  const [{ data: role }, { data: business }] = await Promise.all([
    admin
      .from('user_business_roles')
      .select('role')
      .eq('user_id', userId)
      .eq('business_id', businessId)
      .maybeSingle(),
    admin.from('businesses').select('created_by').eq('id', businessId).maybeSingle(),
  ]);
  return !!role || business?.created_by === userId;
}
