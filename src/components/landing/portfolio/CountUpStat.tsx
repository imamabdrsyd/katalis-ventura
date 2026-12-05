'use client';

/**
 * Angka statistik yang menghitung naik saat masuk layar.
 *
 * HTML dari server memuat nilai AKHIR (terbaca crawler & tanpa JS). Setelah
 * mount — selama elemennya belum terlihat — teks diganti 0, lalu dihitung naik
 * begitu terlihat. Nilai bebas dari CMS ('120+', '100%', 'Rp2,5M') dipecah jadi
 * awalan + angka + akhiran; yang tidak punya angka ditampilkan apa adanya.
 */

import { useEffect, useRef } from 'react';
import { animate, useInView } from 'framer-motion';
import { useSafeReducedMotion } from './useSafeReducedMotion';

interface ParsedValue {
  prefix: string;
  target: number;
  suffix: string;
  grouped: boolean;
}

function parseValue(value: string): ParsedValue | null {
  const match = value.match(/^(\D*?)(\d[\d.,]*)(.*)$/);
  if (!match) return null;
  const [, prefix, digits, suffix] = match;
  // Pemisah ribuan gaya Indonesia (1.200) atau gaya Inggris (1,200) — dua-duanya
  // dibaca sebagai angka bulat. Desimal sengaja tidak didukung: angka statistik
  // halaman depan praktis selalu bulat.
  const target = Number(digits.replace(/[.,]/g, ''));
  if (!Number.isFinite(target)) return null;
  return { prefix, target, suffix, grouped: /[.,]/.test(digits) };
}

function format(parsed: ParsedValue, current: number): string {
  const rounded = Math.round(current);
  const body = parsed.grouped ? rounded.toLocaleString('id-ID') : String(rounded);
  return `${parsed.prefix}${body}${parsed.suffix}`;
}

export function CountUpStat({ value, className = '' }: { value: string; className?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const reduce = useSafeReducedMotion();
  const inView = useInView(ref, { once: true, margin: '0px 0px -12% 0px' });
  const primed = useRef(false);

  useEffect(() => {
    const node = ref.current;
    const parsed = parseValue(value);
    if (!node || !parsed || reduce) return;

    if (!inView) {
      if (!primed.current) {
        node.textContent = format(parsed, 0);
        primed.current = true;
      }
      return;
    }

    const controls = animate(0, parsed.target, {
      duration: 1.8,
      ease: [0.16, 1, 0.3, 1],
      onUpdate: (latest) => {
        node.textContent = format(parsed, latest);
      },
    });
    return () => controls.stop();
  }, [inView, reduce, value]);

  return (
    <span ref={ref} className={className}>
      {value}
    </span>
  );
}
