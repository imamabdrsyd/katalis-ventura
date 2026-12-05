'use client';

/**
 * Judul hero yang muncul huruf demi huruf dari balik "masker" tiap baris.
 *
 * Pembaca layar mendengar judul utuh lewat `aria-label`; ratusan `<span>` per
 * huruf disembunyikan dari mereka (`aria-hidden`), kalau tidak judulnya dieja.
 * Tiap kata dibungkus `whitespace-nowrap` supaya pemenggalan baris tetap per
 * kata — tanpa itu browser bebas memotong di tengah kata karena setiap huruf
 * adalah elemen inline-block sendiri.
 */

import { motion, type Variants } from 'framer-motion';
import { useSafeReducedMotion } from './useSafeReducedMotion';
import { displaySerif } from './fonts';
import { splitEmphasisLines, stripEmphasis } from './emphasis';

const EASE_OUT_EXPO = [0.16, 1, 0.3, 1] as const;

const container: Variants = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.022, delayChildren: 0.15 } },
};

const char: Variants = {
  hidden: { y: '112%', rotate: 8 },
  visible: { y: '0%', rotate: 0, transition: { duration: 0.95, ease: EASE_OUT_EXPO } },
};

const charReduced: Variants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { duration: 0.4 } },
};

interface KineticTitleProps {
  text: string;
  className?: string;
}

export function KineticTitle({ text, className = '' }: KineticTitleProps) {
  const reduce = useSafeReducedMotion();
  const lines = splitEmphasisLines(text);
  const variants = reduce ? charReduced : char;

  return (
    <motion.h1
      initial="hidden"
      animate="visible"
      variants={container}
      aria-label={stripEmphasis(text)}
      className={className}
    >
      {lines.map((words, lineIndex) => (
        // pb/-mb memberi ruang ekor huruf (g, y, italic) yang terpotong masker.
        <span key={lineIndex} aria-hidden className="block overflow-hidden pb-[0.14em] -mb-[0.14em]">
          {words.map((word, wordIndex) => (
            <span key={wordIndex}>
              {word.gapBefore && ' '}
              <span
                className={`inline-block whitespace-nowrap ${
                  word.em ? `${displaySerif.className} italic font-normal tracking-[-0.01em]` : ''
                } ${
                  // Tanda baca yang menempel ke kata miring: tarik sedikit ke kiri,
                  // menutup celah dari kemiringan glyph serif.
                  !word.gapBefore && wordIndex > 0 && words[wordIndex - 1].em && !word.em
                    ? '-ml-[0.05em]'
                    : ''
                }`}
              >
                {Array.from(word.text).map((letter, letterIndex) => (
                  <motion.span
                    key={letterIndex}
                    variants={variants}
                    className="inline-block origin-bottom-left will-change-transform"
                  >
                    {letter}
                  </motion.span>
                ))}
              </span>
            </span>
          ))}
        </span>
      ))}
    </motion.h1>
  );
}
