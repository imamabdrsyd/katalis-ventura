import type { id } from './id';

export type Locale = 'id' | 'en';

/**
 * Bentuk kamus terjemahan = bentuk `id` (bahasa sumber, id.ts). `en` dianotasi
 * dengan tipe ini, jadi kunci yang hilang/berlebih di en.ts tetap ditolak tsc —
 * tanpa interface tulisan tangan yang harus ikut disunting setiap ada string baru.
 */
export type Translations = typeof id;

export type JournalEntryTypeKey =
  | 'penjualan'
  | 'pengeluaran'
  | 'pinjaman'
  | 'bayar_hutang'
  | 'suntik_modal'
  | 'tarik_dividen'
  | 'beban_terutang'
  | 'realisasi_pendapatan_dimuka'
  | 'reklasifikasi_hutang'
  | 'pendapatan_dimuka'
  | 'catat_talangan'
  | 'terima_pelunasan';

export interface JournalEntryTypeStrings {
  label: string;
  description: string;
  /** Label field nama pihak lawan (pelanggan/vendor/kreditur/…) */
  nameLabel: string;
  namePlaceholder: string;
}
