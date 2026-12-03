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
