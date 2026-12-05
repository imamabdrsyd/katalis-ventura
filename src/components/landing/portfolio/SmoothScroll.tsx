'use client';

/**
 * Smooth scroll berinersia (Lenis) khusus template portofolio.
 *
 * Dipasang sebagai komponen tanpa elemen — Lenis menggerakkan scroll NATIVE
 * window, jadi `position: sticky`, `useScroll` framer-motion, dan link jangkar
 * tetap bekerja seperti biasa. Tidak dipasang sama sekali bila pengunjung
 * memilih reduced motion.
 */

import { useEffect } from 'react';
import Lenis from 'lenis';
import { useSafeReducedMotion } from './useSafeReducedMotion';

export function SmoothScroll() {
  const reduce = useSafeReducedMotion();

  useEffect(() => {
    if (reduce) return;
    const lenis = new Lenis({ autoRaf: true, lerp: 0.1, anchors: true });
    return () => lenis.destroy();
  }, [reduce]);

  return null;
}
