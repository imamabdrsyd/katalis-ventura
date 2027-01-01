import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

/**
 * Kapan animasi pemuatan lama tampil. State-nya di modul, jadi tiap tes memuat modul baru;
 * `reload()` di dalam satu tes meniru halaman yang dibuka ulang (hanya localStorage yang tersisa).
 */
let store: Record<string, string>;
let mod: typeof import('@/lib/pageLoading');

const reload = async () => {
  vi.resetModules();
  mod = await import('@/lib/pageLoading');
};
const go = (url: string) => {
  const [pathname, search] = url.split('?');
  Object.assign(window.location, { pathname, search: search ? `?${search}` : '' });
};
/** Masuk ke sebuah halaman; skeletonnya langsung terpasang. */
const begin = (url: string) => {
  go(url);
  mod.startPageVisit();
  return mod.beginPageLoading();
};
/** Pindah ke tab lain di halaman yang sudah terbuka. */
const beginTab = (url: string) => {
  go(url);
  mod.startTabVisit();
  return mod.beginPageLoading();
};
const wait = (ms: number) => vi.advanceTimersByTime(ms);
const shown = () => mod.getSlowPage() !== null;

/** Muat sampai selesai selama `ms`, lalu lewati jeda pencatatannya. */
const load = (url: string, ms: number, start = begin) => {
  const end = start(url);
  wait(ms);
  end();
  wait(200);
};

beforeEach(async () => {
  vi.useFakeTimers();
  store = {};
  vi.stubGlobal('window', { location: { pathname: '/', search: '' } });
  vi.stubGlobal('localStorage', {
    getItem: (key: string) => store[key] ?? null,
    setItem: (key: string, value: string) => { store[key] = value; },
  });
  await reload();
});

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

describe('halaman yang belum pernah diukur', () => {
  it('pemuatan singkat tidak memunculkan animasi', () => {
    const seen: boolean[] = [];
    const end = begin('/leads');
    wait(380);
    seen.push(shown());
    end();
    wait(2000);
    seen.push(shown());
    expect(seen).toEqual([false, false]);
  });

  it('pemuatan lama memunculkannya, dan hilang begitu isi tampil', () => {
    const end = begin('/businesses/1/config?tab=members');
    wait(399);
    expect(shown()).toBe(false);
    wait(1);
    expect(mod.getSlowPage()?.url).toBe('/businesses/1/config?tab=members');
    wait(1500);
    end();
    expect(shown()).toBe(false);
  });
});

describe('ingatan lama muat', () => {
  it('halaman yang biasanya lama memunculkannya hampir bersamaan dengan skeleton', () => {
    load('/businesses', mod.SLOW_MS);
    begin('/businesses');
    wait(99);
    expect(shown()).toBe(false);
    wait(1);
    expect(shown()).toBe(true);
  });

  it('halaman yang biasanya cepat menahannya sampai benar-benar lama', () => {
    load('/accounts', mod.SLOW_MS - 1);
    begin('/accounts');
    wait(699);
    expect(shown()).toBe(false);
    wait(1);
    expect(shown()).toBe(true);
  });

  it('yang dipakai rata-rata: satu kunjungan kencang tidak menghilangkannya', () => {
    load('/businesses', 850);
    load('/businesses', 300);
    begin('/businesses');
    wait(100);
    expect(shown()).toBe(true);
  });

  it('satu pemuatan yang ganjil lamanya terlupakan setelah beberapa kunjungan biasa', () => {
    load('/accounts', 300);
    load('/accounts', 3_600_000);
    for (let i = 0; i < 3; i++) load('/accounts', 300);
    begin('/accounts');
    wait(100);
    expect(shown()).toBe(false);
  });

  it('bertahan setelah aplikasi dibuka ulang, satu catatan untuk semua bisnis', async () => {
    load('/businesses/11111111-2222-4333-8444-555555555555/config', 900);
    await reload();
    begin('/businesses/99999999-2222-4333-8444-555555555555/config');
    wait(100);
    expect(shown()).toBe(true);
  });

  it('tiap tab dicatat sendiri', () => {
    load('/businesses/11111111-2222-4333-8444-555555555555/config?tab=members', 802);
    load('/businesses/11111111-2222-4333-8444-555555555555/config?tab=contacts', 525);
    expect(JSON.parse(store.axion_page_load_ms)).toEqual({
      '/businesses/:id/config?tab=members': 802,
      '/businesses/:id/config?tab=contacts': 525,
    });
  });

  it('pemuatan yang ditinggal pergi tidak dicatat', () => {
    const end = begin('/businesses');
    wait(100);
    go('/accounting');
    end();
    wait(200);
    begin('/businesses');
    wait(400);
    expect(shown()).toBe(true);
  });

  it('tetap jalan bila penyimpanan browser diblokir', () => {
    vi.stubGlobal('localStorage', {
      getItem: () => { throw new Error('diblokir'); },
      setItem: () => { throw new Error('diblokir'); },
    });
    load('/dashboard', 2000);
    begin('/dashboard');
    wait(100);
    expect(shown()).toBe(true);
  });
});

describe('pergantian skeleton', () => {
  it('skeleton yang berganti dihitung satu pemuatan', () => {
    const loadingFile = begin('/ar-ap');
    wait(250);
    loadingFile();
    wait(40);
    mod.beginPageLoading();
    wait(109);
    expect(shown()).toBe(false);
    wait(1);
    expect(shown()).toBe(true);
  });

  it('animasi yang sudah tampil tidak mengulang hitungan, juga saat pindah ke menu lain', () => {
    const first = begin('/dashboard');
    wait(600);
    first();
    const second = mod.beginPageLoading();
    expect(shown()).toBe(true);
    second();
    begin('/businesses');
    expect(mod.getSlowPage()?.url).toBe('/businesses');
  });

  it('letak ikonnya dihitung ulang tiap skeletonnya berganti', () => {
    const first = begin('/point-of-sales');
    wait(600);
    expect(mod.getSlowPage()).toEqual({ url: '/point-of-sales', continued: false });
    first();
    mod.beginPageLoading();
    expect(mod.getSlowPage()).toEqual({ url: '/point-of-sales', continued: true });
  });

  it('dua skeleton sekaligus: selesai setelah keduanya dilepas', () => {
    const a = begin('/market');
    const b = mod.beginPageLoading();
    wait(500);
    a();
    expect(shown()).toBe(true);
    b();
    expect(shown()).toBe(false);
  });
});

describe('penyegaran di dalam halaman', () => {
  it('tidak memunculkannya dan tidak dicatat, selama apa pun', () => {
    load('/leads', 900);
    const end = mod.beginPageLoading();
    wait(3000);
    expect(shown()).toBe(false);
    end();
    wait(200);
    expect(JSON.parse(store.axion_page_load_ms)).toEqual({ '/leads': 900 });
  });

  it('masuk lagi ke halaman yang sama dihitung dari awal', () => {
    load('/leads', 900);
    begin('/leads');
    wait(100);
    expect(shown()).toBe(true);
  });
});

describe('pindah tab di halaman yang sudah terbuka', () => {
  const contacts = '/businesses/11111111-2222-4333-8444-555555555555/config?tab=contacts';

  it('dicatat terpisah dari membuka halamannya', () => {
    load(contacts, 705);
    load(contacts, 210, beginTab);
    expect(JSON.parse(store.axion_page_load_ms)).toEqual({
      '/businesses/:id/config?tab=contacts': 705,
      '/businesses/:id/config?tab=contacts#': 210,
    });
  });

  it('tab yang cepat tidak berkedip, walau membuka halamannya lama', () => {
    load(contacts, 705);
    load(contacts, 210, beginTab);
    beginTab(contacts);
    wait(400);
    expect(shown()).toBe(false);
  });

  it('tab yang lama memunculkannya lagi tiap kali dibuka', () => {
    const integrations = contacts.replace('contacts', 'integrations');
    load(integrations, 610, beginTab);
    load(contacts, 210, beginTab);
    beginTab(integrations);
    wait(100);
    expect(shown()).toBe(true);
  });

  it('pindah menu setelah itu kembali memakai catatan halamannya', () => {
    load(contacts, 210, beginTab);
    load('/businesses', 500);
    expect(JSON.parse(store.axion_page_load_ms)).toEqual({
      '/businesses/:id/config?tab=contacts#': 210,
      '/businesses': 500,
    });
  });
});
