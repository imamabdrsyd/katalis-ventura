/** Isi byte 0x80–0x9F di Windows-1252. Selebihnya sama dengan Latin-1. */
const WINDOWS_1252 = '€\x81‚ƒ„…†‡ˆ‰Š‹Œ\x8dŽ\x8f\x90‘’“”•–—˜™š›œ\x9džŸ';

/**
 * Kejanggalan yang muncul bila huruf dibaca dengan tabel yang salah: huruf besar setelah huruf
 * kecil ("CafŽ", "JumÕat"), huruf kecil setelah dua huruf besar ("CAFƒ"), tanda baca yang menjadi
 * huruf ("Kopi Ð Teh"), dan simbol yang menempel di huruf atau angka ("S‹o Paulo", "30¡C").
 */
const ODDITIES = /[\x81-\x9fˆ˜ƒ]|\p{Ll}\p{Lu}|\p{Lu}{2}\p{Ll}|(^|\P{L})[ÉÊÐÑÒÓÔÕÛ](?!\p{L})|\p{L}[‚„†‡‰‹›§]|\d¡/gu;
const countOddities = (text: string) => text.match(ODDITIES)?.length ?? 0;

/**
 * Isi file teks (CSV, atau tabel HTML yang diberi akhiran .xls), atau null bila filenya buku
 * kerja Excel.
 *
 * CSV tidak menyebut cara hurufnya disimpan. Google Sheets, Numbers, dan kebanyakan aplikasi
 * memakai UTF-8. Untuk CSV biasa, Excel memakai Windows-1252 di Windows dan Mac Roman di Mac.
 * Huruf seperti "é" dan "–" dari keduanya bukan UTF-8 yang sah, jadi UTF-8 dicoba lebih dulu.
 * Setelah itu dipilih bacaan yang lebih sedikit janggalnya, dan Windows bila sama.
 */
export function decodeImportText(bytes: Uint8Array): string | null {
  if (bytes[0] === 0xff && bytes[1] === 0xfe) return new TextDecoder('utf-16le').decode(bytes);
  // Buku kerja Excel selalu berisi byte nol, teks tidak
  if (bytes.includes(0)) return null;

  try {
    return new TextDecoder('utf-8', { fatal: true }).decode(bytes);
  } catch {
    // Node 24 membaca 0x80–0x9F sebagai karakter kendali yang tidak terlihat
    const windows = new TextDecoder('windows-1252')
      .decode(bytes)
      .replace(/[\x80-\x9f]/g, (char) => WINDOWS_1252[char.charCodeAt(0) - 0x80]);
    const mac = new TextDecoder('macintosh').decode(bytes);
    // Hanya Excel di Mac yang memisahkan baris dengan CR saja
    const macLines = windows.includes('\r') && !windows.includes('\n');
    return macLines || countOddities(mac) < countOddities(windows) ? mac : windows;
  }
}
