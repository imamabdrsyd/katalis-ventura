'use client';

/**
 * Paragraf yang "menyala" kata demi kata mengikuti posisi scroll.
 *
 * Teksnya teks asli (bukan gambar/canvas), jadi tetap terbaca crawler & pembaca
 * layar; yang dianimasikan hanya opacity. Dengan reduced motion, paragraf
 * tampil penuh sejak awal.
 */

import { useRef } from 'react';
import {
  motion,
  useScroll,
  useTransform,
  type MotionValue,
} from 'framer-motion';
import { useSafeReducedMotion } from './useSafeReducedMotion';
import { displaySerif } from './fonts';
import { splitEmphasisWords, type EmphasisWord } from './emphasis';

interface ScrollRevealTextProps {
  text: string;
  className?: string;
}

export function ScrollRevealText({ text, className = '' }: ScrollRevealTextProps) {
  const ref = useRef<HTMLParagraphElement>(null);
  const reduce = useSafeReducedMotion();
  const words = splitEmphasisWords(text.replace(/\n/g, ' '));

  // Mulai menyala saat paragraf masuk 15% dari bawah layar, selesai saat
  // ujungnya mencapai 40% dari atas — pembaca selalu membaca bagian yang terang.
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 0.85', 'end 0.4'] });

  return (
    <p ref={ref} className={className}>
      {words.map((word, index) =>
        reduce ? (
          <StaticWord key={index} word={word} />
        ) : (
          <RevealWord
            key={index}
            word={word}
            progress={scrollYProgress}
            range={[index / words.length, (index + 1) / words.length]}
          />
        )
      )}
    </p>
  );
}

function wordClass(word: EmphasisWord) {
  return word.em ? `${displaySerif.className} italic font-normal` : '';
}

function StaticWord({ word }: { word: EmphasisWord }) {
  return (
    <>
      {word.gapBefore && ' '}
      <span className={wordClass(word)}>{word.text}</span>
    </>
  );
}

function RevealWord({
  word,
  progress,
  range,
}: {
  word: EmphasisWord;
  progress: MotionValue<number>;
  range: [number, number];
}) {
  const opacity = useTransform(progress, range, [0.14, 1]);
  return (
    <>
      {word.gapBefore && ' '}
      <motion.span style={{ opacity }} className={wordClass(word)}>
        {word.text}
      </motion.span>
    </>
  );
}
