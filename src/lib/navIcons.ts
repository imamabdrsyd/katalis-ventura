import { createLucideIcon, type IconNode } from 'lucide-react';

/**
 * Ikon menu, masing-masing dalam dua gaya yang bisa dipilih user di Pengaturan:
 *
 * - `axion` (bawaan): "cincin di atas garis", diambil dari huruf O di logo. Garis
 *   netral (bentuk bendanya) + TEPAT satu cincin + satu garis di bawahnya.
 * - `classic`: bentuk lucide apa adanya, dipisah jadi badan dan bagian beraksen.
 *
 * Kedua gaya digambar di SVG yang sama; CSS menampilkan salah satunya menurut
 * `data-nav-icons` (lihat navIconStyle.ts). Tetap dibuat lewat createLucideIcon,
 * jadi pemakaiannya sama persis dengan ikon lucide lain (tebal garis 2, ujung
 * bulat, warna ikut `text-*`).
 *
 * Aksennya jadi indigo hanya di menu sidebar yang disorot atau aktif. Di tempat
 * lain — judul halaman, tab, ⌘K — ikonnya satu warna mengikuti teks. Aturan
 * menggambar ikon baru: DESIGN_SYSTEM.md §1.13.
 */

/** Isi `d` sebuah path, atau elemen lucide yang bukan path. */
type Stroke = string | [tag: 'rect' | 'circle', attrs: Record<string, string>];

interface AxionShape {
  body: string[];
  ring: [cx: number, cy: number, r: number];
  baseline: string;
}

interface ClassicShape {
  body: Stroke[];
  accent: Stroke[];
}

function toNodes(strokes: Stroke[], key: string, className: string): IconNode {
  return strokes.map((stroke, i): IconNode[number] => {
    const [tag, attrs] = typeof stroke === 'string' ? (['path', { d: stroke }] as const) : stroke;
    return [tag, { ...attrs, className, key: `${key}-${i}` }];
  });
}

function navIcon(name: string, axion: AxionShape, classic: ClassicShape) {
  const [cx, cy, r] = axion.ring;
  const ring: Stroke = ['circle', { cx: `${cx}`, cy: `${cy}`, r: `${r}` }];

  return createLucideIcon(`axion-${name}`, [
    ...toNodes(axion.body, 'axion-body', 'nav-icon-axion'),
    ...toNodes([ring, axion.baseline], 'axion-accent', 'nav-icon-axion nav-icon-accent'),
    // Aksen lebih dulu, supaya badannya menutup sambungan garis yang bersentuhan.
    ...toNodes(classic.accent, 'classic-accent', 'nav-icon-classic nav-icon-accent'),
    ...toNodes(classic.body, 'classic-body', 'nav-icon-classic'),
  ]);
}

const CARD = 'M7 2.5h10a3 3 0 0 1 3 3v13a3 3 0 0 1-3 3H7a3 3 0 0 1-3-3v-13a3 3 0 0 1 3-3z';

/** AXION: meteran, porosnya jadi cincin. Klasik: PieChart. */
export const DashboardIcon = navIcon(
  'dashboard',
  {
    body: ['M4.6 17.2a9.2 9.2 0 1 1 14.8 0', 'm14 9.9 2.6-2.7'],
    ring: [12, 12, 2.6],
    baseline: 'M8.5 21h7',
  },
  {
    body: ['M21.21 15.89A10 10 0 1 1 8 2.83'],
    accent: [
      'M21 12c.552 0 1.005-.449.95-.998a10 10 0 0 0-8.953-8.951c-.55-.055-.998.398-.998.95v8a1 1 0 0 0 1 1z',
    ],
  }
);

/** AXION: gedung di atas tanah. Klasik: Building2. */
export const BusinessIcon = navIcon(
  'business',
  {
    body: ['M7 17V5a2 2 0 0 1 2-2h6a2 2 0 0 1 2 2v12', 'M7 10.5H5a2 2 0 0 0-2 2V17', 'M17 8h2a2 2 0 0 1 2 2v7'],
    ring: [12, 9.2, 2.2],
    baseline: 'M4 21h16',
  },
  {
    body: [
      'M6 10H4a2 2 0 0 0-2 2v7a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-2',
      'M6 21V5a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v16',
    ],
    accent: ['M10 12h4', 'M10 8h4', 'M14 21v-3a2 2 0 0 0-4 0v3'],
  }
);

/** AXION: cincin & garis menempati tombol kalkulator. Klasik: Calculator. */
export const AccountingIcon = navIcon(
  'accounting',
  {
    body: [CARD, 'M8 6.6h8', 'M8.2 12h.01', 'M8.2 17.4h.01'],
    ring: [14.3, 12, 2],
    baseline: 'M12.3 17.4h4',
  },
  {
    body: [['rect', { width: '16', height: '20', x: '4', y: '2', rx: '2' }]],
    accent: [
      'M8 6h8',
      'M16 14v4',
      'M16 10h.01',
      'M12 10h.01',
      'M8 10h.01',
      'M12 14h.01',
      'M8 14h.01',
      'M12 18h.01',
      'M8 18h.01',
    ],
  }
);

/** AXION: cincin jadi poros lengan timbangan. Klasik: Scale. */
export const ReportsIcon = navIcon(
  'reports',
  {
    body: [
      'M12 7.2V18',
      'M9.6 5.2 5 6.6 2 14.2a4.4 4.4 0 0 0 6 0L5 6.6',
      'M14.4 5.2 19 6.6l3 7.6a4.4 4.4 0 0 1-6 0l3-7.6',
    ],
    ring: [12, 4.6, 2.4],
    baseline: 'M7.5 21h9',
  },
  {
    body: ['M12 3v18', 'M3 7h1a17 17 0 0 0 8-2 17 17 0 0 0 8 2h1', 'M7 21h10'],
    accent: ['m19 8 3 8a5 5 0 0 1-6 0zV7', 'm5 8 3 8a5 5 0 0 1-6 0zV7'],
  }
);

/** AXION: garis tren yang berujung di satu titik. Klasik: ChartNoAxesCombined. */
export const AnalyticsIcon = navIcon(
  'analytics',
  {
    body: ['m3 15.5 4.6-4.8a.8.8 0 0 1 1.1 0l3 2.8a.8.8 0 0 0 1.1 0l3.6-4.2'],
    ring: [18.4, 6, 2.8],
    baseline: 'M4 21h16',
  },
  {
    body: ['M12 16v5', 'M16 14v7', 'M20 10v11', 'M4 18v3', 'M8 14v7'],
    accent: ['m22 3-8.646 8.646a.5.5 0 0 1-.708 0L9.354 8.354a.5.5 0 0 0-.707 0L2 15'],
  }
);

/** AXION: orang di dalam balon percakapan. Klasik: MessagesSquare. */
export const LeadsIcon = navIcon(
  'leads',
  {
    body: ['M18.5 2.5h-13a3 3 0 0 0-3 3v14.9a.8.8 0 0 0 1.3.6L7.4 18h11.1a3 3 0 0 0 3-3V5.5a3 3 0 0 0-3-3z'],
    ring: [12, 8, 2.2],
    baseline: 'M8.5 13.6h7',
  },
  {
    body: [
      'M20 9a2 2 0 0 1 2 2v10.286a.71.71 0 0 1-1.212.502l-2.202-2.202A2 2 0 0 0 17.172 19H10a2 2 0 0 1-2-2v-1',
    ],
    accent: [
      'M16 10a2 2 0 0 1-2 2H6.828a2 2 0 0 0-1.414.586l-2.202 2.202A.71.71 0 0 1 2 14.286V4a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z',
    ],
  }
);

/** AXION: kalender dengan satu tanggal terpilih. Klasik: CalendarDays. */
export const CalendarIcon = navIcon(
  'calendar',
  {
    body: ['M20.5 17V7A2.5 2.5 0 0 0 18 4.5H6A2.5 2.5 0 0 0 3.5 7v10', 'M8 2.3v4', 'M16 2.3v4', 'M3.5 9.6h17'],
    ring: [12, 14.8, 2],
    baseline: 'M4 21h16',
  },
  {
    body: [['rect', { width: '18', height: '18', x: '3', y: '4', rx: '2' }], 'M8 2v4', 'M16 2v4'],
    accent: [
      'M3 10h18',
      'M8 14h.01',
      'M12 14h.01',
      'M16 14h.01',
      'M8 18h.01',
      'M12 18h.01',
      'M16 18h.01',
    ],
  }
);

/** AXION: dua orang, kepala yang di depan jadi cincin. Klasik: Users. */
export const MembersIcon = navIcon(
  'members',
  {
    body: ['M3.2 17.3a5.6 4.3 0 0 1 11.2 0', 'M15.5 4.1a2.9 2.9 0 0 1 0 5.4', 'M17.7 13.3a5.6 4.3 0 0 1 3.1 4'],
    ring: [8.8, 6.8, 2.9],
    baseline: 'M4 21h16',
  },
  {
    body: ['M16 3.128a4 4 0 0 1 0 7.744', 'M22 21v-2a4 4 0 0 0-3-3.87'],
    accent: ['M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2', ['circle', { cx: '9', cy: '7', r: '4' }]],
  }
);

/** AXION: kartu kontak. Klasik: Contact. */
export const ContactsIcon = navIcon(
  'contacts',
  { body: [CARD], ring: [12, 9.3, 2.9], baseline: 'M8.3 16.6h7.4' },
  {
    body: ['M16 2v2', 'M8 2v2', ['rect', { x: '3', y: '4', width: '18', height: '18', rx: '2' }]],
    accent: ['M7 22v-2a2 2 0 0 1 2-2h6a2 2 0 0 1 2 2v2', ['circle', { cx: '12', cy: '11', r: '3' }]],
  }
);

/** AXION: toko dengan tenda. Klasik: Store. */
export const StoreIcon = navIcon(
  'store',
  {
    body: [
      'M3.2 7.4 4.9 3.9a2 2 0 0 1 1.8-1.1h10.6a2 2 0 0 1 1.8 1.1l1.7 3.5a2.93 2.5 0 0 1-5.87 0 2.93 2.5 0 0 1-5.86 0 2.93 2.5 0 0 1-5.87 0z',
      'M5 12.4V17',
      'M19 12.4V17',
    ],
    ring: [12, 15, 2.1],
    baseline: 'M4 21h16',
  },
  {
    body: ['M4 10.95V19a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8.05', 'M15 21v-5a1 1 0 0 0-1-1h-4a1 1 0 0 0-1 1v5'],
    accent: [
      'M17.774 10.31a1.12 1.12 0 0 0-1.549 0 2.5 2.5 0 0 1-3.451 0 1.12 1.12 0 0 0-1.548 0 2.5 2.5 0 0 1-3.452 0 1.12 1.12 0 0 0-1.549 0 2.5 2.5 0 0 1-3.77-3.248l2.889-4.184A2 2 0 0 1 7 2h10a2 2 0 0 1 1.653.873l2.895 4.192a2.5 2.5 0 0 1-3.774 3.244',
    ],
  }
);

/** AXION: kotak barang, cincin di sudut temu tiga rusuknya. Klasik: Box. */
export const CatalogIcon = navIcon(
  'catalog',
  {
    body: [
      'M11 2.7a2 2 0 0 1 2 0l5.5 3.15a2 2 0 0 1 1 1.75v5.3a2 2 0 0 1-1 1.75L13 17.8a2 2 0 0 1-2 0l-5.5-3.15a2 2 0 0 1-1-1.75V7.6a2 2 0 0 1 1-1.75z',
      'm5 6.7 4.3 2.3',
      'm19 6.7-4.3 2.3',
      'M12 13.8v4',
    ],
    ring: [12, 10.4, 2.2],
    baseline: 'M8 21.5h8',
  },
  {
    body: [
      'M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z',
    ],
    accent: ['m3.3 7 8.7 5 8.7-5', 'M12 22V12'],
  }
);

/** AXION: terompet pesta, cincin jadi konfetinya. Klasik: PartyPopper. */
export const EventsIcon = navIcon(
  'events',
  {
    body: ['M3.7 17.3 8.3 6.7l7 7z', 'M12.3 6.6c.5-1.4.2-2.7-.9-3.9', 'M16.2 11.6c1.6-.7 3.1-.6 4.6.3'],
    ring: [17.6, 5.6, 2.2],
    baseline: 'M4 21h16',
  },
  {
    body: [
      'M5.8 11.3 2 22l10.7-3.79',
      'M11 13c1.93 1.93 2.83 4.17 2 5-.83.83-3.07-.07-5-2-1.93-1.93-2.83-4.17-2-5 .83-.83 3.07.07 5 2Z',
    ],
    accent: [
      'M4 3h.01',
      'M22 8h.01',
      'M15 2h.01',
      'M22 20h.01',
      'm22 2-2.24.75a2.9 2.9 0 0 0-1.96 3.12c.1.86-.57 1.63-1.45 1.63h-.38c-.86 0-1.6.6-1.76 1.44L14 10',
      'm22 13-.82-.33c-.86-.34-1.82.2-1.98 1.11c-.11.7-.72 1.22-1.43 1.22H17',
      'm11 2 .33.82c.34.86-.2 1.82-1.11 1.98C9.52 4.9 9 5.52 9 6.23V7',
    ],
  }
);

/** AXION: gamepad, cincin jadi tombol kanannya. Klasik: Gamepad2. */
export const AssetConsoleIcon = navIcon(
  'asset-console',
  {
    body: [
      'M17.3 3.2H6.7a4 4 0 0 0-4 3.6C2.6 7.6 2 12 2 13.5a2.9 2.9 0 0 0 5 2l1.2-1.2a2 2 0 0 1 1.4-.6h4.8a2 2 0 0 1 1.4.6l1.2 1.2a2.9 2.9 0 0 0 5-2c0-1.5-.6-5.9-.7-6.7a4 4 0 0 0-4-3.6z',
      'M6.4 8.5h3.8',
      'M8.3 6.6v3.8',
    ],
    ring: [15.8, 8.5, 1.9],
    baseline: 'M8 21h8',
  },
  {
    body: [
      'M17.32 5H6.68a4 4 0 0 0-3.978 3.59c-.006.052-.01.101-.017.152C2.604 9.416 2 14.456 2 16a3 3 0 0 0 3 3c1 0 1.5-.5 2-1l1.414-1.414A2 2 0 0 1 9.828 16h4.344a2 2 0 0 1 1.414.586L17 18c.5.5 1 1 2 1a3 3 0 0 0 3-3c0-1.545-.604-6.584-.685-7.258-.007-.05-.011-.1-.017-.151A4 4 0 0 0 17.32 5z',
    ],
    accent: ['M6 11h4', 'M8 9v4', 'M15 12h.01', 'M18 10h.01'],
  }
);

/** AXION: globe meja, bolanya cincin dan garisnya kaki. Klasik: Globe. */
export const SiteContentIcon = navIcon(
  'site-content',
  { body: ['M17.3 2.9a8.5 8.5 0 0 1-12 12'], ring: [11.2, 8.9, 4.2], baseline: 'M7.5 21.2h8' },
  {
    body: [['circle', { cx: '12', cy: '12', r: '10' }]],
    accent: ['M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20', 'M2 12h20'],
  }
);
