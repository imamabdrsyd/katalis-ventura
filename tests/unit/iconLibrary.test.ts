import { describe, it, expect } from 'vitest';
import { translations } from '@/lib/i18n';
import { buildIconLibrary } from '@/lib/iconLibrary';
import * as kpiIcons from '@/lib/kpiIcons';
import * as navIcons from '@/lib/navIcons';

/** Semua ekspor `…Icon` dari kedua berkas ikon (selebihnya `navIcon()` dan bentuk bersama). */
const exportedIcons = Object.entries({ ...navIcons, ...kpiIcons }).filter(([name]) => name.endsWith('Icon') && name !== 'navIcon');

type LibraryBusiness = Parameters<typeof buildIconLibrary>[1]['business'];

const BUSINESSES = {
  investasi: { business_type: 'dagang', business_sector: 'finance' },
  villa: { business_type: 'jasa', business_sector: 'accommodation' },
  agency: { business_type: 'jasa', business_sector: 'creative_agency' },
  salon: { business_type: 'jasa', business_sector: 'personal_care' },
  kedai: { business_type: 'produk', business_sector: 'food_and_beverage' },
} satisfies Record<string, LibraryBusiness>;

const missingIcons = (isSuperadmin: boolean, business: LibraryBusiness) => {
  const shown = new Set<unknown>(
    buildIconLibrary(translations.id, { isSuperadmin, business }).flatMap(({ icons }) => icons.map(({ icon }) => icon))
  );
  return exportedIcons.filter(([, icon]) => !shown.has(icon)).map(([name]) => name).sort();
};

const labels = (isSuperadmin: boolean, business: LibraryBusiness) =>
  buildIconLibrary(translations.id, { isSuperadmin, business }).flatMap(({ icons }) => icons.map(({ label }) => label));

describe('Pustaka Ikon', () => {
  it('superadmin melihat setiap ikon dua gaya, bisnis mana pun yang dipilih', () => {
    expect(exportedIcons.length).toBeGreaterThan(40);
    const withoutBusiness = buildIconLibrary(translations.id, { isSuperadmin: true, business: null });
    expect(missingIcons(true, null)).toEqual([]);
    for (const business of Object.values(BUSINESSES)) {
      expect(buildIconLibrary(translations.id, { isSuperadmin: true, business })).toEqual(withoutBusiness);
    }
  });

  // Yang tidak terlihat oleh pengguna biasa: persis ikon yang tidak dipakai di bisnisnya.
  it.each<[keyof typeof BUSINESSES, string[]]>([
    ['investasi', ['BookingsKpiIcon', 'CalendarIcon', 'CashierIcon', 'EventsIcon', 'OccupancyKpiIcon', 'RevParKpiIcon', 'StoreIcon']],
    ['villa', ['AssetConsoleIcon', 'CashierIcon', 'EventsIcon', 'InvestedKpiIcon', 'MarketValueKpiIcon', 'RealizedKpiIcon', 'StoreIcon']],
    ['agency', ['AssetConsoleIcon', 'BookingsKpiIcon', 'CalendarIcon', 'CashierIcon', 'InvestedKpiIcon', 'MarketValueKpiIcon', 'OccupancyKpiIcon', 'RealizedKpiIcon', 'RevParKpiIcon', 'StoreIcon']],
    ['salon', ['AssetConsoleIcon', 'BookingsKpiIcon', 'CashierIcon', 'EventsIcon', 'InvestedKpiIcon', 'MarketValueKpiIcon', 'OccupancyKpiIcon', 'RealizedKpiIcon', 'RevParKpiIcon', 'StoreIcon']],
    ['kedai', ['AssetConsoleIcon', 'BookingsKpiIcon', 'CalendarIcon', 'EventsIcon', 'InvestedKpiIcon', 'MarketValueKpiIcon', 'OccupancyKpiIcon', 'RealizedKpiIcon', 'RevParKpiIcon']],
  ])('pengguna lain hanya melihat ikon yang ada di bisnisnya (%s)', (name, missing) => {
    expect(missingIcons(false, BUSINESSES[name])).toEqual(missing);
  });

  // Dicek lewat namanya: gambarnya (globe) sama dengan Omni-Channel yang dimiliki semua bisnis.
  it('Konten Situs hanya terlihat oleh superadmin, sama seperti menunya', () => {
    const { siteContent } = translations.id.nav;
    for (const business of [null, ...Object.values(BUSINESSES)]) {
      expect(labels(true, business)).toContain(siteContent);
      expect(labels(false, business)).not.toContain(siteContent);
    }
  });

  it('ikon katalog bernama Layanan di bisnis jasa, sama seperti tabnya', () => {
    const { hub, nav } = translations.id;
    expect(labels(false, BUSINESSES.villa)).toContain(hub.tabServices);
    expect(labels(false, BUSINESSES.villa)).not.toContain(nav.catalog);
    expect(labels(false, BUSINESSES.kedai)).toContain(nav.catalog);
  });

  it.each(['id', 'en'] as const)('tidak punya nama kosong atau kembar dalam satu kelompok (%s)', (locale) => {
    for (const isSuperadmin of [true, false]) {
      for (const business of [null, ...Object.values(BUSINESSES)]) {
        const groups = buildIconLibrary(translations[locale], { isSuperadmin, business });
        expect(new Set(groups.map(({ title }) => title)).size).toBe(groups.length);
        for (const { icons } of groups) {
          const names = icons.map(({ label }) => label);
          expect(names.length).toBeGreaterThan(0);
          expect(names.filter((name) => !name.trim())).toEqual([]);
          expect(new Set(names).size).toBe(names.length);
        }
      }
    }
  });
});
