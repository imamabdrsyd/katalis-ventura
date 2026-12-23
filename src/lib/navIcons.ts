import { createLucideIcon, type IconNode } from 'lucide-react';

/**
 * Ikon menu AXION: "cincin di atas garis", diambil dari huruf O di logo.
 *
 * Tiap ikon = garis netral (bentuk bendanya) + TEPAT satu cincin + satu garis
 * di bawahnya. Dibuat lewat createLucideIcon, jadi pemakaiannya sama persis
 * dengan ikon lucide lain (tebal garis 2, ujung bulat, warna ikut `text-*`).
 *
 * Cincin & garisnya indigo hanya di dalam `.nav-icon` (menu sidebar). Di tempat
 * lain — judul halaman, tab, ⌘K — ikonnya satu warna mengikuti teks. Aturan
 * menggambar ikon baru: DESIGN_SYSTEM.md §1.13.
 */
function navIcon(
  name: string,
  shape: string[],
  [cx, cy, r]: [cx: number, cy: number, r: number],
  baseline: string
) {
  const node: IconNode = [
    ...shape.map((d, i): IconNode[number] => ['path', { d, key: `shape-${i}` }]),
    ['circle', { cx: `${cx}`, cy: `${cy}`, r: `${r}`, className: 'nav-icon-accent', key: 'ring' }],
    ['path', { d: baseline, className: 'nav-icon-accent', key: 'baseline' }],
  ];
  return createLucideIcon(`axion-${name}`, node);
}

const CARD = 'M7 2.5h10a3 3 0 0 1 3 3v13a3 3 0 0 1-3 3H7a3 3 0 0 1-3-3v-13a3 3 0 0 1 3-3z';

/** Meteran: porosnya jadi cincin. */
export const DashboardIcon = navIcon(
  'dashboard',
  ['M4.6 17.2a9.2 9.2 0 1 1 14.8 0', 'm14 9.9 2.6-2.7'],
  [12, 12, 2.6],
  'M8.5 21h7'
);

/** Gedung di atas tanah. */
export const BusinessIcon = navIcon(
  'business',
  ['M7 17V5a2 2 0 0 1 2-2h6a2 2 0 0 1 2 2v12', 'M7 10.5H5a2 2 0 0 0-2 2V17', 'M17 8h2a2 2 0 0 1 2 2v7'],
  [12, 9.2, 2.2],
  'M4 21h16'
);

/** Kalkulator: cincin & garis menempati tombolnya. */
export const AccountingIcon = navIcon(
  'accounting',
  [CARD, 'M8 6.6h8', 'M8.2 12h.01', 'M8.2 17.4h.01'],
  [14.3, 12, 2],
  'M12.3 17.4h4'
);

/** Timbangan: cincin jadi poros lengannya. */
export const ReportsIcon = navIcon(
  'reports',
  [
    'M12 7.2V18',
    'M9.6 5.2 5 6.6 2 14.2a4.4 4.4 0 0 0 6 0L5 6.6',
    'M14.4 5.2 19 6.6l3 7.6a4.4 4.4 0 0 1-6 0l3-7.6',
  ],
  [12, 4.6, 2.4],
  'M7.5 21h9'
);

/** Garis tren yang berujung di satu titik. */
export const AnalyticsIcon = navIcon(
  'analytics',
  ['m3 15.5 4.6-4.8a.8.8 0 0 1 1.1 0l3 2.8a.8.8 0 0 0 1.1 0l3.6-4.2'],
  [18.4, 6, 2.8],
  'M4 21h16'
);

/** Orang di dalam balon percakapan. */
export const LeadsIcon = navIcon(
  'leads',
  ['M18.5 2.5h-13a3 3 0 0 0-3 3v14.9a.8.8 0 0 0 1.3.6L7.4 18h11.1a3 3 0 0 0 3-3V5.5a3 3 0 0 0-3-3z'],
  [12, 8, 2.2],
  'M8.5 13.6h7'
);

/** Kalender dengan satu tanggal terpilih. */
export const CalendarIcon = navIcon(
  'calendar',
  ['M20.5 17V7A2.5 2.5 0 0 0 18 4.5H6A2.5 2.5 0 0 0 3.5 7v10', 'M8 2.3v4', 'M16 2.3v4', 'M3.5 9.6h17'],
  [12, 14.8, 2],
  'M4 21h16'
);

/** Dua orang; kepala yang di depan jadi cincin. */
export const MembersIcon = navIcon(
  'members',
  ['M3.2 17.3a5.6 4.3 0 0 1 11.2 0', 'M15.5 4.1a2.9 2.9 0 0 1 0 5.4', 'M17.7 13.3a5.6 4.3 0 0 1 3.1 4'],
  [8.8, 6.8, 2.9],
  'M4 21h16'
);

/** Kartu kontak. */
export const ContactsIcon = navIcon('contacts', [CARD], [12, 9.3, 2.9], 'M8.3 16.6h7.4');

/** Toko dengan tenda. */
export const StoreIcon = navIcon(
  'store',
  [
    'M3.2 7.4 4.9 3.9a2 2 0 0 1 1.8-1.1h10.6a2 2 0 0 1 1.8 1.1l1.7 3.5a2.93 2.5 0 0 1-5.87 0 2.93 2.5 0 0 1-5.86 0 2.93 2.5 0 0 1-5.87 0z',
    'M5 12.4V17',
    'M19 12.4V17',
  ],
  [12, 15, 2.1],
  'M4 21h16'
);

/** Kotak barang: cincin di sudut temu tiga rusuknya. */
export const CatalogIcon = navIcon(
  'catalog',
  [
    'M11 2.7a2 2 0 0 1 2 0l5.5 3.15a2 2 0 0 1 1 1.75v5.3a2 2 0 0 1-1 1.75L13 17.8a2 2 0 0 1-2 0l-5.5-3.15a2 2 0 0 1-1-1.75V7.6a2 2 0 0 1 1-1.75z',
    'm5 6.7 4.3 2.3',
    'm19 6.7-4.3 2.3',
    'M12 13.8v4',
  ],
  [12, 10.4, 2.2],
  'M8 21.5h8'
);

/** Terompet pesta: cincin jadi konfetinya. */
export const EventsIcon = navIcon(
  'events',
  ['M3.7 17.3 8.3 6.7l7 7z', 'M12.3 6.6c.5-1.4.2-2.7-.9-3.9', 'M16.2 11.6c1.6-.7 3.1-.6 4.6.3'],
  [17.6, 5.6, 2.2],
  'M4 21h16'
);

/** Gamepad: cincin jadi tombol kanannya. */
export const AssetConsoleIcon = navIcon(
  'asset-console',
  [
    'M17.3 3.2H6.7a4 4 0 0 0-4 3.6C2.6 7.6 2 12 2 13.5a2.9 2.9 0 0 0 5 2l1.2-1.2a2 2 0 0 1 1.4-.6h4.8a2 2 0 0 1 1.4.6l1.2 1.2a2.9 2.9 0 0 0 5-2c0-1.5-.6-5.9-.7-6.7a4 4 0 0 0-4-3.6z',
    'M6.4 8.5h3.8',
    'M8.3 6.6v3.8',
  ],
  [15.8, 8.5, 1.9],
  'M8 21h8'
);

/** Globe meja: bolanya cincin, garisnya kaki. */
export const SiteContentIcon = navIcon(
  'site-content',
  ['M17.3 2.9a8.5 8.5 0 0 1-12 12'],
  [11.2, 8.9, 4.2],
  'M7.5 21.2h8'
);
