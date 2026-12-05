/**
 * Pemecah teks judul template portofolio.
 *
 * Judul & manifesto boleh memuat `*kata*` untuk penekanan miring-serif, dan
 * baris baru untuk memecah judul. Sengaja BUKAN `parseInlineMarkup`: yang
 * dibutuhkan di sini cuma satu bentuk, dan hasilnya harus bisa dipecah per kata
 * / per huruf untuk animasi — link atau tebal di tengah judul raksasa tidak
 * punya arti di desain ini.
 *
 * Bintang yang tidak berpasangan dibiarkan sebagai teks biasa, supaya salah
 * ketik di /admin tidak menelan sisa kalimat.
 */

export interface EmphasisWord {
  text: string;
  em: boolean;
  /**
   * Ada spasi sebelum kata ini di teks asli. `false` untuk tanda baca yang
   * menempel ke penekanan — "*bertahan*." harus tampil "bertahan." bukan
   * "bertahan ." — dan untuk kata pertama baris.
   */
  gapBefore: boolean;
}

/** Satu baris → daftar kata, masing-masing tahu apakah ia ditekankan. */
export function splitEmphasisWords(line: string): EmphasisWord[] {
  const words: EmphasisWord[] = [];
  const pattern = /\*([^*\n]+)\*/g;
  let cursor = 0;
  let match: RegExpExecArray | null;
  // Apakah karakter terakhir yang sudah diproses adalah spasi (atau awal baris).
  let pendingGap = false;

  const push = (chunk: string, em: boolean) => {
    // Pecah dengan mempertahankan spasi supaya tahu kata mana yang menempel.
    for (const part of chunk.split(/(\s+)/)) {
      if (!part) continue;
      if (/^\s+$/.test(part)) {
        pendingGap = true;
        continue;
      }
      words.push({ text: part, em, gapBefore: words.length > 0 && pendingGap });
      pendingGap = false;
    }
  };

  while ((match = pattern.exec(line)) !== null) {
    push(line.slice(cursor, match.index), false);
    push(match[1], true);
    cursor = match.index + match[0].length;
  }
  push(line.slice(cursor), false);

  return words;
}

/** Teks penuh → baris → kata. Baris kosong dibuang. */
export function splitEmphasisLines(text: string): EmphasisWord[][] {
  return text
    .split('\n')
    .map((line) => splitEmphasisWords(line))
    .filter((line) => line.length > 0);
}

/** Teks polos tanpa penanda — untuk `aria-label` & metadata. */
export function stripEmphasis(text: string): string {
  return text.replace(/\*([^*\n]+)\*/g, '$1').replace(/\s*\n\s*/g, ' ').trim();
}
