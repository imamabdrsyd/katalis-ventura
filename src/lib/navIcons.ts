import { createLucideIcon, type IconNode, type LucideIcon } from 'lucide-react';

/**
 * Ikon menu dan halaman, masing-masing dalam dua gaya yang dipilih user di Pengaturan
 * (ikon kartu KPI: kpiIcons.ts):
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
 * Aksennya jadi indigo saat ikonnya disorot atau terpilih: menu sidebar, judul halaman
 * (`.page-icon`), kartu KPI dan kartu hub (`.card-icon`). Di tempat lain — tab, ⌘K,
 * tombol — ikonnya satu warna mengikuti teks. Aturan menggambar ikon baru:
 * DESIGN_SYSTEM.md §1.13.
 */

/** Isi `d` sebuah path, atau elemen lucide yang bukan path. */
type Stroke = string | [tag: 'rect' | 'circle' | 'ellipse', attrs: Record<string, string>];

/**
 * Gerakan ikon saat halamannya lama dimuat (`SlowLoading`, DESIGN_SYSTEM.md §4.3),
 * dalam unit kanvas 24. Cincinnya melompat `up` lalu mendarat `down` di bawah tempat
 * asalnya. Kalau cincinnya poros, ia diam dan goresan `body` nomor ini yang berayun.
 */
export type IconMotion = { up: number; down: number } | { swing: number[]; deg: number };

export interface AxionShape {
  body: string[];
  ring: [cx: number, cy: number, r: number];
  baseline: string;
  /** Wajib untuk ikon halaman; ikon kartu KPI tidak pernah bergerak. */
  motion?: IconMotion;
}

/** Ikon dua gaya. Bentuk AXION-nya ikut dibawa supaya `SlowLoading` tahu gerakannya. */
export type NavIcon = LucideIcon & { axion: AxionShape };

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

export function navIcon(name: string, axion: AxionShape, classic: ClassicShape): NavIcon {
  const [cx, cy, r] = axion.ring;
  const ring: Stroke = ['circle', { cx: `${cx}`, cy: `${cy}`, r: `${r}` }];
  const swings = (i: number) => !!axion.motion && 'swing' in axion.motion && axion.motion.swing.includes(i);

  const icon = createLucideIcon(`axion-${name}`, [
    ...axion.body.flatMap((d, i) =>
      toNodes([d], `axion-body-${i}`, `nav-icon-axion ${swings(i) ? 'nav-icon-swing' : 'nav-icon-body'}`)
    ),
    ...toNodes([ring], 'axion-ring', 'nav-icon-axion nav-icon-accent nav-icon-ring'),
    ...toNodes([axion.baseline], 'axion-line', 'nav-icon-axion nav-icon-accent nav-icon-line'),
    // Aksen lebih dulu, supaya badannya menutup sambungan garis yang bersentuhan.
    ...toNodes(classic.accent, 'classic-accent', 'nav-icon-classic nav-icon-accent'),
    ...toNodes(classic.body, 'classic-body', 'nav-icon-classic'),
  ]);
  return Object.assign(icon, { axion });
}

// Bentuk AXION yang dipakai lebih dari satu ikon, termasuk kartu KPI.

/** Meteran, porosnya jadi cincin. */
export const METER: AxionShape = {
  body: ['M4.6 17.2a9.2 9.2 0 1 1 14.8 0', 'm14 9.9 2.6-2.7'],
  ring: [12, 12, 2.6],
  baseline: 'M8.5 21h7',
  motion: { swing: [1], deg: 65 },
};

/** Timbangan, cincin jadi poros lengannya. */
export const SCALES: AxionShape = {
  body: [
    'M12 7.2V18',
    'M9.6 5.2 5 6.6 2 14.2a4.4 4.4 0 0 0 6 0L5 6.6',
    'M14.4 5.2 19 6.6l3 7.6a4.4 4.4 0 0 1-6 0l3-7.6',
  ],
  ring: [12, 4.6, 2.4],
  baseline: 'M7.5 21h9',
  motion: { swing: [1, 2], deg: 10 },
};

/** Kalender dengan satu tanggal terpilih. */
export const CALENDAR: AxionShape = {
  body: ['M20.5 17V7A2.5 2.5 0 0 0 18 4.5H6A2.5 2.5 0 0 0 3.5 7v10', 'M8 2.3v4', 'M16 2.3v4', 'M3.5 9.6h17'],
  ring: [12, 14.8, 2],
  baseline: 'M4 21h16',
  motion: { up: 1.2, down: 2.2 },
};

/** Batang yang makin tinggi, cincin di puncak yang tertinggi. */
export const BARS: AxionShape = {
  body: ['M5 13v4', 'M12 9.5V17', 'M19 8.2V17'],
  ring: [19, 5.6, 2.6],
  baseline: 'M4 21h16',
  motion: { up: 2.8, down: 0 },
};

/** Dua lilin harga, badan lilin kedua jadi cincin. */
export const CANDLES: AxionShape = {
  body: [
    'M6.5 2.8v2.4',
    'M5 5.2h3a1 1 0 0 1 1 1v6a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1v-6a1 1 0 0 1 1-1z',
    'M6.5 13.2V17',
    'M16.8 3.6V7',
    'M16.8 12.8V17',
  ],
  ring: [16.8, 9.9, 2.9],
  baseline: 'M4 21h16',
  motion: { up: 3, down: 3 },
};

const CARD = 'M7 2.5h10a3 3 0 0 1 3 3v13a3 3 0 0 1-3 3H7a3 3 0 0 1-3-3v-13a3 3 0 0 1 3-3z';

/** AXION: meteran. Klasik: PieChart. */
export const DashboardIcon = navIcon('dashboard', METER, {
  body: ['M21.21 15.89A10 10 0 1 1 8 2.83'],
  accent: [
    'M21 12c.552 0 1.005-.449.95-.998a10 10 0 0 0-8.953-8.951c-.55-.055-.998.398-.998.95v8a1 1 0 0 0 1 1z',
  ],
});

/** AXION: gedung di atas tanah. Klasik: Building2. */
export const BusinessIcon = navIcon(
  'business',
  {
    body: ['M7 17V5a2 2 0 0 1 2-2h6a2 2 0 0 1 2 2v12', 'M7 10.5H5a2 2 0 0 0-2 2V17', 'M17 8h2a2 2 0 0 1 2 2v7'],
    ring: [12, 9.2, 2.2],
    baseline: 'M4 21h16',
    motion: { up: 1.8, down: 7.6 },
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
    motion: { up: 1.5, down: 1.4 },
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

/** Laporan Keuangan dan Neraca. AXION: timbangan. Klasik: Scale. */
export const ReportsIcon = navIcon('reports', SCALES, {
  body: ['M12 3v18', 'M3 7h1a17 17 0 0 0 8-2 17 17 0 0 0 8 2h1', 'M7 21h10'],
  accent: ['m19 8 3 8a5 5 0 0 1-6 0zV7', 'm5 8 3 8a5 5 0 0 1-6 0zV7'],
});

/** AXION: garis tren yang berujung di satu titik. Klasik: ChartNoAxesCombined. */
export const AnalyticsIcon = navIcon(
  'analytics',
  {
    body: ['m3 15.5 4.6-4.8a.8.8 0 0 1 1.1 0l3 2.8a.8.8 0 0 0 1.1 0l3.6-4.2'],
    ring: [18.4, 6, 2.8],
    baseline: 'M4 21h16',
    motion: { up: 3, down: 0 },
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
    motion: { up: 1.4, down: 1.4 },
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

/** AXION: kalender. Klasik: CalendarDays. */
export const CalendarIcon = navIcon('calendar', CALENDAR, {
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
});

/** AXION: dua orang, kepala yang di depan jadi cincin. Klasik: Users. */
export const MembersIcon = navIcon(
  'members',
  {
    body: ['M3.2 17.3a5.6 4.3 0 0 1 11.2 0', 'M15.5 4.1a2.9 2.9 0 0 1 0 5.4', 'M17.7 13.3a5.6 4.3 0 0 1 3.1 4'],
    ring: [8.8, 6.8, 2.9],
    baseline: 'M4 21h16',
    motion: { up: 3, down: 1.3 },
  },
  {
    body: ['M16 3.128a4 4 0 0 1 0 7.744', 'M22 21v-2a4 4 0 0 0-3-3.87'],
    accent: ['M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2', ['circle', { cx: '9', cy: '7', r: '4' }]],
  }
);

/** AXION: kartu kontak. Klasik: Contact. */
export const ContactsIcon = navIcon(
  'contacts',
  { body: [CARD], ring: [12, 9.3, 2.9], baseline: 'M8.3 16.6h7.4', motion: { up: 2, down: 2.4 } },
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
    motion: { up: 1.1, down: 1.9 },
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
    motion: { up: 3, down: 0 },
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
    motion: { up: 3.2, down: 1.5 },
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
    motion: { up: 1.5, down: 1.6 },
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
  { body: ['M17.3 2.9a8.5 8.5 0 0 1-12 12'], ring: [11.2, 8.9, 4.2], baseline: 'M7.5 21.2h8', motion: { up: 4, down: 2 } },
  {
    body: [['circle', { cx: '12', cy: '12', r: '10' }]],
    accent: ['M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20', 'M2 12h20'],
  }
);

/** AXION: kartu, cincin jadi lambang di sudutnya. Klasik: CreditCard. */
export const TransactionsIcon = navIcon(
  'transactions',
  {
    body: ['M5.5 3h13a3 3 0 0 1 3 3v8.5a3 3 0 0 1-3 3h-13a3 3 0 0 1-3-3V6a3 3 0 0 1 3-3z', 'M2.5 7.4h19'],
    ring: [16.4, 12.4, 1.9],
    baseline: 'M4 21h16',
    motion: { up: 1.2, down: 1.3 },
  },
  {
    body: [['rect', { width: '20', height: '14', x: '2', y: '5', rx: '2' }]],
    accent: ['M2 10h20'],
  }
);

/** AXION: dua lembar bertumpuk, yang depan berisi foto. Klasik: Paperclip. */
export const AttachmentsIcon = navIcon(
  'attachments',
  {
    body: [
      'M5.5 7h9a3 3 0 0 1 3 3v8.5a3 3 0 0 1-3 3h-9a3 3 0 0 1-3-3V10a3 3 0 0 1 3-3z',
      'M7.5 2.5h11a3 3 0 0 1 3 3V16',
    ],
    ring: [10, 12.3, 2],
    baseline: 'M6.8 17.6h6.4',
    motion: { up: 1.4, down: 1.3 },
  },
  {
    body: ['M18.829 8.829a4 4 0 1 0-5.657-5.657l-8.379 8.551a6 6 0 1 0 8.485 8.485l8.379-8.551'],
    accent: ['m16 6-8.414 8.586a2 2 0 0 0 2.829 2.829l8.414-8.586'],
  }
);

const OPEN_BOOK: ClassicShape = {
  body: [
    'M3 18a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h5a4 4 0 0 1 4 4 4 4 0 0 1 4-4h5a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1h-6a3 3 0 0 0-3 3 3 3 0 0 0-3-3z',
  ],
  accent: ['M12 7v14'],
};

/** AXION: mata pena. Klasik: BookOpen. */
export const JournalIcon = navIcon(
  'journal',
  {
    body: [
      'M12 17.4 6.1 10.2a2 2 0 0 1-.3-2L8 3.4a1.5 1.5 0 0 1 1.4-.9h5.2a1.5 1.5 0 0 1 1.4.9l2.2 4.8a2 2 0 0 1-.3 2z',
      'M12 12.4v4',
    ],
    ring: [12, 8.7, 1.9],
    baseline: 'M4 21h16',
    motion: { up: 2.6, down: 0 },
  },
  OPEN_BOOK
);

/** AXION: pohon akun, cincin jadi induknya. Klasik: BookOpen. */
export const AccountsIcon = navIcon(
  'accounts',
  {
    body: ['M5.7 8.2V14a2.5 2.5 0 0 0 2.5 2.5h1.3', 'M5.7 10.8h3.8', 'M12.2 5.2H21', 'M13.6 10.8H21', 'M13.6 16.5H21'],
    ring: [5.7, 5.2, 2.6],
    baseline: 'M4 21h16',
    motion: { up: 3, down: 0 },
  },
  OPEN_BOOK
);

/** AXION: buku terbuka, cincin di lipatannya. Klasik: BookOpenCheck. */
export const LedgerIcon = navIcon(
  'ledger',
  {
    body: [
      'M6.4 5.6C5.4 5.4 4.2 5.3 3 5.3v10.4c3.8 0 6.6.5 9 1.8 2.4-1.3 5.2-1.8 9-1.8V5.3c-1.2 0-2.4.1-3.4.3',
      'M12 12v5.5',
    ],
    ring: [12, 5.9, 2.5],
    baseline: 'M4 21h16',
    motion: { up: 3, down: 1.7 },
  },
  {
    body: [
      'M12 21V7',
      'M22 6V4a1 1 0 0 0-1-1h-5a4 4 0 0 0-4 4 4 4 0 0 0-4-4H3a1 1 0 0 0-1 1v13a1 1 0 0 0 1 1h6a3 3 0 0 1 3 3 3 3 0 0 1 3-3h6a1 1 0 0 0 1-1v-1.3',
    ],
    accent: ['m16 12 2 2 4-4'],
  }
);

/** AXION: akun T, debit dan kredit sama banyak. Klasik: ClipboardCheck. */
export const TrialBalanceIcon = navIcon(
  'trial-balance',
  {
    body: ['M3 5.6h6.6', 'M14.4 5.6H21', 'M12 8V17', 'M4 10.9h4', 'M16 10.9h4', 'M4 16h4', 'M16 16h4'],
    ring: [12, 5.6, 2.4],
    baseline: 'M4 21h16',
    motion: { up: 3.2, down: 0 },
  },
  {
    body: [
      ['rect', { width: '8', height: '4', x: '8', y: '2', rx: '1' }],
      'M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2',
    ],
    accent: ['m9 14 2 2 4-4'],
  }
);

/** AXION: tangan menerima koin. Klasik: HandCoins. */
export const ArApIcon = navIcon(
  'ar-ap',
  {
    body: [
      'M3 11.6v5.8',
      'M3 12.8h3.8a4 4 0 0 1 2.3.7l1.4 1h3.2a1.5 1.5 0 0 1 0 3h-3.2',
      'm15 15.6 3.9-2.1a1.55 1.55 0 0 1 1.5 2.7l-2 1.2',
    ],
    ring: [14, 6.8, 2.9],
    baseline: 'M4 21h16',
    motion: { up: 2.4, down: 2.9 },
  },
  {
    body: [
      'M11 15h2a2 2 0 1 0 0-4h-3c-.6 0-1.1.2-1.4.6L3 17',
      'm7 21 1.6-1.4c.3-.4.8-.6 1.4-.6h4c1.1 0 2.1-.4 2.8-1.2l4.6-4.4a2 2 0 0 0-2.75-2.91l-4.2 3.9',
      'm2 16 6 6',
    ],
    accent: [['circle', { cx: '16', cy: '9', r: '2.9' }], ['circle', { cx: '6', cy: '5', r: '3' }]],
  }
);

/** AXION: struk bertepi sobekan. Klasik: FileText. */
export const InvoiceIcon = navIcon(
  'invoice',
  {
    body: ['M5 21V5a2.5 2.5 0 0 1 2.5-2.5h9A2.5 2.5 0 0 1 19 5v16l-2.33-1.7L14.33 21 12 19.3 9.67 21l-2.34-1.7z'],
    ring: [12, 8.2, 2.2],
    baseline: 'M9 14.4h6',
    motion: { up: 1.6, down: 2 },
  },
  {
    body: [
      'M6 22a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h8a2.4 2.4 0 0 1 1.704.706l3.588 3.588A2.4 2.4 0 0 1 20 8v12a2 2 0 0 1-2 2z',
      'M14 2v5a1 1 0 0 0 1 1h5',
    ],
    accent: ['M10 9H8', 'M16 13H8', 'M16 17H8'],
  }
);

/** AXION: gedung bank berpilar. Klasik: Landmark. */
export const BankIcon = navIcon(
  'bank',
  {
    body: ['M11 2.9a2.2 2.2 0 0 1 2 0l7.3 3.7c1 .5.6 2-.5 2H4.2c-1.1 0-1.5-1.5-.5-2z', 'M5.5 12.2V17', 'M18.5 12.2V17'],
    ring: [12, 14, 2.3],
    baseline: 'M4 21h16',
    motion: { up: 1.2, down: 2.7 },
  },
  {
    body: [
      'M11.12 2.198a2 2 0 0 1 1.76.006l7.866 3.847c.476.233.31.949-.22.949H3.474c-.53 0-.695-.716-.22-.949z',
      'M3 22h18',
    ],
    accent: ['M6 18v-7', 'M10 18v-7', 'M14 18v-7', 'M18 18v-7'],
  }
);

/** AXION: batang yang makin tinggi. Klasik: DollarSign. */
export const ProfitLossIcon = navIcon('profit-loss', BARS, {
  body: ['M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6'],
  accent: ['M12 2v20'],
});

/** AXION: uang di antara panah masuk dan keluar. Klasik: ArrowLeftRight. */
export const CashFlowIcon = navIcon(
  'cash-flow',
  {
    body: ['M5 3.5v12.7', 'm2.4 13.6 2.6 2.6 2.6-2.6', 'M19 16.2V3.5', 'm16.4 6.1 2.6-2.6 2.6 2.6'],
    ring: [12, 9.85, 2.6],
    baseline: 'M4 21h16',
    motion: { up: 3, down: 3 },
  },
  {
    body: ['M8 3 4 7l4 4', 'M4 7h16'],
    accent: ['m16 21 4-4-4-4', 'M20 17H4'],
  }
);

/** AXION: tunas yang tumbuh. Klasik: GitBranch. */
export const EquityIcon = navIcon(
  'equity',
  {
    body: ['M12 17v-4.2', 'M12 13.4c-4.7 0-7.6-2.4-7.8-6.9 4.7 0 7.6 2.4 7.8 6.9z', 'M12 13c0-2.2.9-4 2.8-5'],
    ring: [17.2, 6.2, 2.6],
    baseline: 'M6 21h12',
    motion: { up: 2.8, down: 0 },
  },
  {
    body: ['M15 6a9 9 0 0 0-9 9V3'],
    accent: [['circle', { cx: '18', cy: '6', r: '3' }], ['circle', { cx: '6', cy: '18', r: '3' }]],
  }
);

/** AXION: labu percobaan. Klasik: FlaskConical. */
export const ScenarioIcon = navIcon(
  'scenario',
  {
    body: ['M8.6 2.5h6.8', 'M9.8 2.5v5L3.4 18.2a2.2 2.2 0 0 0 1.9 3.3h13.4a2.2 2.2 0 0 0 1.9-3.3L14.2 7.5v-5'],
    ring: [12, 13, 2],
    baseline: 'M8.4 17.8h7.2',
    motion: { up: 1.6, down: 0.8 },
  },
  {
    body: [
      'M14 2v6a2 2 0 0 0 .245.96l5.51 10.08A2 2 0 0 1 18 22H6a2 2 0 0 1-1.755-2.96l5.51-10.08A2 2 0 0 0 10 8V2',
      'M8.5 2h7',
    ],
    accent: ['M6.453 15h11.094'],
  }
);

/** AXION: bendera sasaran. Klasik: Target. */
export const BudgetIcon = navIcon(
  'budget',
  {
    body: ['M5.5 17V3.3h11.2l-2.1 2.8 2.1 2.8H5.5'],
    ring: [17, 14.3, 2.4],
    baseline: 'M3.5 21h17',
    motion: { up: 1.1, down: 2.3 },
  },
  {
    body: [['circle', { cx: '12', cy: '12', r: '10' }]],
    accent: [['circle', { cx: '12', cy: '12', r: '6' }], ['circle', { cx: '12', cy: '12', r: '2' }]],
  }
);

/** AXION: lilin harga. Klasik: ChartLine. */
export const MarketIcon = navIcon('market', CANDLES, {
  body: ['M3 3v16a2 2 0 0 0 2 2h16'],
  accent: ['m19 9-5 5-4-4-3 3'],
});

/** AXION: keranjang dengan satu barang. Klasik: ShoppingCart. */
export const CashierIcon = navIcon(
  'cashier',
  {
    body: ['M2.5 4.4h1.4a1.6 1.6 0 0 1 1.6 1.3l1.7 9.7A2 2 0 0 0 9.2 17h8a2 2 0 0 0 1.9-1.5l1.6-5.7H6.3'],
    ring: [13.6, 4.5, 2.3],
    baseline: 'M7 21h11',
    motion: { up: 3, down: 1.1 },
  },
  {
    body: ['M2.05 2.05h2l2.66 12.42a2 2 0 0 0 2 1.58h9.78a2 2 0 0 0 1.95-1.57l1.65-7.43H5.12'],
    accent: [['circle', { cx: '8', cy: '21', r: '1' }], ['circle', { cx: '19', cy: '21', r: '1' }]],
  }
);

/** Omni-Channel: halaman publik bisnis, jadi globenya sama dengan Konten Situs. */
export const OmniChannelIcon = SiteContentIcon;

/** AXION: colokan. Klasik: Blocks, balok yang terpisah jadi aksen. */
export const IntegrationsIcon = navIcon(
  'integrations',
  {
    body: ['M8.5 2.5v4', 'M15.5 2.5v4', 'M5 6.8h14v3.4a7 7 0 0 1-14 0z'],
    ring: [12, 11.7, 1.9],
    baseline: 'M8 21h8',
    motion: { up: 1.1, down: 1.7 },
  },
  {
    body: ['M10 22V7a1 1 0 0 0-1-1H4a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-5a1 1 0 0 0-1-1H2'],
    accent: [['rect', { x: '14', y: '2', width: '8', height: '8', rx: '1' }]],
  }
);

/** AXION: tabung data. Klasik: DatabaseBackup, panah pemulihannya jadi aksen. */
export const DataIcon = navIcon(
  'data',
  {
    body: [
      'M4 5.2c0-1.5 3.6-2.7 8-2.7s8 1.2 8 2.7-3.6 2.7-8 2.7-8-1.2-8-2.7z',
      'M4 5.2v13.6c0 1.5 3.6 2.7 8 2.7s8-1.2 8-2.7V5.2',
    ],
    ring: [12, 12.9, 1.9],
    baseline: 'M9 17.7h6',
    motion: { up: 1.2, down: 0.9 },
  },
  {
    body: [
      ['ellipse', { cx: '12', cy: '5', rx: '9', ry: '3' }],
      'M3 12a9 3 0 0 0 5 2.69',
      'M21 9.3V5',
      'M3 5v14a9 3 0 0 0 6.47 2.88',
    ],
    accent: ['M12 12v4h4', 'M13 20a5 5 0 0 0 9-3 4.5 4.5 0 0 0-4.5-4.5c-1.33 0-2.54.54-3.41 1.41L12 16'],
  }
);
