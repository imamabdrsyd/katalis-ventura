/**
 * Helper tanggal berbasis zona waktu LOKAL pengguna (browser).
 *
 * Jangan pakai `date.toISOString().split('T')[0]` untuk tanggal yang dibuat
 * dari `new Date()` / `new Date(y, m, d)`: `toISOString()` mengonversi ke UTC,
 * sehingga di WIB (UTC+7) tengah malam lokal jadi "kemarin" — tanggal akhir
 * bulan mundur sehari dan default "hari ini" sebelum jam 07.00 jadi kemarin.
 */

/** Format Date → 'YYYY-MM-DD' memakai komponen tanggal lokal. */
export function toLocalDateString(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

/** Tanggal hari ini (lokal) sebagai 'YYYY-MM-DD'. */
export function todayLocal(): string {
  return toLocalDateString(new Date());
}

// WIB = UTC+7, tanpa daylight saving
const WIB_OFFSET_MS = 7 * 60 * 60 * 1000;

/** Tanggal di WIB untuk suatu saat (mis. waktu order dari marketplace), untuk kode SERVER. */
export function toWibDateString(date: Date): string {
  return new Date(date.getTime() + WIB_OFFSET_MS).toISOString().slice(0, 10);
}

/**
 * Tanggal hari ini di WIB sebagai 'YYYY-MM-DD', untuk kode SERVER (Route
 * Handler, bot Telegram, konteks AI). Server berjalan di UTC dan tidak tahu zona
 * waktu pengguna, jadi semua bisnis memakai WIB. Di browser pakai `todayLocal()`.
 */
export function todayWib(now: Date = new Date()): string {
  return toWibDateString(now);
}

/**
 * Hari ini di WIB sebagai Date tengah malam lokal, supaya hitungan dengan
 * `getMonth()` / `setDate()` di server mulai dari hari yang benar.
 */
export function startOfTodayWib(now: Date = new Date()): Date {
  const [year, month, day] = todayWib(now).split('-').map(Number);
  return new Date(year, month - 1, day);
}

/**
 * Hari terakhir bulan sebagai 'YYYY-MM-DD'.
 * @param year  tahun penuh, mis. 2026
 * @param month0 bulan berbasis 0 (0 = Januari), sama seperti `Date#getMonth()`
 */
export function lastDayOfMonthLocal(year: number, month0: number): string {
  return toLocalDateString(new Date(year, month0 + 1, 0));
}

/** Hari pertama bulan sebagai 'YYYY-MM-DD'. `month0` berbasis 0. */
export function firstDayOfMonthLocal(year: number, month0: number): string {
  return toLocalDateString(new Date(year, month0, 1));
}
