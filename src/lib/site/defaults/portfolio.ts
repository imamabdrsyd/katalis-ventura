/**
 * Isi bawaan template halaman depan "Portofolio".
 *
 * Perannya sama dengan `LANDING_DEFAULTS`: fallback saat dokumen DB belum punya
 * key ini, dan titik awal editor di /admin. Daftar bisnis diambil dari bisnis
 * yang halaman bio-nya sudah dipublikasikan per Desember 2026 — sunting atau
 * hapus lewat /admin, JANGAN dengan mengosongkan nilai di sini (lihat catatan
 * di `defaults/landing.ts`).
 *
 * Tahun berdiri sengaja dikosongkan: `businesses.created_at` adalah tanggal
 * bisnis didaftarkan ke AXION, bukan tanggal berdirinya. Mengisinya dari situ
 * akan menayangkan klaim yang salah.
 */

import type { PortfolioLandingContent } from '../types';

const CONTACT_HREF = 'mailto:imam.isyida@gmail.com';

export const PORTFOLIO_DEFAULTS: PortfolioLandingContent = {
  nav: {
    items: [
      { key: 'about', label: { id: 'Tentang', en: 'About' }, href: '#about', visible: true },
      {
        key: 'portfolio',
        label: { id: 'Portofolio', en: 'Portfolio' },
        href: '#portfolio',
        visible: true,
      },
      {
        key: 'approach',
        label: { id: 'Cara kami', en: 'Approach' },
        href: '#approach',
        visible: true,
      },
      {
        key: 'platform',
        label: { id: 'Platform', en: 'Platform' },
        href: '#platform',
        visible: true,
      },
    ],
    cta: {
      label: { id: 'Partner Login', en: 'Partner Login' },
      href: '/login',
    },
  },

  hero: {
    eyebrow: {
      id: 'PT Imam Katalis Ventura — Venture Builder',
      en: 'PT Imam Katalis Ventura — Venture Builder',
    },
    title: {
      id: 'Kami membangun\nbisnis yang *bertahan*.',
      en: 'We build\nbusinesses that *last*.',
    },
    subtitle: {
      id: 'Katalis Ventura merintis, menjalankan, dan membesarkan bisnis nyata — dari media kreatif, hospitality, sampai produk perawatan diri. Setiap rupiahnya dibukukan di AXION, jadi keputusan kami berangkat dari data.',
      en: 'Katalis Ventura starts, runs, and grows real businesses — from creative media to hospitality to personal care. Every rupiah is booked in AXION, so our decisions start from data.',
    },
    primaryCta: {
      label: { id: 'Lihat portofolio', en: 'See the portfolio' },
      href: '#portfolio',
    },
    secondaryCta: {
      label: { id: 'Ajak kolaborasi', en: 'Work with us' },
      href: CONTACT_HREF,
    },
  },

  sectionOrder: ['manifesto', 'ventures', 'approach', 'numbers', 'platform'],

  sections: {
    manifesto: {
      visible: true,
      eyebrow: { id: 'Tentang kami', en: 'About us' },
      statement: {
        id: 'Kami tidak mengejar valuasi. Kami membangun bisnis yang *untung*, tercatat rapi, dan bisa dipertanggungjawabkan ke setiap partner — karena orang bisa bohong, tapi *angka tidak*.',
        en: "We don't chase valuations. We build businesses that are *profitable*, cleanly booked, and accountable to every partner — because people lie, but *numbers don't*.",
      },
    },

    ventures: {
      visible: true,
      eyebrow: { id: 'Portofolio', en: 'Portfolio' },
      title: { id: 'Bisnis yang sedang kami jalankan.', en: 'The businesses we run.' },
      lead: {
        id: 'Masing-masing punya tim, pelanggan, dan pembukuannya sendiri — tapi dibangun dengan cara yang sama.',
        en: 'Each has its own team, customers, and books — but every one is built the same way.',
      },
      items: [
        {
          key: 'telyufolk',
          name: 'TELYUFOLK',
          sector: { id: 'Media kreatif', en: 'Creative media' },
          city: 'Bandung',
          year: '',
          description: {
            id: 'Media komunitas yang mengangkat cerita orang-orang di Telkom University lewat konten dan event.',
            en: 'A community media brand spotlighting the people of Telkom University through content and events.',
          },
          highlight: {
            id: 'Highlighting the People of TelU',
            en: 'Highlighting the People of TelU',
          },
          logo: 'https://vrtubmgeipellkfsfdbc.supabase.co/storage/v1/object/public/profiles/business-logos/3caeefe9-0419-46a2-bbee-b80fb5e1a6df/1772791534510.png',
          image:
            'https://res.cloudinary.com/du0yzzbwf/image/upload/f_jpg/v1777147694/axion/gallery/3caeefe9-0419-46a2-bbee-b80fb5e1a6df/gaf1yjj2c01dlacavq9m.png',
          href: '/telyufolk',
        },
        {
          key: 'hillside-studio',
          name: 'Hillside Studio',
          sector: { id: 'Akomodasi', en: 'Hospitality' },
          city: 'Bandung',
          year: '',
          description: {
            id: 'Studio menginap di Bandung untuk tamu yang ingin merasakan tempatnya, bukan sekadar singgah.',
            en: 'A stay studio in Bandung for guests who want to feel the place, not just pass through.',
          },
          highlight: {
            id: 'Why just visit a place when you can touch its soul?',
            en: 'Why just visit a place when you can touch its soul?',
          },
          logo: 'https://vrtubmgeipellkfsfdbc.supabase.co/storage/v1/object/public/profiles/business-logos/8a4eab46-1df3-4a13-8cf3-6703001d4c1c/1773381387921.png',
          image:
            'https://res.cloudinary.com/du0yzzbwf/image/upload/f_jpg/v1777148340/axion/gallery/8a4eab46-1df3-4a13-8cf3-6703001d4c1c/qguopqfdachdd9pabnhw.heic',
          href: '/hillside-studio',
        },
        {
          key: 'elvea',
          name: 'elvéa Indonesia',
          sector: { id: 'Perawatan diri', en: 'Personal care' },
          city: 'Bogor',
          year: '',
          description: {
            id: 'Body care berbahan alami dengan satu keyakinan: merawat diri adalah ritual, bukan sekadar rutinitas.',
            en: 'Natural body care built on one belief: self-care is a ritual, not just a routine.',
          },
          highlight: {
            id: 'Natural Rituals. Honest Care.',
            en: 'Natural Rituals. Honest Care.',
          },
          logo: 'https://vrtubmgeipellkfsfdbc.supabase.co/storage/v1/object/public/profiles/business-logos/9c82f533-a907-4c0e-abc5-7f5b8adac107/1777664839243.png',
          image:
            'https://res.cloudinary.com/du0yzzbwf/image/upload/f_jpg/v1777152320/axion/gallery/9c82f533-a907-4c0e-abc5-7f5b8adac107/d2t2v4jdyod2hi88efys.jpg',
          href: '/elveabodycare',
        },
        {
          key: 'telcantik',
          name: 'Telcantik',
          sector: { id: 'Media kreatif', en: 'Creative media' },
          city: 'Bandung',
          year: '',
          description: {
            id: 'Media apresiasi yang merayakan mahasiswa Telkom University lewat konten dan event kampus.',
            en: 'An appreciation media brand celebrating Telkom University students through content and campus events.',
          },
          highlight: {
            id: 'Appreciating the beauty of Tel-U Students',
            en: 'Appreciating the beauty of Tel-U Students',
          },
          logo: 'https://vrtubmgeipellkfsfdbc.supabase.co/storage/v1/object/public/profiles/business-logos/4a1fd439-976d-463c-989b-574de839f917/1778007740821.png',
          image: '',
          href: '/telcantik',
        },
        {
          key: 'more-and-tea',
          name: 'More&Tea',
          sector: { id: 'Makanan & minuman', en: 'Food & beverage' },
          city: 'Bogor',
          year: '',
          description: {
            id: 'Brand minuman berbasis teh dari Bogor.',
            en: 'A tea-based beverage brand from Bogor.',
          },
          highlight: { id: '', en: '' },
          logo: 'https://vrtubmgeipellkfsfdbc.supabase.co/storage/v1/object/public/profiles/business-logos/2447f460-ee81-4582-a622-003ff2597946/1777664584855.png',
          image: '',
          href: '',
        },
      ],
    },

    approach: {
      visible: true,
      eyebrow: { id: 'Cara kami membangun', en: 'How we build' },
      title: {
        id: 'Empat langkah, diulang di setiap bisnis.',
        en: 'Four steps, repeated for every business.',
      },
      lead: {
        id: 'Bukan rumus rahasia — cuma disiplin yang sama, dijalankan berulang kali.',
        en: 'No secret formula — just the same discipline, run again and again.',
      },
      steps: [
        {
          n: '01',
          title: { id: 'Temukan', en: 'Spot' },
          body: {
            id: 'Mulai dari masalah nyata di pasar yang kami kenal — kampus, kota, dan komunitas kami sendiri.',
            en: 'Start from real problems in markets we know — our campus, our cities, our own communities.',
          },
        },
        {
          n: '02',
          title: { id: 'Bangun', en: 'Build' },
          body: {
            id: 'Tim kecil, modal yang disiplin, dan produk pertama secepat mungkin sampai di tangan pelanggan.',
            en: "Small teams, disciplined capital, and a first product in customers' hands as fast as possible.",
          },
        },
        {
          n: '03',
          title: { id: 'Ukur', en: 'Measure' },
          body: {
            id: 'Setiap transaksi dibukukan double-entry di AXION sejak hari pertama. Laba rugi, neraca, dan arus kas selalu terkini.',
            en: 'Every transaction is booked double-entry in AXION from day one. P&L, balance sheet, and cash flow stay current.',
          },
        },
        {
          n: '04',
          title: { id: 'Besarkan', en: 'Scale' },
          body: {
            id: 'Yang terbukti untung kami besarkan, yang tidak kami hentikan cepat. Data yang memutuskan, bukan ego.',
            en: "What proves profitable, we grow. What doesn't, we stop fast. Data decides, not ego.",
          },
        },
      ],
    },

    numbers: {
      visible: true,
      eyebrow: { id: 'Dalam angka', en: 'By the numbers' },
      items: [
        { value: '5', label: { id: 'Bisnis di portofolio', en: 'Businesses in portfolio' } },
        { value: '4', label: { id: 'Sektor', en: 'Sectors' } },
        { value: '2', label: { id: 'Kota', en: 'Cities' } },
        { value: '100%', label: { id: 'Dibukukan di AXION', en: 'Booked in AXION' } },
      ],
    },

    platform: {
      visible: true,
      eyebrow: { id: 'Dijalankan di AXION', en: 'Run on AXION' },
      title: {
        id: 'Satu mesin akuntansi untuk semua bisnis kami.',
        en: 'One accounting engine for every business we run.',
      },
      lead: {
        id: 'AXION lahir dari kebutuhan kami sendiri: membukukan banyak bisnis dengan disiplin double-entry, lalu memberi setiap partner akses ke angka yang sama.',
        en: 'AXION was born from our own need: booking many businesses with double-entry discipline, and giving every partner access to the same numbers.',
      },
      cta: {
        label: { id: 'Masuk AXION', en: 'Enter AXION' },
        href: '/login',
      },
      imageLight: '/images/landing-page-2.png',
      imageDark: '/images/landing-page-dark.png',
    },
  },

  closing: {
    visible: true,
    marquee: { id: 'Mari membangun bersama', en: "Let's build together" },
    title: {
      id: 'Punya ide bisnis, atau ingin jadi partner?',
      en: 'Got a business idea, or want to partner?',
    },
    lead: {
      id: 'Kami terbuka untuk kolaborasi, co-founding, dan partner investasi.',
      en: "We're open to collaborations, co-founding, and investment partners.",
    },
    cta: {
      label: { id: 'Hubungi kami', en: 'Get in touch' },
      href: CONTACT_HREF,
    },
  },

  seo: {
    title: 'Katalis Ventura — Venture builder di balik AXION',
    description:
      'PT Imam Katalis Ventura merintis dan menjalankan bisnis nyata di Bandung & Bogor — media kreatif, hospitality, perawatan diri, dan F&B — semuanya dibukukan di AXION.',
  },
};
