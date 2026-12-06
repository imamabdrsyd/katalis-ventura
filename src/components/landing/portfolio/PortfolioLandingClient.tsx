'use client';

/**
 * Renderer template halaman depan "Portofolio" — etalase bisnis yang dibangun
 * & dijalankan Katalis Ventura, bukan halaman produk SaaS.
 *
 * Isinya sepenuhnya dari Site CMS (`content.portfolio`), dirender saat admin
 * memilih template ini di /admin/landing. Footer dipakai bersama template SaaS
 * (`LandingFooter`) karena memuat link legal yang diverifikasi Google.
 *
 * Motion di sini SENGAJA lebih ekspresif dari landing SaaS (permintaan user,
 * Des 2026): judul kinetik, kartu bertumpuk, rel mendatar, marquee berkecepatan
 * scroll, dan smooth scroll Lenis. Aturan yang tetap berlaku — lihat
 * DESIGN_SYSTEM.md §8.6:
 *   - setiap gerak membawa isi (bisnis, langkah, angka), bukan dekorasi;
 *   - semuanya mati/diam untuk `prefers-reduced-motion` (MotionConfig +
 *     `useSafeReducedMotion`);
 *   - larangan anti-slop §7.1 tetap: tanpa gradient text, blob, glow, kaca.
 */

import { useRef, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import {
  MotionConfig,
  motion,
  useMotionValueEvent,
  useScroll,
  useSpring,
  useTransform,
  type Variants,
} from 'framer-motion';
import { ArrowDown, ArrowRight } from 'lucide-react';
import { ThemeToggle } from '@/components/ui/ThemeToggle';
import { LandingFooter } from '@/components/landing/LandingFooter';
import { useLandingLang } from '@/components/landing/useLandingLang';
import { hasLivePortfolioTarget } from '@/lib/site/landingNav';
import { isSafeHref } from '@/lib/site/inlineMarkup';
import {
  PORTFOLIO_SECTION_ANCHOR,
  type LandingContent,
  type LocalizedText,
  type SiteCta,
} from '@/lib/site/types';
import { KineticTitle } from './KineticTitle';
import { HeroFilmStrip } from './HeroFilmStrip';
import { ScrollRevealText } from './ScrollRevealText';
import { VentureStack } from './VentureStack';
import { ApproachRail } from './ApproachRail';
import { CountUpStat } from './CountUpStat';
import { TiltShowcase } from './TiltShowcase';
import { VelocityMarquee } from './VelocityMarquee';
import { SmoothScroll } from './SmoothScroll';

const EASE = [0.22, 1, 0.36, 1] as const;

const fadeUp: Variants = {
  hidden: { opacity: 0, y: 24 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.7, ease: EASE } },
};

const stagger: Variants = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.1 } },
};

export default function PortfolioLandingClient({ content }: { content: LandingContent }) {
  const { lang, switchLang } = useLandingLang();
  const portfolio = content.portfolio;
  const { nav, hero, sections, closing } = portfolio;
  const tx = (value: LocalizedText) => value[lang];

  // ── Navbar: transparan di atas, padat setelah scroll, sembunyi saat turun ──
  const { scrollY, scrollYProgress } = useScroll();
  const [scrolled, setScrolled] = useState(false);
  const [navHidden, setNavHidden] = useState(false);
  useMotionValueEvent(scrollY, 'change', (current) => {
    const previous = scrollY.getPrevious() ?? 0;
    setScrolled(current > 24);
    setNavHidden(current > 320 && current > previous);
  });
  const progress = useSpring(scrollYProgress, { stiffness: 140, damping: 30, restDelta: 0.001 });

  // ── Hero: judul naik & memudar, deretan foto bergeser saat hero ditinggalkan ──
  const heroRef = useRef<HTMLElement>(null);
  const { scrollYProgress: heroProgress } = useScroll({
    target: heroRef,
    offset: ['start start', 'end start'],
  });
  const heroTextY = useTransform(heroProgress, [0, 1], [0, -140]);
  const heroTextOpacity = useTransform(heroProgress, [0, 0.75], [1, 0]);
  const stripX = useTransform(heroProgress, [0, 1], ['0%', '-22%']);

  const navItems = nav.items.filter(
    (item) => item.visible && hasLivePortfolioTarget(portfolio, item.href)
  );
  const ventures = sections.ventures.visible ? sections.ventures.items : [];

  return (
    <MotionConfig reducedMotion="user">
      <SmoothScroll />
      <div className="min-h-screen bg-white dark:bg-gray-950 text-gray-900 dark:text-gray-100 flex flex-col antialiased">
        {/* Progres baca — satu-satunya aksen warna brand yang selalu tampil. */}
        <motion.div
          aria-hidden
          style={{ scaleX: progress }}
          className="fixed inset-x-0 top-0 z-[60] h-0.5 origin-left bg-primary-500"
        />

        {/* ───────── Navbar ───────── */}
        <motion.header
          animate={{ y: navHidden ? '-110%' : '0%' }}
          transition={{ duration: 0.35, ease: EASE }}
          className={`fixed inset-x-0 top-0 z-50 transition-colors duration-300 ${
            scrolled
              ? 'bg-white/85 dark:bg-gray-950/85 backdrop-blur-md border-b border-gray-200 dark:border-gray-800'
              : 'bg-transparent border-b border-transparent'
          }`}
        >
          <nav className="container mx-auto px-6 max-w-6xl h-16 md:h-[72px] flex items-center justify-between gap-6">
            <Link href="/" aria-label="AXION" className="shrink-0">
              <Image
                src="/images/axion.png"
                alt="AXION"
                width={104}
                height={34}
                priority
                className="h-8 w-auto object-contain dark:hidden"
              />
              <Image
                src="/images/axion-dark.png"
                alt="AXION"
                width={104}
                height={34}
                priority
                className="h-8 w-auto object-contain hidden dark:block"
              />
            </Link>

            <div className="flex items-center gap-5 md:gap-8">
              <div className="hidden md:flex items-center gap-7">
                {navItems.map((item) => (
                  <a
                    key={item.key}
                    href={item.href}
                    className="text-sm font-medium text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-100 transition-colors"
                  >
                    {tx(item.label)}
                  </a>
                ))}
              </div>
              <span className="hidden md:block w-px h-5 bg-gray-200 dark:bg-gray-800" />
              <ThemeToggle />
              <PillLink cta={nav.cta} lang={lang} size="sm" />
            </div>
          </nav>
        </motion.header>

        <main className="flex-1">
          {/* ───────── Hero ───────── */}
          <section
            ref={heroRef}
            className="relative min-h-[100svh] pt-28 md:pt-32 pb-14 md:pb-16 flex flex-col justify-between gap-12 overflow-hidden"
          >
            <EditorialGrid />

            <motion.div
              style={{ y: heroTextY, opacity: heroTextOpacity }}
              className="relative container mx-auto px-6 max-w-6xl"
            >
              <motion.p
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, ease: EASE }}
                className="flex items-center gap-3 text-xs font-semibold tracking-[0.18em] uppercase text-gray-500 dark:text-gray-400 mb-6 md:mb-8"
              >
                <motion.span
                  aria-hidden
                  initial={{ scaleX: 0 }}
                  animate={{ scaleX: 1 }}
                  transition={{ duration: 0.9, delay: 0.2, ease: EASE }}
                  className="block h-px w-10 origin-left bg-gray-400 dark:bg-gray-600"
                />
                {tx(hero.eyebrow)}
              </motion.p>

              <KineticTitle
                text={tx(hero.title)}
                className="text-[clamp(2.75rem,7.4vw,7.5rem)] font-bold leading-[0.95] tracking-[-0.045em] mb-8 md:mb-10"
              />

              <motion.div
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.7, delay: 0.9, ease: EASE }}
                className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-8"
              >
                <p className="text-base md:text-lg text-gray-600 dark:text-gray-400 max-w-xl leading-relaxed">
                  {tx(hero.subtitle)}
                </p>
                <div className="flex flex-wrap items-center gap-5 shrink-0">
                  {hasLivePortfolioTarget(portfolio, hero.primaryCta.href) && (
                    <PillLink cta={hero.primaryCta} lang={lang} icon="down" />
                  )}
                  {hasLivePortfolioTarget(portfolio, hero.secondaryCta.href) &&
                    isSafeHref(hero.secondaryCta.href) && (
                      <a
                        href={hero.secondaryCta.href}
                        className="group inline-flex items-center gap-1.5 text-sm font-semibold text-gray-700 dark:text-gray-300 hover:text-gray-900 dark:hover:text-gray-100 transition-colors cursor-pointer"
                      >
                        {tx(hero.secondaryCta.label)}
                        <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                      </a>
                    )}
                </div>
              </motion.div>
            </motion.div>

            <HeroFilmStrip items={ventures} lang={lang} x={stripX} />
          </section>

          {/* ───────── Section bergilir sesuai sectionOrder ───────── */}
          {portfolio.sectionOrder.map((key) => {
            const anchor = PORTFOLIO_SECTION_ANCHOR[key];

            if (key === 'manifesto') {
              const section = sections.manifesto;
              if (!section.visible) return null;
              return (
                <section key={key} id={anchor} className="py-28 md:py-44">
                  <div className="container mx-auto px-6 max-w-5xl">
                    <Eyebrow>{tx(section.eyebrow)}</Eyebrow>
                    <ScrollRevealText
                      text={tx(section.statement)}
                      className="text-[clamp(1.75rem,4.4vw,3.9rem)] font-semibold leading-[1.1] tracking-[-0.025em] text-gray-900 dark:text-gray-100"
                    />
                  </div>
                </section>
              );
            }

            if (key === 'ventures') {
              const section = sections.ventures;
              if (!section.visible) return null;
              return (
                <section key={key} id={anchor} className="pt-16 md:pt-24 pb-10">
                  <motion.div
                    initial="hidden"
                    whileInView="visible"
                    viewport={{ once: true, margin: '-80px' }}
                    variants={stagger}
                    className="container mx-auto px-6 max-w-6xl mb-6 md:mb-0 grid gap-6 lg:grid-cols-12 lg:items-end"
                  >
                    <motion.div variants={fadeUp} className="lg:col-span-7">
                      <Eyebrow>{tx(section.eyebrow)}</Eyebrow>
                      <h2 className="text-4xl md:text-6xl font-bold leading-[1] tracking-[-0.035em]">
                        {tx(section.title)}
                      </h2>
                    </motion.div>
                    <motion.p
                      variants={fadeUp}
                      className="lg:col-span-5 text-base md:text-lg text-gray-600 dark:text-gray-400 leading-relaxed"
                    >
                      {tx(section.lead)}
                    </motion.p>
                  </motion.div>
                  <VentureStack items={section.items} lang={lang} />
                </section>
              );
            }

            if (key === 'approach') {
              const section = sections.approach;
              if (!section.visible) return null;
              return (
                <ApproachRail
                  key={key}
                  id={anchor}
                  eyebrow={tx(section.eyebrow)}
                  title={tx(section.title)}
                  lead={tx(section.lead)}
                  steps={section.steps}
                  lang={lang}
                />
              );
            }

            if (key === 'numbers') {
              const section = sections.numbers;
              if (!section.visible || section.items.length === 0) return null;
              return (
                <section key={key} id={anchor} className="py-24 md:py-36">
                  <div className="container mx-auto px-6 max-w-6xl">
                    <Eyebrow>{tx(section.eyebrow)}</Eyebrow>
                    <motion.dl
                      initial="hidden"
                      whileInView="visible"
                      viewport={{ once: true, margin: '-80px' }}
                      variants={stagger}
                      className="grid grid-cols-2 lg:grid-cols-4 border-t border-gray-200 dark:border-gray-800"
                    >
                      {section.items.map((stat, index) => (
                        <motion.div
                          key={`${stat.value}-${index}`}
                          variants={fadeUp}
                          className={`flex flex-col-reverse gap-3 pt-8 pb-4 pr-4 ${
                            index % 2 === 1 ? 'pl-6 border-l border-gray-200 dark:border-gray-800' : ''
                          } ${index > 0 && index % 2 === 0 ? 'lg:pl-6 lg:border-l lg:border-gray-200 lg:dark:border-gray-800' : ''}`}
                        >
                          <dt className="text-[11px] font-medium tracking-[0.14em] uppercase text-gray-500 dark:text-gray-400">
                            {tx(stat.label)}
                          </dt>
                          <dd>
                            <CountUpStat
                              value={stat.value}
                              className="block text-[clamp(3rem,7.5vw,6.5rem)] font-bold leading-none tracking-[-0.045em] tabular-nums text-gray-900 dark:text-gray-100"
                            />
                          </dd>
                        </motion.div>
                      ))}
                    </motion.dl>
                  </div>
                </section>
              );
            }

            // platform
            const section = sections.platform;
            if (!section.visible) return null;
            return (
              <section
                key={key}
                id={anchor}
                className="py-24 md:py-36 bg-gray-50 dark:bg-gray-900/40 border-y border-gray-200 dark:border-gray-800 overflow-hidden"
              >
                <motion.div
                  initial="hidden"
                  whileInView="visible"
                  viewport={{ once: true, margin: '-80px' }}
                  variants={stagger}
                  className="container mx-auto px-6 max-w-3xl text-center mb-14 md:mb-20"
                >
                  <motion.div variants={fadeUp}>
                    <Eyebrow>{tx(section.eyebrow)}</Eyebrow>
                  </motion.div>
                  <motion.h2
                    variants={fadeUp}
                    className="text-3xl md:text-5xl font-bold leading-[1.04] tracking-[-0.03em] mb-6"
                  >
                    {tx(section.title)}
                  </motion.h2>
                  <motion.p
                    variants={fadeUp}
                    className="text-base md:text-lg text-gray-600 dark:text-gray-400 leading-relaxed mb-9"
                  >
                    {tx(section.lead)}
                  </motion.p>
                  <motion.div variants={fadeUp}>
                    <PillLink cta={section.cta} lang={lang} />
                  </motion.div>
                </motion.div>
                <div className="px-4 md:px-6">
                  <TiltShowcase imageLight={section.imageLight} imageDark={section.imageDark} />
                </div>
              </section>
            );
          })}

          {/* ───────── Closing ───────── */}
          {closing.visible && (
            <section className="bg-gray-950 text-white pt-20 md:pt-28 pb-24 md:pb-32 overflow-hidden">
              <VelocityMarquee text={tx(closing.marquee)} />
              <motion.div
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true, margin: '-80px' }}
                variants={stagger}
                className="container mx-auto px-6 max-w-3xl text-center mt-16 md:mt-24"
              >
                <motion.h2
                  variants={fadeUp}
                  className="text-3xl md:text-5xl font-bold leading-[1.05] tracking-[-0.03em] mb-6"
                >
                  {tx(closing.title)}
                </motion.h2>
                <motion.p
                  variants={fadeUp}
                  className="text-base md:text-lg text-gray-400 leading-relaxed mb-10"
                >
                  {tx(closing.lead)}
                </motion.p>
                <motion.div variants={fadeUp}>
                  {isSafeHref(closing.cta.href) && (
                    <a
                      href={closing.cta.href}
                      className="group inline-flex items-center gap-2 px-8 py-4 rounded-full bg-white text-gray-900 text-base font-semibold hover:bg-primary-500 hover:text-white transition-colors cursor-pointer"
                    >
                      {tx(closing.cta.label)}
                      <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                    </a>
                  )}
                </motion.div>
              </motion.div>
            </section>
          )}
        </main>

        <LandingFooter footer={content.footer} lang={lang} onSwitchLang={switchLang} />
      </div>
    </MotionConfig>
  );
}

function Eyebrow({ children }: { children: React.ReactNode }) {
  return (
    <p className="text-xs font-semibold tracking-[0.18em] uppercase text-gray-500 dark:text-gray-400 mb-6">
      {children}
    </p>
  );
}

/**
 * Tombol pill landing (pola §8.5.4): netral saat diam, aksen brand saat hover.
 * Href yang tidak lolos saringan tidak dirender sama sekali.
 */
function PillLink({
  cta,
  lang,
  size = 'md',
  icon = 'right',
}: {
  cta: SiteCta;
  lang: 'id' | 'en';
  size?: 'sm' | 'md';
  icon?: 'right' | 'down' | 'none';
}) {
  if (!isSafeHref(cta.href)) return null;
  const Icon = icon === 'down' ? ArrowDown : icon === 'right' ? ArrowRight : null;
  const sizing = size === 'sm' ? 'px-4 py-2 text-sm' : 'px-6 py-3 text-sm';

  return (
    <a
      href={cta.href}
      className={`group inline-flex items-center gap-2 rounded-full bg-gray-900 text-white font-semibold hover:bg-primary-600 dark:bg-white dark:text-gray-900 dark:hover:bg-primary-500 dark:hover:text-white transition-colors cursor-pointer ${sizing}`}
    >
      {cta.label[lang]}
      {Icon && size === 'md' && (
        <Icon
          className={`h-4 w-4 transition-transform ${
            icon === 'down' ? 'group-hover:translate-y-0.5' : 'group-hover:translate-x-1'
          }`}
        />
      )}
    </a>
  );
}

/**
 * Grid editorial yang memudar masuk saat dimuat. Kotaknya 60px — separuh grid
 * hero SaaS (120px) agar lebih rapat; garis sedikit ditipiskan supaya jumlah
 * garis yang dua kali lipat tidak membuat latar terasa ramai.
 */
function EditorialGrid() {
  const mask = 'radial-gradient(ellipse 80% 65% at 50% 25%, black 25%, transparent 78%)';
  return (
    <motion.div
      aria-hidden
      initial={{ opacity: 0, scale: 1.06 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 1.8, ease: EASE }}
      className="pointer-events-none absolute inset-0"
    >
      <div
        className="absolute inset-0 dark:hidden"
        style={{
          backgroundImage:
            'linear-gradient(to right, rgba(0,0,0,0.045) 1px, transparent 1px), linear-gradient(to bottom, rgba(0,0,0,0.045) 1px, transparent 1px)',
          backgroundSize: '60px 60px',
          maskImage: mask,
          WebkitMaskImage: mask,
        }}
      />
      <div
        className="absolute inset-0 hidden dark:block"
        style={{
          backgroundImage:
            'linear-gradient(to right, rgba(255,255,255,0.04) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.04) 1px, transparent 1px)',
          backgroundSize: '60px 60px',
          maskImage: mask,
          WebkitMaskImage: mask,
        }}
      />
    </motion.div>
  );
}
