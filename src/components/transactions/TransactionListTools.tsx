'use client';

import { ListChecks, SlidersHorizontal } from 'lucide-react';
import { useLanguage } from '@/context/LanguageContext';

/** id panel isian filter di TransactionList, yang dibuka FilterButton. */
export const FILTER_PANEL_ID = 'tx-filter-panel';

/**
 * Tombol alat di baris tab /transactions (Tag, Filter, Pilih Banyak): seredup tab
 * yang tidak dipilih, dan jadi pil indigo selama sedang menyaring daftar.
 */
export function tabToolClass(active = false) {
  return `flex items-center gap-1.5 rounded-full px-3 py-1.5 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500 ${
    active
      ? 'bg-primary-50 text-primary-600 dark:bg-primary-900/30 dark:text-primary-300'
      : 'text-gray-500 hover:bg-gray-100 hover:text-gray-700 aria-expanded:bg-gray-100 aria-expanded:text-gray-700 dark:text-gray-400 dark:hover:bg-gray-700 dark:hover:text-gray-200 dark:aria-expanded:bg-gray-700 dark:aria-expanded:text-gray-200'
  }`;
}

/** Buka/tutup panel isian filter. Angkanya = jumlah filter yang sedang aktif. */
export function FilterButton({
  open,
  count,
  onToggle,
  className,
}: {
  open: boolean;
  count: number;
  onToggle?: () => void;
  className: string;
}) {
  const { t } = useLanguage();
  return (
    <button type="button" onClick={onToggle} aria-expanded={open} aria-controls={FILTER_PANEL_ID} className={className}>
      <SlidersHorizontal className="h-4 w-4 flex-shrink-0" aria-hidden="true" />
      {t.common.filter}
      {count > 0 && (
        <span className="inline-flex h-5 min-w-[20px] items-center justify-center rounded-full bg-primary-100 px-1.5 text-xs font-semibold text-primary-600 dark:bg-primary-900/40 dark:text-primary-300">
          {count}
        </span>
      )}
    </button>
  );
}

/** Masuk mode pilih. `labelClassName` menyembunyikan tulisannya di tempat sempit. */
export function SelectManyButton({
  onClick,
  className,
  labelClassName,
}: {
  onClick: () => void;
  className: string;
  labelClassName?: string;
}) {
  const { t } = useLanguage();
  return (
    <button
      type="button"
      onClick={onClick}
      title={t.transactions.selectMany}
      aria-label={t.transactions.selectMany}
      className={className}
    >
      <ListChecks className="h-4 w-4 flex-shrink-0" aria-hidden="true" />
      <span className={labelClassName}>{t.transactions.selectMany}</span>
    </button>
  );
}
