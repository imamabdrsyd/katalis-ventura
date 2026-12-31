// Bentuk dari generate_transaction_number(): empat digit, lebih panjang di atas 9.999.
const TRANSACTION_NUMBER = /\b(TXN-\d{4}-\d{4,})\b/i;

/**
 * Pecah teks di tiap nomor transaksi yang disebutnya. Elemen berindeks ganjil selalu
 * nomor, sisanya teks apa adanya:
 * `'Retur (TXN-2026-0236).'` → `['Retur (', 'TXN-2026-0236', ').']`.
 */
export function splitTransactionNumbers(text: string): string[] {
  return text.split(TRANSACTION_NUMBER);
}
