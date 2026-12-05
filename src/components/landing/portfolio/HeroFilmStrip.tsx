'use client';

/**
 * Deretan foto bisnis portofolio di bawah judul hero.
 *
 * Saat halaman dimuat, tiap foto "terbuka" dari bawah (clip-path) berurutan
 * setelah judul selesai; saat hero di-scroll keluar, deretannya bergeser ke
 * kiri lebih cepat dari scroll — memberi kesan kedalaman.
 */

import Image from 'next/image';
import { motion, type MotionValue, type Variants } from 'framer-motion';
import { isSafeHref } from '@/lib/site/inlineMarkup';
import type { Locale, PortfolioVenture } from '@/lib/site/types';
import { canOptimizeImage, initials } from './media';

const strip: Variants = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.09, delayChildren: 0.75 } },
};

const tile: Variants = {
  hidden: { clipPath: 'inset(100% 0% 0% 0% round 20px)', y: 40 },
  visible: {
    clipPath: 'inset(0% 0% 0% 0% round 20px)',
    y: 0,
    transition: { duration: 1.1, ease: [0.16, 1, 0.3, 1] },
  },
};

interface HeroFilmStripProps {
  items: PortfolioVenture[];
  lang: Locale;
  x: MotionValue<string>;
}

export function HeroFilmStrip({ items, lang, x }: HeroFilmStripProps) {
  if (items.length === 0) return null;

  return (
    <motion.div style={{ x }} className="will-change-transform">
      <motion.ul
        initial="hidden"
        animate="visible"
        variants={strip}
        className="flex gap-3 md:gap-5 pl-6 md:pl-[max(1.5rem,calc((100vw-72rem)/2+1.5rem))]"
      >
        {items.map((venture, index) => {
          const href = venture.href && isSafeHref(venture.href) ? venture.href : '';
          const body = (
            <>
              {venture.image ? (
                <Image
                  src={venture.image}
                  alt=""
                  fill
                  sizes="(min-width: 1024px) 18vw, (min-width: 640px) 30vw, 44vw"
                  priority={index < 3}
                  unoptimized={!canOptimizeImage(venture.image)}
                  className="object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                />
              ) : venture.logo ? (
                <div className="absolute inset-0 flex items-center justify-center px-8 pt-8 pb-20">
                  <div className="relative h-full w-full">
                    <Image
                      src={venture.logo}
                      alt=""
                      fill
                      sizes="160px"
                      unoptimized={!canOptimizeImage(venture.logo)}
                      className="object-contain"
                    />
                  </div>
                </div>
              ) : (
                <span className="absolute inset-0 flex items-center justify-center text-4xl font-bold text-gray-400 dark:text-gray-600">
                  {initials(venture.name)}
                </span>
              )}
              {/* Scrim fungsional hanya di atas FOTO — menjaga nama tetap terbaca.
                  Tile logo berlatar terang, jadi teksnya cukup gelap tanpa scrim. */}
              {venture.image && (
                <span className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-black/70 to-transparent" />
              )}
              <span className="absolute left-4 right-4 bottom-4 text-left">
                <span
                  className={`block text-[11px] font-medium uppercase tracking-[0.14em] ${
                    venture.image ? 'text-white/70' : 'text-gray-500 dark:text-gray-400'
                  }`}
                >
                  {venture.sector[lang]}
                </span>
                <span
                  className={`block text-base md:text-lg font-semibold truncate ${
                    venture.image ? 'text-white' : 'text-gray-900 dark:text-gray-100'
                  }`}
                >
                  {venture.name}
                </span>
              </span>
            </>
          );

          return (
            <motion.li
              key={venture.key}
              variants={tile}
              className={`group relative shrink-0 w-[44vw] sm:w-[30vw] lg:w-[18vw] aspect-[3/4] overflow-hidden rounded-[20px] bg-gray-100 dark:bg-gray-900 ${
                index % 2 === 1 ? 'mt-10 md:mt-14' : ''
              }`}
            >
              {href ? (
                <a
                  href={href}
                  {...(href.startsWith('http') ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
                  aria-label={venture.name}
                  className="absolute inset-0 block cursor-pointer"
                >
                  {body}
                </a>
              ) : (
                body
              )}
            </motion.li>
          );
        })}
      </motion.ul>
    </motion.div>
  );
}
