import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { computeRangePricing, computeSinglePricing } from '@/components/omnichannel/pricing';
import type { PublicBusiness } from '@/components/omnichannel/types';
import { buildOverrideMap, buildUnitBaseRates, resolveNightPriceV2 } from '@/lib/rates';
import {
  AIRBNB_NET_RATIO,
  DIRECT_MARKUP,
  buildCalendarPricing,
  toDirectPrice,
  type UnitRateSource,
} from '@/lib/storefrontPricing';

const state = vi.hoisted(() => ({
  tables: {} as Record<string, Record<string, unknown>[]>,
  requests: [] as URL[],
  dbDown: false,
  cache: new Map<string, { value: unknown; at: number }>(),
}));

vi.mock('@/lib/supabase-server', async () => {
  const { createFakeSupabase } = await import('./fakePostgrest');
  return {
    createAdminClient: () => {
      if (state.dbDown) throw new Error('DB tidak terjangkau');
      const fake = createFakeSupabase(state.tables);
      state.requests = fake.requests;
      return fake.client;
    },
  };
});

// Perilaku `unstable_cache` yang asli: entri yang lewat `revalidate` TETAP dikembalikan,
// baru diperbarui di belakang.
vi.mock('next/cache', () => ({
  unstable_cache:
    (load: () => Promise<unknown>, key: string[], { revalidate }: { revalidate: number }) =>
    async () => {
      const refresh = async () => {
        const value = await load();
        state.cache.set(key.join('|'), { value, at: Date.now() });
        return value;
      };
      const hit = state.cache.get(key.join('|'));
      if (!hit) return refresh();
      if (Date.now() - hit.at >= revalidate * 1000) void refresh();
      return hit.value;
    },
}));

import { withStorefrontPricing } from '@/lib/api/server/storefrontPricing';

// Tarif Hillside Studio per 1 Jan 2027 (NET). 1 Jan sengaja tanpa override.
const nets: Record<string, number> = {
  '2027-01-02': 620_963,
  '2027-01-03': 563_006,
  '2027-01-04': 563_006,
  '2027-01-05': 662_360,
  '2027-01-06': 397_416,
  '2027-01-07': 397_416,
  '2027-01-08': 480_211,
  '2027-01-09': 480_211,
  '2027-01-10': 397_416,
  '2027-01-11': 397_416,
  '2027-01-12': 397_416,
};
const overrides = Object.entries(nets).map(([date, price]) => ({ date, price }));
// Urutannya disengaja: item bulanan dan add-on lebih dulu dari item per malam.
const items: UnitRateSource['items'] = [
  { default_price: 5_500_000, unit: 'Month', is_active: true, service_role: 'main', rate_kind: 'monthly' },
  { default_price: 50_000, unit: 'Kali', is_active: true, service_role: 'addon', rate_kind: null },
  { default_price: 560_000, unit: 'Malam', is_active: true, service_role: 'main', rate_kind: 'weekend' },
  { default_price: 400_000, unit: 'Malam', is_active: true, service_role: 'main', rate_kind: 'weekday' },
];

const addDay = (iso: string) => new Date(Date.parse(iso) + 86_400_000).toISOString().slice(0, 10);

/** Bisnis dengan harga manual 350rb seperti di DB, sebelum harga kalender dipasang. */
const hillside = {
  id: 'hillside',
  show_pricing: true,
  default_price: 350_000,
  price_unit: 'Malam',
  pricing_rules: [{ id: 'manual', date_from: '2027-01-05', date_to: '2027-01-05', price: 450_000, label: 'High Season' }],
} as unknown as PublicBusiness;

describe('harga kalender di widget storefront', () => {
  const business = { ...hillside, ...buildCalendarPricing({ items, overrides }, '2027-01-01', '2028-01-01') };
  const night = (date: string) => computeRangePricing(business, date, addDay(date)).total;

  it.each([
    ['2027-01-05', 729_000],
    ['2027-01-02', 683_000],
    ['2027-01-08', 528_000],
    ['2027-01-12', 437_000],
  ])('malam %s dipajang Rp %i', (date, price) => {
    expect(night(date)).toBe(price);
  });

  it('total = jumlah harga malam yang tampil, malam check-out tidak dihitung', () => {
    const quote = computeRangePricing(business, '2027-01-04', '2027-01-09');
    expect(quote.lines.map((line) => [line.units, line.unit_price])).toEqual([
      [1, 619_000],
      [1, 729_000],
      [2, 437_000],
      [1, 528_000],
    ]);
    expect(quote.total).toBe(619_000 + 729_000 + 2 * 437_000 + 528_000);
  });

  it('tanggal tanpa override memakai harga dasar weekday/weekend + markup', () => {
    expect(night('2027-01-01')).toBe(440_000); // Jumat
    expect(night('2027-02-06')).toBe(616_000); // Sabtu
    expect(night('2028-03-01')).toBe(440_000); // di luar rentang yang dimuat
  });

  it('mode satu tanggal memakai harga yang sama', () => {
    expect(computeSinglePricing(business, '2027-01-05').total).toBe(729_000);
  });

  it('sewa bulanan (>27 malam) tidak ikut diberi markup', () => {
    expect(computeRangePricing(business, '2027-01-02', '2027-02-01').total).toBe(5_500_000);
  });

  it('satuan diambil dari item per malam, bukan dari item bulanan atau add-on', () => {
    expect(business.price_unit).toBe('Malam');
  });

  it('harga NET tidak ikut terkirim ke browser', () => {
    const payload = JSON.stringify(business);
    for (const net of Object.values(nets)) expect(payload).not.toContain(String(net));
  });

  it('kalender admin tetap NET', () => {
    const admin = resolveNightPriceV2('2027-01-05', buildUnitBaseRates(items), buildOverrideMap(overrides));
    expect(admin.price).toBe(662_360);
  });
});

describe('markup booking langsung', () => {
  it('di atas NET tapi tetap lebih murah dari Airbnb', () => {
    expect(DIRECT_MARKUP).toBeGreaterThan(1);
    expect(DIRECT_MARKUP).toBeLessThan(1 / AIRBNB_NET_RATIO);
  });

  it('membulatkan ke Rp 1.000 terdekat, yang pas di tengah naik', () => {
    expect(toDirectPrice(414_999)).toBe(456_000);
    expect(toDirectPrice(415_000)).toBe(457_000);
    expect(toDirectPrice(430_000, 1.15)).toBe(495_000); // biner: 494.499,99…
  });
});

describe('withStorefrontPricing', () => {
  const unit = (fields: Record<string, unknown> = {}) => ({
    id: 'unit-1',
    business_id: 'hillside',
    is_active: true,
    deleted_at: null,
    sort_order: 0,
    items: items.map((item) => ({ ...item, business_id: 'hillside', deleted_at: null })),
    overrides: overrides.map((row) => ({ ...row, business_id: 'hillside' })),
    ...fields,
  });

  beforeEach(() => {
    vi.useFakeTimers({ toFake: ['Date'] });
    vi.setSystemTime('2027-01-01T06:00:00Z');
    vi.spyOn(console, 'error').mockImplementation(() => {});
    state.cache.clear();
    state.requests = [];
    state.dbDown = false;
    state.tables = { business_units: [unit()] };
  });
  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  const priceOn5Jan = async () =>
    computeRangePricing(await withStorefrontPricing(hillside), '2027-01-05', '2027-01-06').total;

  it('kalender menggantikan harga dan aturan manual di pengaturan halaman publik', async () => {
    const business = await withStorefrontPricing(hillside);
    expect(computeRangePricing(business, '2027-01-05', '2027-01-06').total).toBe(729_000);
    expect(business.default_price).toBe(440_000);
  });

  it('harga yang baru diubah langsung terlihat pengunjung pertama, bukan yang kedua', async () => {
    expect(await priceOn5Jan()).toBe(729_000);

    // Diubah langsung di DB, tanpa lewat aplikasi; halaman baru dibuka lagi 10 jam kemudian.
    state.tables.business_units = [unit({ overrides: [{ business_id: 'hillside', date: '2027-01-05', price: 800_000 }] })];
    vi.setSystemTime('2027-01-01T16:00:00Z');
    expect(await priceOn5Jan()).toBe(880_000);
  });

  it('kunjungan di menit yang sama tidak menambah query', async () => {
    await priceOn5Jan();
    state.requests = [];
    await priceOn5Jan();
    expect(state.requests).toHaveLength(0);
  });

  it('bisnis tanpa unit memakai harga manual, tanpa markup', async () => {
    state.tables = { business_units: [] };
    const business = await withStorefrontPricing(hillside);
    expect(business.default_price).toBe(350_000);
    expect(computeRangePricing(business, '2027-01-05', '2027-01-06').total).toBe(450_000);
  });

  it('kalender gagal dibaca → harga disembunyikan, bukan jatuh ke 350rb', async () => {
    state.dbDown = true;
    const business = await withStorefrontPricing(hillside);
    expect(computeRangePricing(business, '2027-01-05', '2027-01-06').has_price).toBe(false);
  });

  it('harga dimatikan pemilik → kalender tidak dibaca', async () => {
    const business = await withStorefrontPricing({ ...hillside, show_pricing: false });
    expect(business.show_pricing).toBe(false);
    expect(state.requests).toHaveLength(0);
  });

  it('hanya memakai unit aktif pertama dan item/override milik bisnis itu', async () => {
    const other = { default_price: 1_000, unit: 'X', is_active: true, service_role: 'main', rate_kind: 'weekday', deleted_at: null };
    state.tables.business_units = [
      unit({ id: 'nonaktif', is_active: false, sort_order: -2, overrides: [] }),
      unit({ id: 'dihapus', deleted_at: '2026-12-01', sort_order: -1, overrides: [] }),
      unit({
        items: [
          { ...other, business_id: 'bisnis-lain' },
          { ...other, business_id: 'hillside', is_active: false },
          { ...other, business_id: 'hillside', deleted_at: '2026-12-01' },
          ...unit().items,
        ],
        overrides: [...unit().overrides, { business_id: 'bisnis-lain', date: '2027-01-05', price: 1_000 }],
      }),
      unit({ id: 'kedua', sort_order: 1, overrides: [] }),
    ];
    const business = await withStorefrontPricing(hillside);
    expect(computeRangePricing(business, '2027-01-05', '2027-01-06').total).toBe(729_000);
    expect(business.default_price).toBe(440_000);
  });
});
