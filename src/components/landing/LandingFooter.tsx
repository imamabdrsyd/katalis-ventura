'use client';

/**
 * Footer halaman depan — dipakai BERSAMA template SaaS & portofolio.
 *
 * Satu komponen, bukan dua salinan, karena footer memuat link /privacy & /terms
 * yang diverifikasi Google saat consent screen OAuth dipublish. Link itu wajib
 * terjangkau dari `/` apa pun template yang aktif; salinan kedua yang lupa
 * memuatnya akan lolos tanpa gejala sampai verifikasi berikutnya ditolak.
 */

import { Fragment } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import type { LandingContent, Locale } from '@/lib/site/types';

interface LandingFooterProps {
  footer: LandingContent['footer'];
  lang: Locale;
  onSwitchLang: (lang: Locale) => void;
}

export function LandingFooter({ footer, lang, onSwitchLang }: LandingFooterProps) {
  const tx = (value: Record<Locale, string>) => value[lang];

  return (
    <footer className="bg-gray-950 text-gray-400 border-t border-gray-800">
      <div className="container mx-auto px-6 max-w-6xl pt-14 pb-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-8">
        <div>
          <p className="text-xs font-semibold tracking-[0.18em] uppercase text-gray-500 mb-3">
            {tx(footer.label)}
          </p>
          <Image
            src="/images/axion-dark.png"
            alt="AXION"
            width={140}
            height={44}
            className="object-contain h-9 w-auto"
          />
        </div>

        <Link
          href={footer.cta.href}
          className="shrink-0 inline-flex items-center gap-2 px-6 py-2.5 border border-gray-700 text-gray-200 font-semibold text-sm rounded-full hover:border-gray-500 hover:text-white transition-colors cursor-pointer"
        >
          {tx(footer.cta.label)}
        </Link>
      </div>

      <div className="border-t border-gray-800">
        <div className="container mx-auto px-6 max-w-6xl py-5 flex flex-col md:flex-row items-center justify-between text-sm text-gray-500 gap-3">
          <p>{tx(footer.copyright)}</p>
          <div className="flex flex-wrap items-center justify-center gap-5">
            {/* Target /privacy & /terms tidak ikut dikelola CMS, hanya labelnya —
                lihat catatan di kepala berkas. */}
            <div className="flex items-center gap-4 text-xs">
              <Link href="/privacy" className="hover:text-gray-300 transition-colors">
                {tx(footer.privacyLabel)}
              </Link>
              <Link href="/terms" className="hover:text-gray-300 transition-colors">
                {tx(footer.termsLabel)}
              </Link>
            </div>
            <div className="flex items-center gap-1 border border-gray-700 rounded-full overflow-hidden">
              {(['id', 'en'] as const).map((l) => (
                <Fragment key={l}>
                  <button
                    type="button"
                    onClick={() => onSwitchLang(l)}
                    aria-pressed={lang === l}
                    className={`px-3 py-1 text-xs font-semibold transition-colors cursor-pointer ${
                      lang === l ? 'bg-gray-700 text-white' : 'text-gray-500 hover:text-gray-300'
                    }`}
                  >
                    {l.toUpperCase()}
                  </button>
                </Fragment>
              ))}
            </div>
            <Link href="/blog" className="hover:text-gray-300 transition-colors">
              {tx(footer.blogLabel)}
            </Link>
            {footer.links.map((link) => (
              <a
                key={link.href}
                href={link.href}
                {...(link.href.startsWith('http')
                  ? { target: '_blank', rel: 'noopener noreferrer' }
                  : {})}
                className="hover:text-gray-300 transition-colors"
              >
                {link.label}
              </a>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
}
