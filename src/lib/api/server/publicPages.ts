import { revalidateTag } from 'next/cache';
import { createAdminClient } from '@/lib/supabase-server';
import {
  PUBLIC_BUSINESSES_CACHE_TAG,
  publicSlugCacheTag,
  storefrontRatesCacheTag,
} from '@/lib/publicPageCache';

/**
 * Buang semua cache publik yang menampilkan data bisnis ini:
 *   - widget Storefront di landing page (`/api/public-businesses`)
 *   - halaman bio `/[slug]`
 *   - harga kalender yang dipajang di keduanya
 *
 * Panggil dari route handler SETELAH tulisan ke DB berhasil — untuk apa pun
 * yang tampil di halaman publik: link, aturan harga, galeri/showcase,
 * konfigurasi halaman, dan kolom publik `businesses` (nomor WA, label widget…).
 * Tanpa ini perubahan baru terlihat setelah cache kedaluwarsa sendiri (60 dtk
 * untuk `/[slug]`, 5 menit untuk Storefront), dan owner mengira simpannya gagal.
 *
 * Best-effort: gagal membuang cache tidak boleh menggagalkan aksi yang sudah
 * tersimpan, jadi error ditelan.
 */
export async function invalidatePublicPages(businessId: string): Promise<void> {
  try {
    // Next 16: argumen kedua wajib. 'max' = buang seluruh entri bertag ini.
    revalidateTag(PUBLIC_BUSINESSES_CACHE_TAG, 'max');
    // Harga pakai expire 0, bukan 'max': 'max' masih menyajikan entri lama sekali
    // lagi ke pengunjung berikutnya, dan harga lama tidak boleh sempat terlihat.
    revalidateTag(storefrontRatesCacheTag(businessId), { expire: 0 });

    const { data: channel } = await createAdminClient()
      .from('business_omni_channels')
      .select('slug')
      .eq('business_id', businessId)
      .maybeSingle();
    if (channel?.slug) revalidateTag(publicSlugCacheTag(channel.slug), 'max');
  } catch (err) {
    console.error('invalidatePublicPages gagal:', err);
  }
}
