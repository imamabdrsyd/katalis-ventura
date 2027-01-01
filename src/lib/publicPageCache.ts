/**
 * Kunci cache halaman publik omnichannel (`/[slug]`).
 *
 * Ada di modul sendiri, BUKAN di `app/[slug]/page.tsx`, karena Next.js melarang
 * named export sembarangan dari file `page` — satu-satunya export yang boleh di
 * sana cuma yang dikenal framework (default, generateMetadata, revalidate, dst).
 *
 * Data halaman publik di-cache 60 detik lewat `unstable_cache` dengan tag ini.
 * Route yang mengubah isinya memanggil `revalidateTag(publicSlugCacheTag(slug))`
 * supaya perubahan langsung terlihat, bukan menunggu 60 detik:
 *   - PUT /api/omni-channel/[businessId]  → owner menyimpan konfigurasi halaman
 *   - POST /api/public/events/register    → pendaftar baru mengubah hitungan slot
 */
export function publicSlugCacheTag(slug: string): string {
  return `public-slug:${slug}`;
}

/**
 * Kunci cache harga kalender yang dipajang di storefront, per bisnis. Dipakai
 * `/[slug]` dan landing page lewat `@/lib/api/server/storefrontPricing`.
 */
export function storefrontRatesCacheTag(businessId: string): string {
  return `storefront-rates:${businessId}`;
}

/**
 * Kunci cache daftar bisnis publik (`GET /api/public-businesses`), yang
 * menyuplai widget Storefront di landing page.
 *
 * Route itu dulu hanya mengandalkan `s-maxage=300, stale-while-revalidate=1800`
 * di CDN — artinya perubahan nomor WhatsApp atau label widget baru terlihat
 * 5–35 menit kemudian, dan tidak ada cara membatalkannya lebih awal. Sekarang
 * datanya di-cache lewat `unstable_cache` dengan tag ini, jadi setiap route
 * yang mengubah isinya bisa membatalkannya seketika. Di route handler cukup
 * panggil `invalidatePublicPages(businessId)` (`@/lib/api/server/publicPages`),
 * yang membuang tag ini sekaligus tag `/[slug]`. Dipakai oleh: PATCH bisnis
 * (kolom publik), PUT konfigurasi halaman, link, aturan harga, galeri/showcase,
 * dan route `/revalidate` untuk tulisan dari browser.
 */
export const PUBLIC_BUSINESSES_CACHE_TAG = 'public-businesses';
