import type { Metadata } from 'next';
import LandingPageClient from '@/components/landing/LandingPageClient';
import PortfolioLandingClient from '@/components/landing/portfolio/PortfolioLandingClient';
import { getLandingContent, getSeoContent } from '@/lib/site/server';

/**
 * Landing page axionventura.com.
 *
 * Dulu seluruh halaman ini satu Client Component dengan teks hardcode. Sekarang
 * jadi shell Server Component tipis: isinya diambil dari Site CMS di server,
 * lalu diserahkan ke renderer klien yang memegang animasi & interaksi.
 *
 * Dua keuntungan dari memindahkannya ke server:
 *   - Teks ikut ter-render di HTML awal, jadi terbaca crawler. Versi lama
 *     merakit teks di klien.
 *   - Tidak ada kedipan "konten default → konten CMS" seperti kalau konten
 *     di-fetch dari useEffect.
 *
 * Template yang dirender dipilih platform admin di /admin/landing
 * (`content.variant`): `saas` = landing produk AXION, `portfolio` = etalase
 * bisnis Katalis Ventura. Halaman tetap statis — pilihan template ikut cache
 * konten yang dibatalkan saat publish.
 *
 * `revalidate` hanya jaring pengaman. Jalur utamanya `revalidateTag` yang
 * dipanggil route publish, sehingga perubahan tayang seketika.
 */
export const revalidate = 3600;

const BASE_URL = 'https://axionventura.com';

/**
 * Template portofolio membawa judul & deskripsinya sendiri. Tanpa ini Google
 * menampilkan deskripsi produk SaaS di atas halaman portofolio.
 *
 * `openGraph` & `twitter` ditulis ulang UTUH, bukan hanya title/description:
 * metadata Next di-merge dangkal per key, jadi objek `openGraph` dari halaman
 * MENGGANTI milik layout — gambar, url, dan siteName akan hilang kalau tidak
 * ikut disalin.
 */
export async function generateMetadata(): Promise<Metadata> {
  const content = await getLandingContent();
  if (content.variant !== 'portfolio') return {};

  const seo = await getSeoContent();
  const { title, description } = content.portfolio.seo;

  return {
    title: { absolute: title },
    description,
    openGraph: {
      type: 'website',
      locale: 'id_ID',
      url: BASE_URL,
      siteName: 'AXION',
      title,
      description,
      images: [
        {
          url: seo.openGraph.imageUrl,
          width: 1200,
          height: 630,
          alt: seo.openGraph.imageAlt,
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: [seo.openGraph.imageUrl],
      creator: seo.twitter.creator,
    },
  };
}

export default async function LandingPage() {
  const content = await getLandingContent();

  if (content.variant === 'portfolio') {
    return <PortfolioLandingClient content={content} />;
  }

  return <LandingPageClient content={content} />;
}
