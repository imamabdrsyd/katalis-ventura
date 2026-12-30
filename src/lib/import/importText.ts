/** Isi byte 0x80–0x9F di Windows-1252. Selebihnya sama dengan Latin-1. */
const WINDOWS_1252 = '€\x81‚ƒ„…†‡ˆ‰Š‹Œ\x8dŽ\x8f\x90‘’“”•–—˜™š›œ\x9džŸ';

/**
 * Isi file teks (CSV, atau tabel HTML yang diberi akhiran .xls), atau null bila filenya buku
 * kerja Excel.
 *
 * CSV tidak menyebut cara hurufnya disimpan. Google Sheets, Numbers, dan kebanyakan aplikasi
 * memakai UTF-8; Excel di Windows memakai Windows-1252 bila disimpan sebagai "CSV (Comma
 * delimited)". Huruf seperti "é" dan "–" dari Windows-1252 bukan UTF-8 yang sah, jadi UTF-8
 * dicoba lebih dulu.
 */
export function decodeImportText(bytes: Uint8Array): string | null {
  if (bytes[0] === 0xff && bytes[1] === 0xfe) return new TextDecoder('utf-16le').decode(bytes);
  // Buku kerja Excel selalu berisi byte nol, teks tidak
  if (bytes.includes(0)) return null;

  try {
    return new TextDecoder('utf-8', { fatal: true }).decode(bytes);
  } catch {
    // Node 24 membaca 0x80–0x9F sebagai karakter kendali yang tidak terlihat
    return new TextDecoder('windows-1252')
      .decode(bytes)
      .replace(/[\x80-\x9f]/g, (char) => WINDOWS_1252[char.charCodeAt(0) - 0x80]);
  }
}
