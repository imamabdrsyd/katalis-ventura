import { Instrument_Serif } from 'next/font/google';

/**
 * Serif display untuk penekanan di template portofolio (`*kata*` di judul).
 *
 * Hanya dimuat oleh template ini — dashboard & landing SaaS tetap memakai
 * Plus Jakarta Sans dari `app/layout.tsx`. Penekanan lewat ganti rupa huruf
 * adalah pengganti gradient text yang dilarang di design system (§7.1).
 */
export const displaySerif = Instrument_Serif({
  subsets: ['latin'],
  weight: '400',
  style: ['normal', 'italic'],
  display: 'swap',
});
