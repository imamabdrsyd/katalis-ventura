'use client';

import type { ReactNode } from 'react';
import Link from 'next/link';
import { ArrowRight, X, type LucideIcon } from 'lucide-react';
import { AnimatedNumber } from '@/components/ui/AnimatedNumber';
import { FlipCard } from '@/components/ui/FlipCard';
import { useLanguage } from '@/context/LanguageContext';

interface KpiCardProps {
  icon: LucideIcon;
  label: string;
  value: number;
  format: (value: number) => string;
  /** Angka hijau/merah mengikuti tandanya. Tanpa ini angkanya hitam. */
  signed?: boolean;
  /** Ganti nilainya untuk memutar ulang animasi hitung-naik. */
  replayKey: string;
  /** Pojok kanan atas: perubahan dibanding periode lalu. */
  badge?: ReactNode;
  caption: ReactNode;
  /** Sparkline atau bar di dasar kartu. */
  chart?: ReactNode;
  /** Cakupan angka di kepala popup, mis. "Desember 2026". */
  scope: string;
  /** Isi popup: ilustrasi dari mana angkanya. */
  breakdown: ReactNode;
  /** Laporan lengkap di balik angka ini. */
  report?: { href: string; label: string };
}

function valueTone(value: number, signed: boolean): string {
  if (!signed) return 'text-gray-900 dark:text-gray-100';
  if (value === 0) return 'text-gray-500 dark:text-gray-400';
  return value > 0 ? 'text-emerald-500 dark:text-emerald-400' : 'text-red-500 dark:text-red-400';
}

/** Kartu KPI dashboard. Diklik → berputar jadi popup yang menjelaskan asal angkanya. */
export function KpiCard({
  icon: Icon,
  label,
  value,
  format,
  signed = false,
  replayKey,
  badge,
  caption,
  chart,
  scope,
  breakdown,
  report,
}: KpiCardProps) {
  const { t } = useLanguage();
  const tone = valueTone(value, signed);

  return (
    <FlipCard
      hint={t.dashboard.breakdown.hint}
      className="flex flex-col"
      panelClassName="max-w-xl"
      back={({ titleId, close }) => (
        <div className="p-5 sm:p-6">
          <div className="flex items-start gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gray-900 text-white dark:bg-gray-100 dark:text-gray-900">
              <Icon className="h-5 w-5" aria-hidden="true" />
            </div>
            <div className="min-w-0 flex-1">
              <h2 id={titleId} className="text-xs font-semibold text-gray-500 dark:text-gray-400">
                {label} <span className="font-normal">· {scope}</span>
              </h2>
              <p className={`text-2xl font-bold tabular-nums ${tone}`}>{format(value)}</p>
            </div>
            <button
              type="button"
              onClick={close}
              aria-label={t.common.close}
              className="btn-icon -mr-2 -mt-2 flex min-h-[44px] min-w-[44px] items-center justify-center"
            >
              <X className="h-5 w-5" aria-hidden="true" />
            </button>
          </div>
          {breakdown}
          {report && (
            <div className="mt-5 flex justify-end">
              <Link href={report.href} className="btn-ghost inline-flex items-center gap-2">
                {report.label}
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
          )}
        </div>
      )}
    >
      <div className="flex items-start justify-between mb-3">
        <div className="w-10 h-10 rounded-xl bg-gray-100 dark:bg-gray-700 text-gray-500 dark:text-gray-400 flex items-center justify-center transition-colors duration-200 group-hover:bg-gray-900 group-hover:text-white dark:group-hover:bg-gray-100 dark:group-hover:text-gray-900 group-aria-expanded:bg-gray-900 group-aria-expanded:text-white dark:group-aria-expanded:bg-gray-100 dark:group-aria-expanded:text-gray-900">
          <Icon className="w-5 h-5" aria-hidden="true" />
        </div>
        {badge}
      </div>
      <div className="text-[11px] font-semibold text-gray-400 dark:text-gray-500 uppercase tracking-wider mb-1 transition-colors duration-200 group-hover:text-gray-900 dark:group-hover:text-gray-100 group-aria-expanded:text-gray-900 dark:group-aria-expanded:text-gray-100">
        {label}
      </div>
      <div className={`text-xl md:text-2xl font-bold break-all tabular-nums ${tone}`}>
        <AnimatedNumber value={value} formatter={format} replayKey={replayKey} />
      </div>
      <div className="text-xs text-gray-500 dark:text-gray-400 mt-1">{caption}</div>
      {/* mt-auto: dasar kartu sejajar walau isi tiap kartu berbeda. */}
      {chart && <div className="mt-auto pt-3">{chart}</div>}
    </FlipCard>
  );
}
