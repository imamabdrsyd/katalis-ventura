'use client';

import { toast } from 'sonner';
import { CheckCircle2, Trash2 } from 'lucide-react';
import type { Locale } from '@/lib/i18n';
import { intlLocale } from '@/lib/utils';

type TransactionSavedToastOptions = {
  message: string;
  createdAt?: string | Date | null;
  locale: Locale;
  onOpenDetail?: () => void | Promise<void>;
};

type TransactionDeletedToastOptions = {
  message: string;
  /** Dipanggil saat user klik "Urungkan" — restore soft-deleted transaction. */
  onUndo: () => void | Promise<void>;
  /** Durasi toast (ms). Lebih panjang dari default agar user sempat mengurungkan. */
  duration?: number;
};

function normalizeToastDate(value?: string | Date | null): Date {
  const date = value ? new Date(value) : new Date();
  return Number.isNaN(date.getTime()) ? new Date() : date;
}

// "Kamis, 7 Mei 2026 pukul 14.05" / "Thursday, May 7, 2026 at 02:05 PM"
function formatToastTimestamp(date: Date, locale: Locale): string {
  return new Intl.DateTimeFormat(intlLocale(locale), {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(date);
}

export function showTransactionSavedToast({
  message,
  createdAt,
  locale,
  onOpenDetail,
}: TransactionSavedToastOptions) {
  const createdTime = formatToastTimestamp(normalizeToastDate(createdAt), locale);

  return toast.custom((id) => {
    const handleClick = () => {
      toast.dismiss(id);
      void onOpenDetail?.();
    };

    return (
      <button
        type="button"
        onClick={handleClick}
        className="flex w-[var(--width,356px)] max-w-[calc(100vw-32px)] cursor-pointer items-start gap-3 rounded-xl border border-gray-100 bg-white px-4 py-4 text-left shadow-[0_2px_8px_rgba(15,23,42,0.06),0_1px_3px_rgba(15,23,42,0.04)] transition-colors hover:bg-gray-50/70 focus:outline-none focus:ring-2 focus:ring-gray-200 dark:border-gray-700 dark:bg-gray-800 dark:hover:bg-gray-700/70 dark:focus:ring-gray-600"
        aria-label={message}
      >
        <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-500" aria-hidden="true" />
        <span className="min-w-0">
          <span className="block text-sm font-medium leading-5 text-gray-800 dark:text-gray-100">{message}</span>
          <span className="mt-1 block text-sm leading-5 text-gray-400 dark:text-gray-500">{createdTime}</span>
        </span>
      </button>
    );
  });
}

export function showTransactionDeletedToast({
  message,
  onUndo,
  duration = 8000,
}: TransactionDeletedToastOptions) {
  return toast.custom(
    (id) => {
      const handleUndo = () => {
        toast.dismiss(id);
        void onUndo();
      };

      return (
        <div className="flex w-[var(--width,356px)] max-w-[calc(100vw-32px)] items-center gap-3 rounded-xl border border-gray-100 bg-white px-4 py-3.5 shadow-[0_2px_8px_rgba(15,23,42,0.06),0_1px_3px_rgba(15,23,42,0.04)] dark:border-gray-700 dark:bg-gray-800">
          <Trash2 className="h-5 w-5 shrink-0 text-gray-400 dark:text-gray-500" aria-hidden="true" />
          <span className="min-w-0 flex-1 text-sm font-medium leading-5 text-gray-800 dark:text-gray-100">
            {message}
          </span>
          <button
            type="button"
            onClick={handleUndo}
            className="shrink-0 rounded-lg px-2.5 py-1.5 text-sm font-semibold text-primary-600 transition-colors hover:bg-primary-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary-500 dark:text-primary-400 dark:hover:bg-primary-900/30"
          >
            Urungkan
          </button>
        </div>
      );
    },
    { duration }
  );
}
