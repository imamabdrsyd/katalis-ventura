'use client';

/**
 * Tangkapan layar AXION yang awalnya rebah (miring ke belakang) lalu tegak
 * mengikuti scroll — memperlihatkan produk yang dipakai semua bisnis portofolio.
 */

import { useRef } from 'react';
import Image from 'next/image';
import { motion, useScroll, useTransform } from 'framer-motion';
import { useSafeReducedMotion } from './useSafeReducedMotion';
import { canOptimizeImage } from './media';

export function TiltShowcase({ imageLight, imageDark }: { imageLight: string; imageDark: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useSafeReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'center center'] });

  const rotateX = useTransform(scrollYProgress, [0, 1], [32, 0]);
  const scale = useTransform(scrollYProgress, [0, 1], [0.86, 1]);
  const y = useTransform(scrollYProgress, [0, 1], [60, 0]);

  return (
    <div ref={ref} style={{ perspective: 1400 }} className="mx-auto max-w-5xl">
      <motion.div
        style={reduce ? undefined : { rotateX, scale, y, transformOrigin: 'center bottom' }}
        className="rounded-2xl overflow-hidden border border-gray-200 dark:border-gray-800 shadow-[0_30px_80px_-24px_rgba(0,0,0,0.35)] dark:shadow-[0_30px_80px_-24px_rgba(0,0,0,0.85)] bg-white dark:bg-gray-900"
      >
        <Image
          src={imageLight}
          alt="AXION dashboard"
          width={2880}
          height={1794}
          sizes="(min-width: 1024px) 64rem, 100vw"
          unoptimized={!canOptimizeImage(imageLight)}
          className="w-full h-auto block dark:hidden"
        />
        <Image
          src={imageDark}
          alt="AXION dashboard"
          width={2880}
          height={1794}
          sizes="(min-width: 1024px) 64rem, 100vw"
          unoptimized={!canOptimizeImage(imageDark)}
          className="w-full h-auto hidden dark:block"
        />
      </motion.div>
    </div>
  );
}
