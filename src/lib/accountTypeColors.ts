import type { AccountType } from '@/types';

/**
 * Sumber tunggal warna tipe akun (`account_type`) — pasangan dari
 * `categoryColors.ts`, tapi untuk sumbu yang berbeda: kategori menandai
 * TRANSAKSI, tipe akun menandai AKUN di CoA, neraca saldo, buku besar, dan
 * picker akun.
 *
 * Keluarga hue-nya: ASSET=blue · LIABILITY=amber · EQUITY=purple ·
 * REVENUE=emerald · EXPENSE=red. Ini warna semantik, bukan dekorasi — `purple`
 * di aplikasi ini berarti EKUITAS, jangan dipinjam untuk hiasan.
 *
 * Kenapa modul ini ada: sampai Desember 2026 palet ini disalin di lima berkas
 * dan sudah drift dua arah — REVENUE `green` di tiga berkas vs `emerald` di
 * dua, dan teks badge LIABILITY/EQUITY/EXPENSE memakai shade `-500` (kontras
 * 2.07 / 3.69 / 3.44 di atas latar `-50`, gagal WCAG AA) sementara ASSET &
 * REVENUE di peta yang sama sudah `-700`.
 *
 * LABEL tipe akun ada di kamus i18n (`t.common.accountTypes`), bukan di sini.
 */

/**
 * Badge bertulisan. Teks `-700` di atas `-50` (terang) dan `-300` di atas
 * `-900/20` (gelap) — semua ≥4.5:1 (terendah: amber 4.84).
 */
export const ACCOUNT_TYPE_BADGE_CLASSES: Record<AccountType, string> = {
  ASSET: 'bg-blue-50 dark:bg-blue-900/20 text-blue-700 dark:text-blue-300',
  LIABILITY: 'bg-amber-50 dark:bg-amber-900/20 text-amber-700 dark:text-amber-300',
  EQUITY: 'bg-purple-50 dark:bg-purple-900/20 text-purple-700 dark:text-purple-300',
  REVENUE: 'bg-emerald-50 dark:bg-emerald-900/20 text-emerald-700 dark:text-emerald-300',
  EXPENSE: 'bg-red-50 dark:bg-red-900/20 text-red-700 dark:text-red-300',
};

/**
 * Teks/label berwarna tanpa latar sendiri (judul grup di picker akun, kode
 * akun di chip abu). Shade-nya sama dengan badge: `-700` lolos AA sampai di
 * atas `gray-100` (terendah: amber 4.56), `-300` lolos di atas `gray-700`
 * (terendah: red 5.43). `-400` di mode gelap GAGAL untuk blue/purple/red di
 * atas `gray-700`, jadi jangan diturunkan.
 */
export const ACCOUNT_TYPE_TEXT_CLASSES: Record<AccountType, string> = {
  ASSET: 'text-blue-700 dark:text-blue-300',
  LIABILITY: 'text-amber-700 dark:text-amber-300',
  EQUITY: 'text-purple-700 dark:text-purple-300',
  REVENUE: 'text-emerald-700 dark:text-emerald-300',
  EXPENSE: 'text-red-700 dark:text-red-300',
};

/**
 * Titik/strip solid — penanda yang terlalu kecil untuk memuat teks (strip di
 * sisi baris akun induk di halaman CoA). Hue WAJIB sama dengan badge di atas.
 */
export const ACCOUNT_TYPE_DOT_CLASSES: Record<AccountType, string> = {
  ASSET: 'bg-blue-500 dark:bg-blue-400',
  LIABILITY: 'bg-amber-500 dark:bg-amber-400',
  EQUITY: 'bg-purple-500 dark:bg-purple-400',
  REVENUE: 'bg-emerald-500 dark:bg-emerald-400',
  EXPENSE: 'bg-red-500 dark:bg-red-400',
};
