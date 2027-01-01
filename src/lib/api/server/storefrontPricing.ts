import { unstable_cache } from 'next/cache';
import { createAdminClient } from '@/lib/supabase-server';
import { storefrontRatesCacheTag } from '@/lib/publicPageCache';
import {
  buildCalendarPricing,
  type StorefrontPricing,
  type UnitRateSource,
} from '@/lib/storefrontPricing';

const HORIZON_DAYS = 365;

/**
 * Pasang harga storefront ke bisnis yang akan ditampilkan. Satu-satunya tempat
 * yang menentukan sumber harganya, dipakai `/[slug]` dan landing page:
 *
 *   1. Kalender unit: override tanggal → harga dasar item layanan, lalu markup.
 *   2. Bisnis tanpa tarif menginap: harga yang diketik manual di pengaturan
 *      halaman publik, yang sudah ada di `business`. Tanpa markup.
 *
 * Bila kalendernya gagal dibaca, harga disembunyikan. Jatuh ke harga manual akan
 * memajang angka yang salah; tanpa estimasi, tamu tetap bisa bertanya di WhatsApp.
 */
export async function withStorefrontPricing<T extends StorefrontPricing & { id: string }>(
  business: T
): Promise<T> {
  if (!business.show_pricing) return business;

  const now = Date.now();
  const from = isoDate(now);
  const to = isoDate(now + HORIZON_DAYS * 86_400_000);
  try {
    const source = await loadUnitRates(business.id, from, to, Math.floor(now / 60_000));
    return { ...business, ...(source && buildCalendarPricing(source, from, to)) };
  } catch (err) {
    console.error('Harga storefront gagal dimuat:', err);
    return { ...business, show_pricing: false };
  }
}

function isoDate(ms: number): string {
  return new Date(ms).toISOString().slice(0, 10);
}

/**
 * Di-cache 60 detik, dan `minute` ikut jadi kunci supaya batas itu sungguhan.
 *
 * `revalidate` saja tidak cukup: entri yang lewat waktunya tetap disajikan dulu,
 * baru diperbarui di belakang. Di halaman yang jarang dibuka, pengunjung pertama
 * melihat harga dari kunjungan sebelumnya, bisa berjam-jam lalu (Issue #68).
 */
function loadUnitRates(businessId: string, from: string, to: string, minute: number) {
  return unstable_cache(
    () => fetchUnitRates(businessId, from, to),
    ['storefront-rates', businessId, String(minute)],
    { revalidate: 60, tags: [storefrontRatesCacheTag(businessId)] }
  )();
}

/**
 * Tarif unit aktif pertama. `unit_daily_rates` hanya bisa dibaca anggota bisnis,
 * jadi lewat service role, dan yang dikirim ke browser cuma hasil markup-nya.
 *
 * Satu query, bukan unit dulu baru tarifnya: server dan DB beda benua, tiap round
 * trip menambah waktu tunggu halaman.
 */
async function fetchUnitRates(
  businessId: string,
  from: string,
  to: string
): Promise<UnitRateSource | null> {
  const { data, error } = await createAdminClient()
    .from('business_units')
    .select(
      `items:catalog_items!catalog_items_unit_id_fkey ( default_price, unit, is_active, service_role, rate_kind ),
       overrides:unit_daily_rates ( date, price )`
    )
    .eq('business_id', businessId)
    .eq('is_active', true)
    .is('deleted_at', null)
    .eq('items.business_id', businessId)
    .eq('items.is_active', true)
    .is('items.deleted_at', null)
    .eq('overrides.business_id', businessId)
    .gte('overrides.date', from)
    .lte('overrides.date', to)
    .order('sort_order', { ascending: true })
    .limit(1)
    .maybeSingle()
    .overrideTypes<UnitRateSource, { merge: false }>();

  if (error) throw error;
  return data;
}
