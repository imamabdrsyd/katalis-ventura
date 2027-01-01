import { NextRequest, NextResponse } from 'next/server';
import { unstable_cache } from 'next/cache';
import { createAdminClient } from '@/lib/supabase-server';
import { withRouteTiming } from '@/lib/api/server/timing';
import { withStorefrontPricing } from '@/lib/api/server/storefrontPricing';
import { PUBLIC_BUSINESSES_CACHE_TAG } from '@/lib/publicPageCache';

/**
 * Yang di-cache adalah DATA-nya (lihat `loadPublicBusinesses` di bawah), bukan
 * respons HTTP-nya di CDN.
 *
 * Header ini dulu `s-maxage=300, stale-while-revalidate=1800`. Efeknya: owner
 * yang mengganti nomor WhatsApp lalu membuka landing page masih melihat nomor
 * lama — 5 menit pasti, dan sampai 35 menit kalau CDN menyajikan versi basi
 * sambil me-refresh di belakang. Tidak ada cara memotongnya, karena cache CDN
 * tidak bisa disentuh `revalidateTag`. Persis momen yang bikin orang mengira
 * penyimpanannya tidak bekerja lalu mengetik ulang berkali-kali.
 *
 * Dengan datanya di Next Data Cache, round trip ke Supabase tetap hilang, tapi
 * pembatalannya jadi instan begitu owner menyimpan perubahan.
 */
const CACHE_CONTROL = 'public, max-age=0, must-revalidate';

export interface PublicGalleryImage {
  url: string;
  sort_order: number;
}

export interface PublicLink {
  id: string;
  channel_type: string;
  label: string;
  url: string;
  is_primary: boolean;
  sort_order: number;
}

export interface PublicWidgetLabels {
  date_label?: string;
  checkin_label?: string;
  checkout_label?: string;
  note_label?: string;
  note_placeholder?: string;
  cta_label?: string;
  action_label?: string;
  reservation_subtitle?: string;
}

export interface PublicPricingRule {
  id: string;
  date_from: string;
  date_to: string;
  price: number;
  label: string | null;
}

export interface PublicBusiness {
  id: string;
  business_name: string;
  slug: string | null;
  business_type: 'jasa' | 'produk' | 'dagang' | null;
  business_sector: string | null;
  city: string | null;
  whatsapp_number: string | null;
  widget_action_label: string | null;
  logo_url: string | null;
  gallery: PublicGalleryImage[];
  links: PublicLink[];
  widget_date_mode?: 'single' | 'double';
  widget_labels?: PublicWidgetLabels;
  show_pricing?: boolean;
  default_price?: number | null;
  price_unit?: string | null;
  pricing_rules?: PublicPricingRule[];
}

interface RawOmniChannel {
  id: string;
  slug: string | null;
  is_published: boolean;
  gallery_images: unknown;
  showcase_images: unknown;
  layout_mode: string | null;
  show_gallery: boolean | null;
  show_showcase: boolean | null;
  show_widget: boolean | null;
  show_links: boolean | null;
  widget_date_mode: string | null;
  widget_labels: unknown;
  show_pricing: boolean | null;
  default_price: number | string | null;
  price_unit: string | null;
  links: Array<{
    id: string;
    channel_type: string;
    label: string;
    subtitle?: string | null;
    url: string;
    is_active: boolean;
    is_primary: boolean;
    sort_order: number;
    lucide_icon?: string | null;
  }> | null;
  pricing_rules: Array<{
    id: string;
    date_from: string;
    date_to: string;
    price: number | string;
    label: string | null;
  }> | null;
}

interface RawBusinessRow {
  id: string;
  business_name: string;
  business_type: 'jasa' | 'produk' | 'dagang' | null;
  business_sector: string | null;
  city: string | null;
  whatsapp_number: string | null;
  widget_action_label: string | null;
  logo_url: string | null;
  omni_channel: RawOmniChannel | RawOmniChannel[] | null;
}

function normalizeGallery(raw: unknown): PublicGalleryImage[] {
  if (!Array.isArray(raw)) return [];
  return raw
    .filter((x): x is { url: string; sort_order?: number } =>
      x != null && typeof x === 'object' && typeof (x as any).url === 'string'
    )
    .map((x, i) => ({
      url: x.url,
      sort_order: typeof x.sort_order === 'number' ? x.sort_order : i,
    }))
    .sort((a, b) => a.sort_order - b.sort_order);
}

function normalizeLayoutMode(raw: unknown): 'classic' | 'modern' | 'clean' {
  return raw === 'modern' || raw === 'clean' ? raw : 'classic';
}

/**
 * Query ini menyentuh 4 tabel sekaligus untuk setiap request landing page.
 * Di-cache 5 menit supaya biayanya cuma sekali per jendela itu, dengan tag
 * supaya route yang mengubah isinya bisa membatalkannya seketika — 5 menit itu
 * batas atas kebasian kalau tidak ada yang menyimpan apa pun, bukan jeda normal
 * antara "owner menekan simpan" dan "pengunjung melihat hasilnya".
 */
const loadPublicBusinesses = unstable_cache(
  async (): Promise<PublicBusiness[]> => {
    const supabase = createAdminClient();

    const { data, error } = await supabase
      .from('businesses')
      .select(
        `
        id, business_name, business_type, business_sector,
        city, whatsapp_number, widget_action_label, logo_url,
        omni_channel:business_omni_channels (
          id, slug, is_published, gallery_images, showcase_images, layout_mode,
          show_gallery, show_showcase, show_widget, show_links,
          widget_date_mode, widget_labels,
          show_pricing, default_price, price_unit,
          links:business_omni_channel_links ( id, channel_type, label, subtitle, url, is_active, is_primary, sort_order, lucide_icon ),
          pricing_rules:business_pricing_rules ( id, date_from, date_to, price, label )
        )
      `
      )
      .eq('is_public', true)
      .eq('is_archived', false)
      .order('business_name', { ascending: true });

    // Sengaja dilempar, bukan dibalikkan sebagai array kosong: `unstable_cache`
    // hanya menyimpan promise yang resolve, jadi kegagalan DB tidak ikut
    // terkunci di cache selama 5 menit. Penanganannya ada di GET.
    if (error) throw error;

    const businesses: PublicBusiness[] = (data as unknown as RawBusinessRow[] ?? []).map((row) => {
      // omni_channel bisa berupa object (1:1) atau array tergantung Supabase resolver — normalize ke object
      const oc = Array.isArray(row.omni_channel) ? row.omni_channel[0] : row.omni_channel;
      const isPublished = !!oc?.is_published;

      const gallery = isPublished ? normalizeGallery(oc?.gallery_images) : [];
      const showcase = isPublished ? normalizeGallery(oc?.showcase_images) : [];
      const layoutMode = normalizeLayoutMode(oc?.layout_mode);
      const links: PublicLink[] = isPublished
        ? (oc?.links ?? [])
            .filter((l) => l.is_active)
            .sort((a, b) => a.sort_order - b.sort_order)
            .map(({ id, channel_type, label, subtitle, url, is_primary, sort_order, lucide_icon }) => ({
              id,
              channel_type,
              label,
              subtitle: subtitle ?? null,
              url,
              is_primary: !!is_primary,
              sort_order,
              lucide_icon: lucide_icon ?? null,
            }))
        : [];

      const showPricing = isPublished && !!oc?.show_pricing;
      const pricingRules: PublicPricingRule[] = showPricing
        ? (oc?.pricing_rules ?? []).map((r) => ({
            id: r.id,
            date_from: r.date_from,
            date_to: r.date_to,
            price: typeof r.price === 'string' ? parseFloat(r.price) : r.price,
            label: r.label,
          }))
        : [];

      return {
        id: row.id,
        business_name: row.business_name,
        slug: oc?.slug ?? null,
        business_type: row.business_type,
        business_sector: row.business_sector,
        city: row.city,
        whatsapp_number: row.whatsapp_number,
        widget_action_label: row.widget_action_label,
        logo_url: row.logo_url,
        gallery,
        showcase,
        layout_mode: layoutMode,
        show_gallery: oc?.show_gallery !== false,
        show_showcase: oc?.show_showcase !== false,
        show_widget: oc?.show_widget !== false,
        show_links: oc?.show_links !== false,
        links,
        widget_date_mode: (oc?.widget_date_mode as 'single' | 'double') ?? 'double',
        widget_labels: (oc?.widget_labels ?? {}) as PublicWidgetLabels,
        show_pricing: showPricing,
        default_price: showPricing && oc?.default_price != null
          ? (typeof oc.default_price === 'string' ? parseFloat(oc.default_price) : oc.default_price)
          : null,
        price_unit: showPricing ? oc?.price_unit ?? null : null,
        pricing_rules: pricingRules,
      };
    });

    return businesses;
  },
  ['public-businesses'],
  { revalidate: 300, tags: [PUBLIC_BUSINESSES_CACHE_TAG] }
);

/**
 * GET /api/public-businesses
 * Public endpoint — intentionally unauthenticated.
 * Returns bisnis yang opt-in tampil di landing page (is_public = true),
 * lengkap dengan gallery & links omni-channel (jika halaman publik di-publish).
 */
export async function GET(request: NextRequest) {
  return withRouteTiming(request, '/api/public-businesses', async () => {
    try {
      const businesses = await Promise.all((await loadPublicBusinesses()).map(withStorefrontPricing));
      return NextResponse.json(
        { businesses },
        { headers: { 'Cache-Control': CACHE_CONTROL } }
      );
    } catch (err) {
      console.error('public-businesses route error:', err);
      return NextResponse.json(
        { businesses: [] },
        { status: 200, headers: { 'Cache-Control': CACHE_CONTROL } }
      );
    }
  });
}
