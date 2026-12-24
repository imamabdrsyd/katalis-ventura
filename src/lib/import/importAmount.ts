/** Angka yang disingkat ("1,5 juta", "500rb"). Ditolak, karena angkanya saja bukan nominalnya. */
const SCALED = /\d\s*(rb|ribu|jt|juta|k|m|b|bn|mio|miliar|milyar|t|triliun)\b/i;

/**
 * Baca nominal atau kuantitas dari file impor, dengan format Indonesia
 * ("1.500.000,00") maupun internasional ("1,500,000.00"). NaN bila tidak terbaca,
 * supaya barisnya ditolak dan bukan tersimpan dengan angka tebakan.
 *
 * - Titik dan koma dua-duanya ada: yang terakhir pemisah desimal.
 * - Satu jenis dan muncul berkali-kali: pemisah ribuan.
 * - Muncul sekali dan diikuti tepat tiga angka: ribuan ("1.500"), kecuali
 *   bilangan di depannya tidak mungkin kelompok ribuan ("0,125", "1500000.123").
 */
export function parseImportAmount(value: unknown): number {
  if (typeof value === 'number') return value;

  const text = String(value ?? '').trim();
  if (SCALED.test(text)) return NaN;

  // Notasi ilmiah, mis. "1,5E+06" dari CSV yang disimpan Excel
  if (/^-?\d+([.,]\d+)?e[+-]?\d+$/i.test(text)) return Number(text.replace(',', '.'));

  const match = text
    .replace(/[\s'’]/g, '')
    // Mata uang di depan ("Rp.", "IDR", "$"), tanda minus boleh di kedua sisinya
    .replace(/^([-(]*)(?:[a-z]+\.?|[$€£¥])+/i, '$1')
    // "1.500.000,-" dan satuan di belakang ("10pcs")
    .match(/^(\(?-?|-\()(\d[\d.,]*|[.,]\d+)(?:-|[a-z$€£¥]+\.?)?\)?$/i);
  if (!match) return NaN;

  const digits = match[2].replace(/[.,]+$/, '');
  const amount = parseDigits(digits);
  return match[1] ? -amount : amount;
}

function parseDigits(digits: string): number {
  const separators = digits.match(/[.,]/g) ?? [];
  if (separators.length === 0) return Number(digits);

  const last = separators[separators.length - 1];
  const position = digits.lastIndexOf(last);
  const whole = digits.slice(0, position);
  const tail = digits.slice(position + 1);
  const mixed = separators.some((separator) => separator !== last);

  const isDecimal = mixed
    ? separators.filter((separator) => separator === last).length === 1
    : separators.length === 1 && !(tail.length === 3 && /^[1-9]\d{0,2}$/.test(whole));

  const grouped = isDecimal ? whole : digits;
  // Kelompok ribuan harus utuh: "1.500.00" tidak ditebak
  if (/[.,]/.test(grouped) && !/^\d{1,3}(?:([.,])\d{2,3}(?:\1\d{2,3})*)?$/.test(grouped)) return NaN;
  if (/[.,]\d{2}$/.test(grouped)) return NaN;

  const integer = grouped.replace(/[.,]/g, '');
  return Number(isDecimal ? `${integer || '0'}.${tail}` : integer);
}
