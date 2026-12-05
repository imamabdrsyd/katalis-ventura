'use client';

/**
 * Langkah "cara kami membangun" yang bergeser MENDATAR saat pengunjung scroll
 * ke bawah (section di-pin, isinya digeser ke kiri).
 *
 * Jarak geser diukur dari lebar rel sesungguhnya (ResizeObserver), bukan
 * ditebak dari jumlah langkah — lebar kartu berubah per breakpoint, dan tebakan
 * yang meleset membuat kartu terakhir tidak pernah terlihat utuh atau rel
 * berhenti di ruang kosong.
 */

import { useEffect, useRef } from 'react';
import {
  motion,
  useMotionValue,
  useScroll,
  useTransform,
} from 'framer-motion';
import { useSafeReducedMotion } from './useSafeReducedMotion';
import type { LandingFeatureItem, Locale } from '@/lib/site/types';
import { displaySerif } from './fonts';

interface ApproachRailProps {
  id?: string;
  eyebrow: string;
  title: string;
  lead: string;
  steps: LandingFeatureItem[];
  lang: Locale;
}

export function ApproachRail({ id, eyebrow, title, lead, steps, lang }: ApproachRailProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const reduce = useSafeReducedMotion();
  const distance = useMotionValue(0);

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start start', 'end end'],
  });
  const x = useTransform(() => -scrollYProgress.get() * distance.get());

  useEffect(() => {
    const track = trackRef.current;
    if (!track || reduce) return;
    const measure = () => distance.set(Math.max(0, track.scrollWidth - window.innerWidth));
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(track);
    window.addEventListener('resize', measure);
    return () => {
      observer.disconnect();
      window.removeEventListener('resize', measure);
    };
  }, [distance, reduce, steps.length]);

  const header = (
    <div className="container mx-auto px-6 max-w-6xl">
      <p className="text-xs font-semibold tracking-[0.18em] uppercase text-gray-400 mb-5">
        {eyebrow}
      </p>
      <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-6">
        <h2 className="text-3xl md:text-5xl font-bold leading-[1.02] tracking-[-0.025em] max-w-2xl">
          {title}
        </h2>
        <p className="text-base text-gray-400 max-w-sm leading-relaxed">{lead}</p>
      </div>
    </div>
  );

  if (reduce || steps.length === 0) {
    return (
      <section id={id} className="bg-gray-950 text-white border-y border-gray-800 py-24 md:py-32">
        {header}
        <div className="container mx-auto px-6 max-w-6xl mt-14 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {steps.map((step, index) => (
            <StepCard key={`${step.n}-${index}`} step={step} lang={lang} />
          ))}
        </div>
      </section>
    );
  }

  return (
    <section
      id={id}
      ref={sectionRef}
      // Tinggi section = jarak scroll vertikal yang "dibelanjakan" untuk geser mendatar.
      style={{ height: `${100 + steps.length * 55}vh` }}
      className="relative bg-gray-950 text-white border-y border-gray-800"
    >
      <div className="sticky top-0 h-[100svh] overflow-hidden flex flex-col justify-center gap-12 md:gap-16">
        {header}

        <motion.div
          ref={trackRef}
          style={{ x }}
          className="flex w-max gap-4 md:gap-6 pl-6 md:pl-[max(1.5rem,calc((100vw-72rem)/2+1.5rem))] pr-6 md:pr-[12vw] will-change-transform"
        >
          {steps.map((step, index) => (
            <StepCard key={`${step.n}-${index}`} step={step} lang={lang} rail />
          ))}
        </motion.div>

        <div className="container mx-auto px-6 max-w-6xl">
          <div className="h-px bg-gray-800 overflow-hidden">
            <motion.div style={{ scaleX: scrollYProgress }} className="h-full origin-left bg-white" />
          </div>
        </div>
      </div>
    </section>
  );
}

function StepCard({
  step,
  lang,
  rail = false,
}: {
  step: LandingFeatureItem;
  lang: Locale;
  rail?: boolean;
}) {
  return (
    <div
      className={`group shrink-0 rounded-3xl border border-gray-800 bg-gray-900 p-7 md:p-9 flex flex-col justify-between gap-10 hover:border-gray-600 transition-colors ${
        rail ? 'w-[78vw] sm:w-[52vw] md:w-[36vw] lg:w-[28vw] h-[46svh] min-h-[300px]' : ''
      }`}
    >
      <span
        className={`${displaySerif.className} italic text-6xl md:text-8xl leading-none text-gray-600 group-hover:text-white transition-colors`}
      >
        {step.n}
      </span>
      <div>
        <h3 className="text-2xl md:text-3xl font-semibold tracking-[-0.02em] mb-3">
          {step.title[lang]}
        </h3>
        <p className="text-sm md:text-base text-gray-400 leading-relaxed">{step.body[lang]}</p>
      </div>
    </div>
  );
}
