/**
 * Harga storefront: yang dilihat calon tamu di widget `/[slug]` dan landing page.
 * Fungsi murni; pengambilan datanya di `@/lib/api/server/storefrontPricing`.
 *
 * Kalender menyimpan harga NET, yaitu yang diterima pemilik setelah fee Airbnb.
 * Booking langsung tidak kena fee itu, jadi yang dipajang = NET × DIRECT_MARKUP:
 * pemilik menerima lebih banyak, tamu tetap membayar lebih murah dari Airbnb.
 *
 * Markup HANYA untuk tampilan storefront. Kalender admin, booking, dan transaksi
 * tetap memakai NET langsung dari `@/lib/rates`.
 */

import type { CatalogItem } from '@/types';
import type { PublicBusiness } from '@/components/omnichannel/types';
import {
  buildOverrideMap,
  buildUnitBaseRates,
  groupIntoRanges,
  listDatesInRange,
  resolveNightPriceV2,
  type RateOverride,
} from '@/lib/rates';

/** Bagian harga Airbnb yang diterima pemilik: harga di Airbnb = NET ÷ angka ini. */
export const AIRBNB_NET_RATIO = 0.82795;

/**
 * Markup booking langsung: 1.1 = NET + 10%. Cukup ubah di sini.
 *
 * Harus di bawah 1 ÷ AIRBNB_NET_RATIO (≈ 1,2078). Di atas itu booking langsung
 * jadi lebih mahal daripada Airbnb.
 */
export const DIRECT_MARKUP = 1.1;

/** NET → harga yang dipajang, dibulatkan ke Rp 1.000 terdekat. */
export function toDirectPrice(net: number, markup: number = DIRECT_MARKUP): number {
  // toFixed membuang sisa pecahan biner: 430.000 × 1,15 terhitung 494.499,99…,
  // padahal tepat di tengah dan seharusnya naik ke 495.000.
  return Math.round(Number(((net * markup) / 1000).toFixed(6))) * 1000;
}

/** Tarif satu unit, apa adanya dari DB (NET). */
export interface UnitRateSource {
  items: Array<Pick<CatalogItem, 'default_price' | 'unit' | 'is_active' | 'service_role' | 'rate_kind'>>;
  overrides: RateOverride[];
}

/** Field harga yang dibaca widget. */
export type StorefrontPricing = Pick<
  PublicBusiness,
  'show_pricing' | 'default_price' | 'price_unit' | 'monthly_price' | 'pricing_rules'
>;

/**
 * Rakit harga widget dari kalender unit untuk tanggal [from, to].
 *
 * Harga per malam memakai resolver yang sama dengan kalender admin: override
 * tanggal itu, lalu harga dasar weekday/weekend. Markup dan pembulatan dipasang
 * per malam, jadi total di widget = jumlah harga malam yang terlihat tamu.
 *
 * null = unit belum punya tarif menginap.
 */
export function buildCalendarPricing(
  { items, overrides }: UnitRateSource,
  from: string,
  to: string
): StorefrontPricing | null {
  const base = buildUnitBaseRates(items);
  const baseNightly = base.weekday ?? base.weekend;
  if (baseNightly == null) return null;

  const overrideMap = buildOverrideMap(overrides);
  const nights = listDatesInRange(from, to).map((date) => {
    const night = resolveNightPriceV2(date, base, overrideMap);
    return { ...night, price: toDirectPrice(night.price) };
  });
  const nightlyItem = (kind: 'weekday' | 'weekend') =>
    items.find((item) => item.service_role === 'main' && item.rate_kind === kind);

  return {
    show_pricing: true,
    // Dipakai widget untuk tanggal setelah `to`.
    default_price: toDirectPrice(baseNightly),
    price_unit: (nightlyItem('weekday') ?? nightlyItem('weekend'))?.unit ?? 'malam',
    // Tanpa markup: aturan markup hanya untuk harga per malam.
    monthly_price: base.monthly,
    pricing_rules: groupIntoRanges(nights).map((range, i) => ({
      id: `calendar-rate-${i}`,
      date_from: range.start,
      date_to: range.end,
      price: range.price,
      label: range.overridden ? 'Harga khusus' : null,
    })),
  };
}
