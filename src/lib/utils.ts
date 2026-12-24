import { formatMoney } from './currency';
import type { Locale } from './i18n/types';

// Format currency. IDR remains the default reporting currency.
export function formatCurrency(amount: number, currencyCode: string = 'IDR'): string {
  return formatMoney(amount, currencyCode);
}

// Format number with thousand separators
export function formatNumber(num: number): string {
  return new Intl.NumberFormat('id-ID').format(num);
}

// Formatter tanggal di bawah tetap bahasa Indonesia bila `locale` tidak diberikan:
// banyak pemanggil (laporan, PDF) belum mengirim bahasa aktif.
export const intlLocale = (locale: Locale) => (locale === 'id' ? 'id-ID' : 'en-US');

// "20 Desember 2026" / "December 20, 2026"
export function formatDate(date: string | Date, locale: Locale = 'id'): string {
  return new Intl.DateTimeFormat(intlLocale(locale), {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  }).format(new Date(date));
}

// "Minggu, 20 Desember 2026" / "Sunday, December 20, 2026"
export function formatDateWithDay(date: string | Date, locale: Locale = 'id'): string {
  return new Intl.DateTimeFormat(intlLocale(locale), {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  }).format(new Date(date));
}

// "20 Des 2026" / "Dec 20, 2026"
export function formatDateShort(date: string | Date, locale: Locale = 'id'): string {
  return new Intl.DateTimeFormat(intlLocale(locale), {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  }).format(new Date(date));
}

// "20 Desember 2026 pukul 14.05" / "December 20, 2026 at 02:05 PM"
export function formatDateTime(date: string | Date, locale: Locale = 'id'): string {
  return new Intl.DateTimeFormat(intlLocale(locale), {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(new Date(date));
}

// Format percentage
export function formatPercentage(value: number, decimals: number = 2): string {
  return `${value.toFixed(decimals)}%`;
}

// Truncate text
export function truncate(text: string, length: number): string {
  if (text.length <= length) return text;
  return text.substring(0, length) + '...';
}

// Sleep function for testing
export function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

/**
 * Normalisasi nomor telepon Indonesia ke format internasional wa.me.
 * - Buang karakter non-digit (spasi, +, -, (), dll)
 * - Awalan 0 → 62 (mis. 08123 → 628123)
 * - Awalan 62 dibiarkan
 * - Tanpa awalan 0/62 dianggap sudah lokal → tambahkan 62
 * Mengembalikan null jika nomor tidak valid (kurang dari 8 digit).
 */
export function whatsappUrl(phone: string | null | undefined): string | null {
  if (!phone) return null;
  let digits = phone.replace(/\D/g, '');
  if (!digits) return null;
  if (digits.startsWith('0')) {
    digits = '62' + digits.slice(1);
  } else if (!digits.startsWith('62')) {
    digits = '62' + digits;
  }
  if (digits.length < 10) return null;
  return `https://wa.me/${digits}`;
}

/** Type guard untuk `.filter(isPresent)` — buang `null`/`undefined` dari array. */
export function isPresent<T>(value: T | null | undefined): value is T {
  return value !== null && value !== undefined;
}

/**
 * Pesan dari nilai `catch` yang tak bertipe — `Error`, maupun objek ber-`message`
 * seperti `PostgrestError` Supabase (bukan instance `Error`). Pesan kosong atau
 * nilai lain → `fallback`. Dipakai di blok catch sebagai ganti `err.message || …` atas `any`.
 */
export function getErrorMessage(error: unknown, fallback: string): string {
  if (typeof error === 'object' && error !== null && 'message' in error) {
    const { message } = error as { message: unknown };
    if (typeof message === 'string' && message) return message;
  }
  return fallback;
}
