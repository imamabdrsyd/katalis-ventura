import { BARS, CALENDAR, CANDLES, METER, SCALES, navIcon, type AxionShape } from '@/lib/navIcons';

/**
 * Ikon kartu KPI. Dua gaya, dua warna, dan cara memakainya sama dengan ikon menu
 * (navIcons.ts): pasang `.card-icon` di dalam kartu ber-`.group`, dan aksennya
 * menyala saat kartunya disorot.
 */

const PERCENT: AxionShape = {
  body: ['M18 3.4 6 17', 'M16.9 11.7a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5z'],
  ring: [7, 6, 2.6],
  baseline: 'M4 21h16',
};

/** Laba rugi. AXION: sama dengan halaman Laba Rugi. Klasik: ChartColumn. */
export const ProfitKpiIcon = navIcon('kpi-profit', BARS, {
  body: ['M3 3v16a2 2 0 0 0 2 2h16'],
  accent: ['M18 17V9', 'M13 17V5', 'M8 17v-3'],
});

/** Kas, dan angka lain yang berupa uang di tangan. Klasik: Wallet. */
export const WalletKpiIcon = navIcon(
  'kpi-wallet',
  {
    body: ['M17 6.6V5a2 2 0 0 0-2-2H5.3a2.8 2.8 0 0 0-2.8 2.8V14a3 3 0 0 0 3 3h13a3 3 0 0 0 3-3V9.6a3 3 0 0 0-3-3H5'],
    ring: [16, 11.8, 2],
    baseline: 'M4 21h16',
  },
  {
    body: [
      'M19 7V4a1 1 0 0 0-1-1H5a2 2 0 0 0 0 4h15a1 1 0 0 1 1 1v4',
      'M3 5v14a2 2 0 0 0 2 2h15a1 1 0 0 0 1-1v-4',
    ],
    accent: ['M21 12h-3a2 2 0 0 0 0 4h3a1 1 0 0 0 1-1v-2a1 1 0 0 0-1-1z'],
  }
);

/** Pendapatan, piutang, dan angka lain yang masuk. Klasik: TrendingUp. */
export const UpKpiIcon = navIcon(
  'kpi-up',
  {
    body: ['m3 14.4 5.4-5.4 3.6 3.6 8.6-8.6', 'M14.8 3.5H21v6.2'],
    ring: [17.6, 14.6, 2.4],
    baseline: 'M4 21h16',
  },
  {
    // Garisnya berhenti sedikit sebelum ujung panah, supaya tidak menutup sudutnya.
    body: ['m20.6 8.4-7.1 7.1-5-5L2 17'],
    accent: ['M16 7h6v6'],
  }
);

/** Beban, hutang, dan angka lain yang keluar. Klasik: TrendingDown. */
export const DownKpiIcon = navIcon(
  'kpi-down',
  {
    body: ['m3 5.4 5.4 5.4L12 7.2l8.6 8.6', 'M21 10.2v6.2h-6.2'],
    ring: [17.6, 5.2, 2.4],
    baseline: 'M4 21h16',
  },
  {
    body: ['m20.6 15.6-7.1-7.1-5 5L2 7'],
    accent: ['M16 17h6v-6'],
  }
);

/** ROI. AXION: persen. Klasik: Target. */
export const RoiKpiIcon = navIcon('kpi-roi', PERCENT, {
  body: [['circle', { cx: '12', cy: '12', r: '10' }]],
  accent: [['circle', { cx: '12', cy: '12', r: '6' }], ['circle', { cx: '12', cy: '12', r: '2' }]],
});

/** Modal yang ditanam. AXION: koper. Klasik: PiggyBank. */
export const InvestedKpiIcon = navIcon(
  'kpi-invested',
  {
    body: [
      'M5.5 6.6h13a3 3 0 0 1 3 3V14a3 3 0 0 1-3 3h-13a3 3 0 0 1-3-3V9.6a3 3 0 0 1 3-3z',
      'M8.2 6.4V4.5a2 2 0 0 1 2-2h3.6a2 2 0 0 1 2 2v1.9',
    ],
    ring: [12, 11.8, 2],
    baseline: 'M4 21h16',
  },
  {
    body: [
      'M11 17h3v2a1 1 0 0 0 1 1h2a1 1 0 0 0 1-1v-3a3.16 3.16 0 0 0 2-2h1a1 1 0 0 0 1-1v-2a1 1 0 0 0-1-1h-1a5 5 0 0 0-2-4V3a4 4 0 0 0-3.2 1.6l-.3.4H11a6 6 0 0 0-6 6v1a5 5 0 0 0 2 4v3a1 1 0 0 0 1 1h2a1 1 0 0 0 1-1z',
    ],
    accent: ['M16 10h.01', 'M2 8v1a2 2 0 0 0 2 2h1'],
  }
);

/** Nilai pasar. Klasik: ChartCandlestick. */
export const MarketValueKpiIcon = navIcon('kpi-market-value', CANDLES, {
  body: ['M3 3v16a2 2 0 0 0 2 2h16'],
  accent: [
    'M9 5v4',
    ['rect', { width: '4', height: '6', x: '7', y: '9', rx: '1' }],
    'M9 15v2',
    'M17 3v2',
    ['rect', { width: '4', height: '8', x: '15', y: '5', rx: '1' }],
    'M17 13v3',
  ],
});

/** Laba yang sudah jadi uang. Klasik: Coins. */
export const RealizedKpiIcon = navIcon(
  'kpi-realized',
  {
    body: [
      'M3.5 6.9C3.5 5.3 6 4 9 4s5.5 1.3 5.5 2.9S12 9.8 9 9.8 3.5 8.5 3.5 6.9z',
      'M3.5 6.9V14c0 1.7 2.5 3 5.5 3 .8 0 1.6-.1 2.3-.3',
      'M3.5 10.5c0 1.6 2.5 2.9 5.5 2.9',
    ],
    ring: [17.4, 13.5, 2.9],
    baseline: 'M4 21h16',
  },
  {
    body: ['M13.744 17.736a6 6 0 1 1-7.48-7.48', 'm6.134 14.768.866-.5 2 3.464'],
    accent: [['circle', { cx: '16', cy: '8', r: '6' }], 'M15 6h1v4'],
  }
);

/** Sisa waktu anggaran. Klasik: Clock. */
export const TimeLeftKpiIcon = navIcon(
  'kpi-time-left',
  {
    body: ['M12.9 3.3a7.4 7.4 0 1 0 5.7 7.3', 'M11.2 6.9v3.9l-2.5 1.5'],
    ring: [18.4, 4.9, 2.3],
    baseline: 'M6 21.2h10.5',
  },
  {
    body: [['circle', { cx: '12', cy: '12', r: '10' }]],
    accent: ['M12 6v6l4 2'],
  }
);

/** Okupansi. Klasik: Percent. */
export const OccupancyKpiIcon = navIcon('kpi-occupancy', PERCENT, {
  body: ['M19 5 5 19'],
  accent: [['circle', { cx: '6.5', cy: '6.5', r: '2.5' }], ['circle', { cx: '17.5', cy: '17.5', r: '2.5' }]],
});

/** RevPAR. Klasik: Gauge. */
export const RevParKpiIcon = navIcon('kpi-revpar', METER, {
  body: ['M3.34 19a10 10 0 1 1 17.32 0'],
  accent: ['m12 14 4-4'],
});

/** Jumlah booking. Klasik: CalendarCheck. */
export const BookingsKpiIcon = navIcon('kpi-bookings', CALENDAR, {
  body: [['rect', { width: '18', height: '18', x: '3', y: '4', rx: '2' }], 'M8 2v4', 'M16 2v4'],
  accent: ['M3 10h18', 'm9 16 2 2 4-4'],
});

/** Selisih piutang dan hutang. AXION: timbangan. Klasik: Users. */
export const NetPositionKpiIcon = navIcon('kpi-net-position', SCALES, {
  body: ['M16 3.128a4 4 0 0 1 0 7.744', 'M22 21v-2a4 4 0 0 0-3-3.87'],
  accent: ['M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2', ['circle', { cx: '9', cy: '7', r: '4' }]],
});
