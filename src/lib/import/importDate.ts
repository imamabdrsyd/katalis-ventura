/**
 * Tanggal dari file impor (CSV, Excel, Google Sheets) → 'YYYY-MM-DD'.
 *
 * Tanggal di file adalah tanggal kalender tanpa zona waktu, jadi dibaca dari angka
 * dan teksnya. Jangan lewat `new Date(teks)` lalu `toISOString()`: di WIB hasilnya
 * mundur sehari, dan browser membaca 05/01/2026 sebagai 1 Mei (Issue #60).
 */

import { toLocalDateString } from '@/lib/utils/date';
import type { ParsedRow } from './types';

/** Arti 05/01/2026: 'dmy' = 5 Januari, 'mdy' = 1 Mei. */
export type DateOrder = 'dmy' | 'mdy';

// Indonesia & Inggris, dicocokkan dari awal kata: "Agu", "Agust", dan "Agustus" sama
const MONTH_NAMES = [
  ['januari', 'january'],
  ['februari', 'february', 'pebruari'],
  ['maret', 'march'],
  ['april'],
  ['mei', 'may'],
  ['juni', 'june'],
  ['juli', 'july'],
  ['agustus', 'august', 'agst', 'agt'],
  ['september'],
  ['oktober', 'october'],
  ['november', 'nopember'],
  ['desember', 'december'],
];

/** 1–12, atau 0 bila bukan nama bulan. */
function monthFromName(word: string): number {
  const name = word.toLowerCase();
  return MONTH_NAMES.findIndex((names) => names.some((month) => month.startsWith(name))) + 1;
}

/** [tahun, bulan, hari, sisa teks] sebagaimana tertulis, atau null bila formatnya tidak dikenal. */
function readDateParts(text: string, order: DateOrder): [string, number, string, string] | null {
  // 2026-01-15
  let match = text.match(/^(\d{4})([-/.])(\d{1,2})\2(\d{1,2})(?!\d)(.*)$/);
  if (match) return [match[1], Number(match[3]), match[4], match[5]];

  // 15/01/2026, 15-1-26. Angka di atas 12 pasti hari, apa pun urutan filenya
  match = text.match(/^(\d{1,2})([-/.])(\d{1,2})\2(\d{4}|\d{2})(?!\d)(.*)$/);
  if (match) {
    const [, first, , second, year, rest] = match;
    const dayFirst = Number(first) > 12 || (order === 'dmy' && Number(second) <= 12);
    return dayFirst ? [year, Number(second), first, rest] : [year, Number(first), second, rest];
  }

  // 15 Januari 2026, 15-Jan-26
  match = text.match(/^(\d{1,2})[-/. ]*([a-z]{3,})[-/.,' ]*(\d{4}|\d{2})(?!\d)(.*)$/i);
  if (match) return [match[3], monthFromName(match[2]), match[1], match[4]];

  // January 15, 2026
  match = text.match(/^([a-z]{3,})[-/. ]*(\d{1,2})[-/.,' ]+(\d{4}|\d{2})(?!\d)(.*)$/i);
  if (match) return [match[3], monthFromName(match[1]), match[2], match[4]];

  return null;
}

/** Nomor tanggal Excel & Google Sheets: hari sejak 30 Desember 1899, jam di belakang koma. */
export function serialToIsoDate(serial: number, date1904 = false): string | null {
  // Excel lama di Mac menghitung dari 1904
  const days = Math.floor(serial) + (date1904 ? 1462 : 0);
  if (!(days >= 1 && days <= 2958465)) return null; // 2958465 = 31 Desember 9999
  return new Date(Date.UTC(1899, 11, 30 + days)).toISOString().slice(0, 10);
}

/**
 * Satu sel tanggal → 'YYYY-MM-DD', atau null bila tidak terbaca. `order` hanya
 * dipakai untuk tanggal angka yang ambigu (hari dan bulan sama-sama ≤ 12).
 */
export function parseImportDate(value: unknown, order: DateOrder = 'dmy'): string | null {
  if (typeof value === 'number') return serialToIsoDate(value);
  if (typeof value !== 'string') return null;

  const text = value
    .trim()
    .replace(/\s+/g, ' ')
    .replace(/^[a-z'’]+, ?/i, ''); // nama hari: "Kamis, 15 Januari 2026"
  const parts = readDateParts(text, order);
  if (!parts) return null;

  const [yearText, month, dayText, rest] = parts;
  const day = Number(dayText);
  const date = new Date(Date.UTC(Number(yearText.length === 2 ? `20${yearText}` : yearText), month - 1, day));
  const isRealDate = date.getUTCMonth() === month - 1 && date.getUTCDate() === day; // bukan 31/02
  const isDateOnly = /^([T, ]+\d{1,2}[:.]\d{2}.*)?$/i.test(rest); // selain jam, sisanya tidak dikenal
  if (!isRealDate || !isDateOnly) return null;

  const isoDate = date.toISOString().slice(0, 10);

  // "2026-01-14T23:30:00Z" menyebut zonanya sendiri: di jam pengguna bisa sudah tanggal 15
  const zoned = /^\d{4}/.test(text) && rest.match(/(\d{2}:\d{2})(?::\d{2}(?:\.\d+)?)? ?(?:Z|UTC|([+-]\d{2}):?(\d{2}))$/i);
  if (!zoned) return isoDate;
  const [, time, offsetHour = '+00', offsetMinute = '00'] = zoned;
  return toLocalDateString(new Date(`${isoDate}T${time}${offsetHour}:${offsetMinute}`));
}

/**
 * Urutan hari dan bulan di satu file. Satu angka di atas 12 sudah cukup untuk tahu
 * mana yang hari; kalau semuanya ambigu, dibaca hari dulu seperti kebiasaan Indonesia.
 */
export function detectDateOrder(values: unknown[]): DateOrder {
  const pairs = values.flatMap((value) => {
    const match = String(value ?? '').match(/^\s*(\d{1,2})[-/.](\d{1,2})[-/.]\d/);
    return match ? [[Number(match[1]), Number(match[2])]] : [];
  });
  if (pairs.some(([first]) => first > 12)) return 'dmy';
  return pairs.some(([, second]) => second > 12) ? 'mdy' : 'dmy';
}

/**
 * Samakan kolom tanggal satu file ke 'YYYY-MM-DD', supaya pratinjau menampilkan
 * tanggal yang akan disimpan. Yang tidak terbaca dibiarkan, nanti ditolak validator.
 */
export function normalizeRowDates(rows: ParsedRow[]): ParsedRow[] {
  const order = detectDateOrder(rows.map((row) => row.date));
  return rows.map((row) => ({ ...row, date: parseImportDate(row.date, order) ?? row.date }));
}
