import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { getPage } from '@/lib/navigation';
import * as navIcons from '@/lib/navIcons';
import { en } from '@/lib/i18n/en';
import { id } from '@/lib/i18n/id';

const jasa = { business_type: 'jasa', business_sector: 'accommodation' } as const;
const produk = { business_type: 'produk', business_sector: 'food_and_beverage' } as const;
const finance = { business_type: 'jasa', business_sector: 'finance' } as const;

const label = (...args: Parameters<typeof getPage>) => getPage(...args)?.label ?? null;
const pageIcons = Object.entries(navIcons).flatMap(([name, icon]) =>
  name.endsWith('Icon') && 'axion' in icon ? [[name, icon] as const] : []
);

describe('getPage — nama dan ikon yang tampil di "Memuat …"', () => {
  it('setiap halaman dashboard punya nama, dan ikon kalau menunya berikon', () => {
    // Pengalihan dan halaman yang sudah tidak ditautkan dari mana pun.
    const tidakTerdaftar = ['catalog', 'reports'];
    const pages = readdirSync('app/(dashboard)', { withFileTypes: true })
      .filter((entry) => entry.isDirectory() && !tidakTerdaftar.includes(entry.name))
      .map((entry) => `/${entry.name}`);
    const page = (url: string) => getPage(url, id, jasa) ?? getPage(url, id, produk);
    expect(pages.length).toBeGreaterThan(20);
    expect(pages.filter((url) => !page(url)?.label)).toEqual([]);
    expect(pages.filter((url) => !page(url)?.icon).sort()).toEqual(['/agent', '/settings']);
  });

  it('ikonnya sama dengan yang di judul halamannya', () => {
    const titleIcons = readdirSync('app/(dashboard)', { recursive: true, encoding: 'utf8' })
      .map((dir) => [`/${dir}`, `app/(dashboard)/${dir}/page.tsx`])
      .filter(([, file]) => existsSync(file))
      .flatMap(([url, file]) => {
        const name = /<(\w+Icon) className=["{`]+page-icon/.exec(readFileSync(file, 'utf8'))?.[1];
        return name ? [[url, name]] : [];
      });
    const iconName = (url: string) => pageIcons.find(([, icon]) => icon === getPage(url, id)?.icon)?.[0];
    expect(titleIcons.length).toBeGreaterThan(15);
    expect(titleIcons.map(([url]) => [url, iconName(url)])).toEqual(titleIcons);
  });

  it('memakai nama yang sama dengan menunya, ikut bahasa', () => {
    expect(label('/businesses', id)).toBe('Kelola Bisnis');
    expect(label('/businesses', en)).toBe(en.nav.manageBusiness);
    expect(label('/admin/legal/terms', id)).toBe(id.nav.siteContent);
    expect(label('/calendar', id, jasa)).toBe(id.nav.calendar);
    expect(label('/asset-console/abc', id, finance)).toBe(id.nav.assetConsole);
  });

  it('awalan terpanjang yang menang', () => {
    expect(label('/transactions', id)).toBe(id.nav.transactions);
    expect(label('/transactions/attachments', id)).toBe(id.attachmentGallery.navLabel);
    expect(label('/transactions/journal-entry', id)).toBe(id.nav.journalEntry);
  });

  it('pengaturan bisnis ikut tab yang dibuka', () => {
    const config = '/businesses/11111111-2222-4333-8444-555555555555/config';
    expect(getPage(config, id)).toEqual({ label: 'Anggota', icon: navIcons.MembersIcon });
    expect(getPage(`${config}?tab=contacts`, id)).toEqual({ label: 'Kontak', icon: navIcons.ContactsIcon });
    expect(getPage(`${config}?tab=ngawur`, id)).toEqual({ label: 'Kelola Bisnis', icon: navIcons.BusinessIcon });
  });

  it('alamat yang tidak dikenal tidak diberi nama karangan', () => {
    expect(getPage('/entah', id)).toBeNull();
    expect(getPage('/transactionsx', id)).toBeNull();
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
