import { describe, expect, it } from 'vitest';
import { mergeSiteContent } from '@/lib/site/merge';
import { landingContentSchema } from '@/lib/site/validation';
import { LANDING_DEFAULTS } from '@/lib/site/defaults/landing';
import { hasLivePortfolioTarget } from '@/lib/site/landingNav';
import {
  splitEmphasisLines,
  splitEmphasisWords,
  stripEmphasis,
} from '@/components/landing/portfolio/emphasis';
import { canOptimizeImage } from '@/components/landing/portfolio/media';
import type { LandingContent } from '@/lib/site/types';

/**
 * Template halaman depan "Portofolio" (Des 2026).
 *
 * Yang paling berisiko: dokumen `landing` yang SUDAH tayang tidak punya field
 * `variant` & `portfolio`. Kalau merge-nya salah, halaman depan bisa berganti
 * template sendiri, atau editor gagal menyimpan karena skema baru menolak isi
 * lama.
 */

describe('template halaman depan — kompatibilitas dokumen lama', () => {
  it('dokumen tanpa variant tetap merender template SaaS', () => {
    const legacy = { hero: { eyebrow: { id: 'Lama', en: 'Old' } } };
    const merged = mergeSiteContent(LANDING_DEFAULTS, legacy);
    expect(merged.variant).toBe('saas');
    expect(merged.hero.eyebrow.id).toBe('Lama');
    expect(merged.portfolio.sections.ventures.items.length).toBeGreaterThan(0);
  });

  it('variant dari DB menang atas default', () => {
    const merged = mergeSiteContent(LANDING_DEFAULTS, { variant: 'portfolio' });
    expect(merged.variant).toBe('portfolio');
  });

  it('daftar bisnis yang dikosongkan admin tidak dihidupkan lagi dari default', () => {
    const merged = mergeSiteContent(LANDING_DEFAULTS, {
      portfolio: { sections: { ventures: { items: [] } } },
    });
    expect(merged.portfolio.sections.ventures.items).toEqual([]);
    // Field saudara tetap dari default.
    expect(merged.portfolio.sections.ventures.title.id).toBe(
      LANDING_DEFAULTS.portfolio.sections.ventures.title.id
    );
  });
});

describe('landingContentSchema — template portofolio', () => {
  it('menerima default kode apa adanya', () => {
    const result = landingContentSchema.safeParse(LANDING_DEFAULTS);
    expect(result.success).toBe(true);
  });

  it('menerima link & gambar kosong pada kartu bisnis', () => {
    const doc = structuredClone(LANDING_DEFAULTS) as LandingContent;
    doc.portfolio.sections.ventures.items[0] = {
      ...doc.portfolio.sections.ventures.items[0],
      href: '',
      image: '',
      logo: '',
    };
    expect(landingContentSchema.safeParse(doc).success).toBe(true);
  });

  it('menolak javascript: di link kartu bisnis', () => {
    const doc = structuredClone(LANDING_DEFAULTS) as LandingContent;
    doc.portfolio.sections.ventures.items[0].href = 'javascript:alert(1)';
    expect(landingContentSchema.safeParse(doc).success).toBe(false);
  });

  it('menolak kunci bisnis ganda', () => {
    const doc = structuredClone(LANDING_DEFAULTS) as LandingContent;
    const first = doc.portfolio.sections.ventures.items[0];
    doc.portfolio.sections.ventures.items.push({ ...first });
    expect(landingContentSchema.safeParse(doc).success).toBe(false);
  });

  it('menolak variant yang tidak dikenal', () => {
    expect(
      landingContentSchema.safeParse({ ...LANDING_DEFAULTS, variant: 'magazine' }).success
    ).toBe(false);
  });
});

describe('hasLivePortfolioTarget', () => {
  it('mematikan link ke section portofolio yang disembunyikan', () => {
    const portfolio = structuredClone(LANDING_DEFAULTS.portfolio);
    portfolio.sections.ventures.visible = false;
    expect(hasLivePortfolioTarget(portfolio, '#portfolio')).toBe(false);
    expect(hasLivePortfolioTarget(portfolio, '#about')).toBe(true);
    expect(hasLivePortfolioTarget(portfolio, 'mailto:a@b.co')).toBe(true);
  });
});

describe('emphasis — penekanan *kata* di judul', () => {
  it('memecah baris dan menandai kata yang ditekankan', () => {
    expect(splitEmphasisLines('Kami membangun\nbisnis yang *bertahan*.')).toEqual([
      [
        { text: 'Kami', em: false, gapBefore: false },
        { text: 'membangun', em: false, gapBefore: true },
      ],
      [
        { text: 'bisnis', em: false, gapBefore: false },
        { text: 'yang', em: false, gapBefore: true },
        { text: 'bertahan', em: true, gapBefore: true },
        // Tanda baca menempel ke penekanan — tidak boleh tampil "bertahan ."
        { text: '.', em: false, gapBefore: false },
      ],
    ]);
  });

  it('frasa bertanda menjadi beberapa kata yang semuanya ditekankan', () => {
    expect(splitEmphasisWords('angka *tidak bohong*')).toEqual([
      { text: 'angka', em: false, gapBefore: false },
      { text: 'tidak', em: true, gapBefore: true },
      { text: 'bohong', em: true, gapBefore: true },
    ]);
  });

  it('bintang tanpa pasangan dibiarkan sebagai teks', () => {
    expect(splitEmphasisWords('5* hotel')).toEqual([
      { text: '5*', em: false, gapBefore: false },
      { text: 'hotel', em: false, gapBefore: true },
    ]);
  });

  it('stripEmphasis menghasilkan teks polos satu baris', () => {
    expect(stripEmphasis('Kami membangun\nbisnis yang *bertahan*.')).toBe(
      'Kami membangun bisnis yang bertahan.'
    );
  });
});

describe('canOptimizeImage — host next/image', () => {
  it('mengoptimasi path lokal, Supabase, dan Cloudinary', () => {
    expect(canOptimizeImage('/images/landing-page-2.png')).toBe(true);
    expect(canOptimizeImage('https://abc.supabase.co/storage/v1/object/public/x.png')).toBe(true);
    expect(canOptimizeImage('https://res.cloudinary.com/demo/image/upload/x.jpg')).toBe(true);
  });

  it('host lain dimuat apa adanya agar halaman tidak melempar error', () => {
    expect(canOptimizeImage('https://images.example.com/a.jpg')).toBe(false);
    expect(canOptimizeImage('not a url')).toBe(false);
  });
});
