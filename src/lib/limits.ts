/**
 * Batas yang dipakai layar dan server sekaligus. Kalau masing-masing punya angka sendiri, layar bisa
 * menyebut sebuah file siap diimpor padahal server menolaknya.
 */

/** Baris per sekali impor. Di atas ini pratinjaunya terlalu berat untuk disunting. */
export const MAX_IMPORT_ROWS = 2000;

/** Baris per sekali impor kalau seluruh isi file dibaca Gemini atau Claude. */
export const MAX_AI_IMPORT_ROWS = 200;

/** Nominal satu transaksi, dalam rupiah. */
export const MAX_TRANSACTION_AMOUNT = 100_000_000_000;
