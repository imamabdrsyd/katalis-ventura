import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { getPageIcon } from '@/lib/navigation';
import * as navIcons from '@/lib/navIcons';
import { id } from '@/lib/i18n/id';

const jasa = { business_type: 'jasa', business_sector: 'accommodation' } as const;
const agensi = { business_type: 'jasa', business_sector: 'creative_agency' } as const;
const produk = { business_type: 'produk', business_sector: 'food_and_beverage' } as const;
const finance = { business_type: 'jasa', business_sector: 'finance' } as const;

const pageIcons = Object.entries(navIcons).flatMap(([name, icon]) =>
  name.endsWith('Icon') && 'axion' in icon ? [[name, icon] as const] : []
);

describe('getPageIcon — ikon yang bergerak saat halamannya lama dimuat', () => {
  it('setiap halaman dashboard punya ikon, kecuali yang menunya memang tidak berikon', () => {
    // Pengalihan dan halaman yang sudah tidak ditautkan dari mana pun.
    const tidakTerdaftar = ['catalog', 'reports'];
    const pages = readdirSync('app/(dashboard)', { withFileTypes: true })
      .filter((entry) => entry.isDirectory() && !tidakTerdaftar.includes(entry.name))
      .map((entry) => `/${entry.name}`);
    expect(pages.length).toBeGreaterThan(20);
    expect(pages.filter((url) => !getPageIcon(url, id, jasa) && !getPageIcon(url, id, produk)).sort()).toEqual([
      '/agent',
      '/settings',
    ]);
  });

  it('ikonnya sama dengan yang di judul halamannya', () => {
    const titleIcons = readdirSync('app/(dashboard)', { recursive: true, encoding: 'utf8' })
      .map((dir) => [`/${dir}`, `app/(dashboard)/${dir}/page.tsx`])
      .filter(([, file]) => existsSync(file))
      .flatMap(([url, file]) => {
        const name = /<(\w+Icon) className=["{`]+page-icon/.exec(readFileSync(file, 'utf8'))?.[1];
        return name ? [[url, name]] : [];
      });
    const iconName = (url: string) => pageIcons.find(([, icon]) => icon === getPageIcon(url, id))?.[0];
    expect(titleIcons.length).toBeGreaterThan(15);
    expect(titleIcons.map(([url]) => [url, iconName(url)])).toEqual(titleIcons);
  });

  it('menu yang berbeda tiap tipe bisnis ikut bisnisnya', () => {
    expect(getPageIcon('/calendar', id, jasa)).toBe(navIcons.CalendarIcon);
    expect(getPageIcon('/calendar', id, agensi)).toBe(navIcons.EventsIcon);
    expect(getPageIcon('/point-of-sales', id, produk)).toBe(navIcons.StoreIcon);
    expect(getPageIcon('/asset-console/abc', id, finance)).toBe(navIcons.AssetConsoleIcon);
  });

  it('awalan terpanjang yang menang', () => {
    expect(getPageIcon('/transactions', id)).toBe(navIcons.TransactionsIcon);
    expect(getPageIcon('/transactions/attachments', id)).toBe(navIcons.AttachmentsIcon);
    expect(getPageIcon('/transactions/journal-entry', id)).toBe(navIcons.JournalIcon);
    expect(getPageIcon('/admin/legal/terms', id)).toBe(navIcons.SiteContentIcon);
  });

  it('pengaturan bisnis ikut tab yang dibuka', () => {
    const config = '/businesses/11111111-2222-4333-8444-555555555555/config';
    expect(getPageIcon(config, id)).toBe(navIcons.MembersIcon);
    expect(getPageIcon(`${config}?tab=contacts`, id)).toBe(navIcons.ContactsIcon);
    expect(getPageIcon(`${config}?tab=integrations`, id)).toBe(navIcons.IntegrationsIcon);
    expect(getPageIcon(`${config}?tab=ngawur`, id)).toBe(navIcons.BusinessIcon);
  });

  it('alamat yang tidak dikenal tidak diberi ikon karangan', () => {
    expect(getPageIcon('/entah', id)).toBeUndefined();
    expect(getPageIcon('/transactionsx', id)).toBeUndefined();
  });
});

describe('gerakan ikon halaman', () => {
  it('setiap ikon halaman punya gerakan, supaya tidak ada yang diam saat halamannya lama dimuat', () => {
    expect(pageIcons.length).toBeGreaterThan(30);
    expect(pageIcons.filter(([, { axion }]) => !axion.motion).map(([name]) => name)).toEqual([]);
  });

  it('goresan yang berayun memang ada di badan ikonnya', () => {
    const swinging = pageIcons.flatMap(([name, { axion: { body, motion } }]) =>
      motion && 'swing' in motion ? [{ name, missing: motion.swing.filter((i) => !body[i]) }] : []
    );
    expect(swinging.length).toBeGreaterThan(0);
    expect(swinging.filter(({ missing }) => missing.length)).toEqual([]);
  });
});
