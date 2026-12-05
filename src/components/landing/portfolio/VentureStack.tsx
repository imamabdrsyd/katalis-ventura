'use client';

/**
 * Kartu bisnis portofolio yang saling menumpuk saat di-scroll.
 *
 * Tiap kartu `sticky` di tengah layar; kartu berikutnya naik menutupinya,
 * sementara kartu di belakang mengecil & meredup. Hasilnya satu bisnis per
 * layar — pengunjung membaca satu cerita penuh sebelum pindah ke berikutnya.
 *
 * Panjang scroll = jumlah kartu × tinggi layar. Dengan reduced motion, kartu
 * disusun biasa tanpa sticky/skala/zoom.
 */

import { useRef, useState } from 'react';
import Image from 'next/image';
import {
  motion,
  useMotionValue,
  useScroll,
  useSpring,
  useTransform,
  type MotionValue,
} from 'framer-motion';
import { useSafeReducedMotion } from './useSafeReducedMotion';
import { ArrowUpRight } from 'lucide-react';
import { isSafeHref } from '@/lib/site/inlineMarkup';
import type { Locale, PortfolioVenture } from '@/lib/site/types';
import { displaySerif } from './fonts';
import { canOptimizeImage, initials } from './media';

interface VentureStackProps {
  items: PortfolioVenture[];
  lang: Locale;
}

const VISIT_LABEL: Record<Locale, string> = { id: 'Kunjungi', en: 'Visit' };

type LinkProps = { target?: string; rel?: string };

export function VentureStack({ items, lang }: VentureStackProps) {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useSafeReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end end'] });

  if (items.length === 0) return null;

  if (reduce) {
    return (
      <div className="container mx-auto px-4 md:px-6 max-w-6xl flex flex-col gap-6">
        {items.map((venture, index) => (
          <VentureCardBody
            key={venture.key}
            venture={venture}
            index={index}
            total={items.length}
            lang={lang}
            className="h-auto md:h-[72vh]"
          />
        ))}
      </div>
    );
  }

  return (
    <div ref={ref} className="relative">
      {items.map((venture, index) => (
        <StackedCard
          key={venture.key}
          venture={venture}
          index={index}
          total={items.length}
          lang={lang}
          progress={scrollYProgress}
        />
      ))}
    </div>
  );
}

function StackedCard({
  venture,
  index,
  total,
  lang,
  progress,
}: {
  venture: PortfolioVenture;
  index: number;
  total: number;
  lang: Locale;
  progress: MotionValue<number>;
}) {
  const wrapperRef = useRef<HTMLDivElement>(null);
  const isLast = index === total - 1;

  // Kartu ke-i mulai mengecil begitu kartu berikutnya mulai naik. Kartu paling
  // belakang mengecil paling banyak, jadi tumpukannya membentuk tangga.
  const targetScale = 1 - (total - 1 - index) * 0.045;
  const range: [number, number] = [index / total, 1];
  const scale = useTransform(progress, range, [1, isLast ? 1 : targetScale]);
  // Peredupan dimulai sedikit lebih lambat dari skala, supaya kartu yang masih
  // di depan tidak ikut kusam sebelum kartu berikutnya benar-benar menutupinya.
  const dim = useTransform(
    progress,
    [Math.min((index + 0.6) / total, 0.99), 1],
    [0, isLast ? 0 : 0.4]
  );

  // Foto sedikit "mendekat" saat kartunya sendiri masuk layar.
  const { scrollYProgress: enter } = useScroll({
    target: wrapperRef,
    offset: ['start end', 'start start'],
  });
  const imageScale = useTransform(enter, [0, 1], [1.25, 1]);

  return (
    <div
      ref={wrapperRef}
      className="h-[100svh] sticky top-0 flex items-center justify-center px-4 md:px-6"
    >
      <motion.div
        style={{ scale, top: `calc(-4vh + ${index * 26}px)` }}
        className="relative w-full max-w-6xl origin-top"
      >
        <VentureCardBody
          venture={venture}
          index={index}
          total={total}
          lang={lang}
          imageScale={imageScale}
          className="h-[80svh] md:h-[72vh]"
        />
        {/* Peredup kartu yang tertumpuk — mengarahkan mata ke kartu teratas. */}
        <motion.div
          aria-hidden
          style={{ opacity: dim }}
          className="pointer-events-none absolute inset-0 rounded-[28px] bg-black"
        />
      </motion.div>
    </div>
  );
}

function VentureCardBody({
  venture,
  index,
  total,
  lang,
  imageScale,
  className = '',
}: {
  venture: PortfolioVenture;
  index: number;
  total: number;
  lang: Locale;
  imageScale?: MotionValue<number>;
  className?: string;
}) {
  const href = venture.href && isSafeHref(venture.href) ? venture.href : '';
  const external = href.startsWith('http');
  const linkProps: LinkProps = external ? { target: '_blank', rel: 'noopener noreferrer' } : {};
  const highlight = venture.highlight[lang];
  const meta = [venture.sector[lang], venture.city, venture.year].filter(Boolean);

  return (
    <article
      className={`relative overflow-hidden rounded-[28px] border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 flex flex-col md:grid md:grid-cols-12 ${className}`}
    >
      {/* Media: atas di mobile, kanan di desktop. */}
      <div className="relative h-[40%] md:h-full md:col-span-7 md:order-last overflow-hidden bg-gray-100 dark:bg-gray-800">
        <VentureMedia venture={venture} imageScale={imageScale} href={href} lang={lang} linkProps={linkProps} />
      </div>

      <div className="relative flex-1 md:col-span-5 p-6 md:p-10 lg:p-12 flex flex-col justify-between gap-6 min-h-0">
        <div className="flex items-center justify-between gap-4 text-xs font-medium tracking-[0.14em] uppercase text-gray-500 dark:text-gray-400">
          <span className="font-mono tabular-nums">
            {String(index + 1).padStart(2, '0')} / {String(total).padStart(2, '0')}
          </span>
          {meta.length > 0 && <span className="truncate">{meta.join(' · ')}</span>}
        </div>

        <div className="min-h-0">
          <div className="flex items-center gap-3 mb-4 md:mb-5">
            <VentureLogo venture={venture} size={44} />
          </div>
          <h3 className="text-3xl md:text-5xl lg:text-6xl font-bold leading-[0.98] tracking-[-0.03em] text-gray-900 dark:text-gray-100 mb-4 md:mb-6 break-words">
            {venture.name}
          </h3>
          {highlight && (
            <p
              className={`${displaySerif.className} italic text-xl md:text-2xl leading-snug text-gray-500 dark:text-gray-400 mb-3 md:mb-5`}
            >
              {highlight}
            </p>
          )}
          <p className="text-sm md:text-base leading-relaxed text-gray-600 dark:text-gray-400 line-clamp-4 md:line-clamp-none">
            {venture.description[lang]}
          </p>
        </div>

        {href ? (
          <a
            href={href}
            {...linkProps}
            className="group inline-flex items-center gap-2 self-start text-sm font-semibold text-gray-900 dark:text-gray-100 hover:text-primary-600 dark:hover:text-primary-400 transition-colors cursor-pointer"
          >
            {lang === 'id' ? 'Kunjungi halaman' : 'Visit page'}
            <ArrowUpRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </a>
        ) : (
          <span />
        )}
      </div>
    </article>
  );
}

function VentureMedia({
  venture,
  imageScale,
  href,
  lang,
  linkProps,
}: {
  venture: PortfolioVenture;
  imageScale?: MotionValue<number>;
  href: string;
  lang: Locale;
  linkProps: LinkProps;
}) {
  const [hovering, setHovering] = useState(false);
  const pointerX = useMotionValue(0);
  const pointerY = useMotionValue(0);
  const bubbleX = useSpring(pointerX, { stiffness: 300, damping: 28, mass: 0.6 });
  const bubbleY = useSpring(pointerY, { stiffness: 300, damping: 28, mass: 0.6 });

  const visual = venture.image ? (
    <motion.div style={{ scale: imageScale }} className="absolute inset-0">
      <Image
        src={venture.image}
        alt={venture.name}
        fill
        sizes="(min-width: 768px) 60vw, 100vw"
        unoptimized={!canOptimizeImage(venture.image)}
        className="object-cover"
      />
    </motion.div>
  ) : (
    // Tanpa foto: logo besar di panel netral, supaya kartu tetap seimbang.
    <motion.div
      style={{ scale: imageScale }}
      className="absolute inset-0 flex items-center justify-center"
    >
      <VentureLogo venture={venture} size={160} />
    </motion.div>
  );

  if (!href) return visual;

  return (
    <a
      href={href}
      {...linkProps}
      aria-label={`${VISIT_LABEL[lang]} ${venture.name}`}
      className="absolute inset-0 block cursor-pointer"
      onPointerEnter={(event) => {
        if (event.pointerType === 'mouse') setHovering(true);
      }}
      onPointerLeave={() => setHovering(false)}
      onPointerMove={(event) => {
        const rect = event.currentTarget.getBoundingClientRect();
        pointerX.set(event.clientX - rect.left);
        pointerY.set(event.clientY - rect.top);
      }}
    >
      {visual}
      {/* Gelembung "Kunjungi" yang mengikuti kursor — penanda bahwa foto bisa diklik. */}
      <motion.span
        aria-hidden
        style={{ x: bubbleX, y: bubbleY }}
        animate={{ scale: hovering ? 1 : 0, opacity: hovering ? 1 : 0 }}
        transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
        className="pointer-events-none absolute left-0 top-0 -ml-12 -mt-12 flex h-24 w-24 items-center justify-center rounded-full bg-white text-sm font-semibold text-gray-900 shadow-lg dark:bg-gray-100 dark:text-gray-900"
      >
        {VISIT_LABEL[lang]}
      </motion.span>
    </a>
  );
}

function VentureLogo({ venture, size }: { venture: PortfolioVenture; size: number }) {
  if (!venture.logo) {
    return (
      <span
        style={{ width: size, height: size, fontSize: size * 0.34 }}
        className="flex items-center justify-center rounded-2xl bg-gray-900 font-bold text-white dark:bg-gray-100 dark:text-gray-900"
      >
        {initials(venture.name)}
      </span>
    );
  }

  return (
    <span
      style={{ width: size, height: size }}
      // Plat logo sengaja putih di kedua tema: logo merek umumnya didesain di atas
      // putih, dan banyak yang hilang di latar gelap (mis. wordmark hitam).
      className="relative block overflow-hidden rounded-2xl border border-gray-200 bg-white dark:border-gray-700 dark:bg-white"
    >
      <Image
        src={venture.logo}
        alt={`Logo ${venture.name}`}
        fill
        sizes={`${size}px`}
        unoptimized={!canOptimizeImage(venture.logo)}
        className="object-contain p-1"
      />
    </span>
  );
}
