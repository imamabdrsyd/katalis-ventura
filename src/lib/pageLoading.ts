import { useEffect, useSyncExternalStore } from 'react';

/**
 * Kapan pemuatan halaman terasa lama, supaya layout bisa menampilkan `SlowLoading`
 * di atas skeleton. Skeleton isi utama halaman melapor selama ia terpasang.
 *
 * Satu pemuatan bisa melewati beberapa skeleton (loading.tsx → Suspense → skeleton
 * halamannya). Pergantian itu dihitung SATU pemuatan; kalau tidak, hitungannya mulai
 * lagi dari nol dan animasinya berkedip atau tidak pernah sempat tampil.
 *
 * Rata-rata lama muat tiap halaman diingat. Halaman yang biasanya lama menampilkan
 * animasinya hampir bersamaan dengan skeleton, jadi keduanya terlihat sebagai satu layar.
 * Dengan satu batas waktu untuk semua, halaman ±0,5 detik (mis. Kelola Bisnis) cuma
 * memperlihatkannya sekejap di ujung, dan halaman yang cepat ikut berkedip.
 *
 * Hanya untuk MASUK ke halaman. Skeleton yang muncul lagi di halaman yang isinya sudah
 * tampil (ganti filter, segarkan, setelah menyimpan) tidak dihitung dan tidak dicatat.
 */

/** Skeleton berikutnya yang muncul dalam jeda ini masih pemuatan yang sama. */
const GAP_MS = 150;
/** Rata-rata mulai dari sini = halaman yang lama. */
export const SLOW_MS = 400;
/** Tunggu selama ini sebelum animasinya tampil, menurut catatan halamannya. */
const DELAY_MS = { slow: 100, unknown: 400, fast: 700 };
/** Satu kejadian ganjil (mis. laptop tidur di tengah pemuatan) tidak menguasai rata-ratanya. */
const MAX_RECORDED_MS = 1500;
const STORAGE_KEY = 'axion_page_load_ms';

let active = 0;
let page = '';
let startedAt = 0;
/**
 * Halaman yang pemuatannya sedang terasa lama; null = tidak ada. Objeknya baru tiap skeletonnya
 * berganti, supaya letak ikonnya dihitung ulang. `continued`: ikonnya sudah tampil sebelum itu.
 */
let slowPage: { url: string; continued: boolean } | null = null;
let wasSlow = false;
/** Halaman yang isi utamanya sudah tampil di kunjungan ini. */
let shownPage: string | null = null;
/** Yang dimuat hanya isi sebuah tab, halamannya sudah terbuka. */
let tabOnly = false;
let showTimer: ReturnType<typeof setTimeout> | undefined;
let gapTimer: ReturnType<typeof setTimeout> | undefined;
let history: Record<string, number> | undefined;
const listeners = new Set<() => void>();

function setSlowPage(next: typeof slowPage) {
  if (slowPage === next) return;
  slowPage = next;
  listeners.forEach((notify) => notify());
}

/** Satu catatan per halaman & tab, sama untuk semua bisnis: /businesses/:id/config?tab=members */
function currentPage() {
  const { pathname, search } = window.location;
  const tab = new URLSearchParams(search).get('tab');
  return pathname.replace(/[0-9a-f]{8}-[0-9a-f-]{27}/gi, ':id') + (tab ? `?tab=${tab}` : '') + (tabOnly ? '#' : '');
}

function getHistory() {
  if (!history) {
    try {
      history = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '{}') as Record<string, number>;
    } catch {
      history = {};
    }
  }
  return history;
}

function remember(key: string, ms: number) {
  const average = getHistory()[key];
  const latest = Math.min(ms, MAX_RECORDED_MS);
  getHistory()[key] = Math.round(average === undefined ? latest : (average + latest) / 2);
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(history));
  } catch {
    // Penyimpanan diblokir: ingatannya cukup bertahan selama tab ini terbuka.
  }
}

function delayFor(key: string) {
  const average = getHistory()[key];
  if (average === undefined) return DELAY_MS.unknown;
  return average < SLOW_MS ? DELAY_MS.fast : DELAY_MS.slow;
}

/** Masuk ke halaman lain atau ganti bisnis: pemuatan berikutnya dihitung dari awal. */
export function startPageVisit() {
  shownPage = null;
  tabOnly = false;
}

/**
 * Pindah tab di halaman yang sudah terbuka, kalau tiap tab memuat datanya sendiri. Lamanya dicatat
 * terpisah dari membuka halamannya: Kontak 0,7 detik dari menu, tapi 0,2 detik dari tab sebelah.
 * Dengan satu catatan untuk keduanya, ikonnya cuma berkedip saat pindah tab.
 */
export function startTabVisit() {
  shownPage = null;
  tabOnly = true;
}

/** Catat satu skeleton isi utama terpasang; kembaliannya dipanggil saat ia dilepas. */
export function beginPageLoading(): () => void {
  active += 1;
  if (active === 1) {
    const key = currentPage();
    const continuing = gapTimer !== undefined;
    clearTimeout(gapTimer);
    gapTimer = undefined;
    if (!continuing || key !== page) {
      page = key;
      startedAt = performance.now();
    }
    const show = (continued: boolean) =>
      setSlowPage({ url: window.location.pathname + window.location.search, continued });
    if (continuing && wasSlow) {
      show(true);
    } else if (key !== shownPage) {
      const wait = delayFor(key) - (performance.now() - startedAt);
      showTimer = setTimeout(() => show(false), Math.max(0, wait));
    }
  }

  return () => {
    active -= 1;
    if (active > 0) return;
    clearTimeout(showTimer);
    const duration = performance.now() - startedAt;
    wasSlow = slowPage !== null;
    setSlowPage(null);
    gapTimer = setTimeout(() => {
      gapTimer = undefined;
      // Ditinggal pergi sebelum selesai = bukan lama muat halaman itu.
      if (currentPage() !== page || shownPage === page) return;
      shownPage = page;
      remember(page, duration);
    }, GAP_MS);
  };
}

/**
 * Dipanggil skeleton isi utama; `enabled=false` untuk skeleton panel kecil. Kembaliannya untuk
 * atribut `data-behind-icon` di skeleton itu: true selama ikonnya tampil di atasnya.
 */
export function usePageLoadingSignal(enabled = true) {
  useEffect(() => (enabled ? beginPageLoading() : undefined), [enabled]);
  const slow = useSlowPage() !== null;
  return (enabled && slow) || undefined;
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => { listeners.delete(listener); };
}

export const getSlowPage = () => slowPage;

/**
 * Halaman yang pemuatannya terasa lama, atau null. Alamatnya ikut dibawa karena komponen
 * yang membaca `window.location` sendiri bisa mendapat halaman sebelumnya: saat pathname
 * baru dirender, Next belum memperbarui URL-nya.
 */
export function useSlowPage() {
  return useSyncExternalStore(subscribe, getSlowPage, () => null);
}
