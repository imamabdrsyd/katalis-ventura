'use client';

/**
 * Teks raksasa yang terus berjalan; makin cepat pengunjung scroll, makin cepat
 * ia melaju — dan berbalik arah saat scroll ke atas.
 *
 * Loop berhenti saat elemennya di luar layar (tidak membakar frame di belakang
 * layar). Dengan reduced motion, teks tampil diam satu baris.
 */

import { useRef } from 'react';
import {
  motion,
  useAnimationFrame,
  useInView,
  useMotionValue,
  useScroll,
  useSpring,
  useTransform,
  useVelocity,
} from 'framer-motion';
import { useSafeReducedMotion } from './useSafeReducedMotion';
import { Asterisk } from 'lucide-react';
import { displaySerif } from './fonts';

/** Bungkus nilai ke rentang [min, max) — membuat pita teks tampak tak berujung. */
function wrap(min: number, max: number, value: number): number {
  const range = max - min;
  return ((((value - min) % range) + range) % range) + min;
}

const COPIES = 4;

export function VelocityMarquee({ text, baseVelocity = -3 }: { text: string; baseVelocity?: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useSafeReducedMotion();
  const inView = useInView(ref, { margin: '20% 0px 20% 0px' });

  const baseX = useMotionValue(0);
  const { scrollY } = useScroll();
  const scrollVelocity = useVelocity(scrollY);
  const smoothVelocity = useSpring(scrollVelocity, { damping: 50, stiffness: 400 });
  const velocityFactor = useTransform(smoothVelocity, [0, 1000], [0, 5], { clamp: false });
  // Satu salinan = 100/COPIES persen lebar pita; geser dalam rentang satu salinan.
  const x = useTransform(baseX, (value) => `${wrap(-100 / COPIES, 0, value)}%`);
  const direction = useRef(1);

  useAnimationFrame((_, delta) => {
    if (reduce || !inView) return;
    let moveBy = direction.current * baseVelocity * (delta / 1000);
    const factor = velocityFactor.get();
    if (factor < 0) direction.current = -1;
    else if (factor > 0) direction.current = 1;
    moveBy += direction.current * moveBy * factor;
    baseX.set(baseX.get() + moveBy);
  });

  const item = (copy: number) => (
    <span key={copy} aria-hidden={copy > 0} className="flex shrink-0 items-center gap-[0.35em] pr-[0.35em]">
      <span>{text}</span>
      <Asterisk className="h-[0.55em] w-[0.55em] shrink-0 text-gray-600" strokeWidth={2.5} />
      <span className={`${displaySerif.className} italic font-normal text-gray-500`}>{text}</span>
      <Asterisk className="h-[0.55em] w-[0.55em] shrink-0 text-gray-600" strokeWidth={2.5} />
    </span>
  );

  return (
    <div
      ref={ref}
      className="overflow-hidden whitespace-nowrap py-[0.12em] text-[clamp(3.5rem,11vw,10rem)] font-bold leading-[1.05] tracking-[-0.04em] select-none"
    >
      {reduce ? (
        <div className="flex">{item(0)}</div>
      ) : (
        <motion.div style={{ x }} className="flex w-max will-change-transform">
          {Array.from({ length: COPIES }, (_, copy) => item(copy))}
        </motion.div>
      )}
    </div>
  );
}
