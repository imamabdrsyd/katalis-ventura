'use client';

import { AlertTriangle, X } from 'lucide-react';
import type { detectMatchingPrincipleWarning } from '@/lib/accounting/guidance';
import { useLanguage } from '@/context/LanguageContext';

type MatchingWarning = NonNullable<ReturnType<typeof detectMatchingPrincipleWarning>>;

/** Panel peringatan "pendapatan tanpa HPP" yang terbuka dari tombol "!" di kartu nominal. */
export function MatchingWarningPanel({
  warning,
  onCreateCogsEntry,
  onClose,
}: {
  warning: MatchingWarning;
  onCreateCogsEntry: () => void;
  onClose: () => void;
}) {
  const { t } = useLanguage();

  return (
    <div className="rounded-lg border border-gray-200 dark:border-gray-600 bg-gray-50 dark:bg-gray-800/60 p-4">
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-start gap-3 flex-1 min-w-0">
          <AlertTriangle className="w-4 h-4 text-gray-400 dark:text-gray-500 flex-shrink-0 mt-0.5" />
          <div className="flex-1 min-w-0">
            <p className="text-sm font-semibold text-gray-700 dark:text-gray-200">{warning.title}</p>
            <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">{warning.body}</p>
            <div className="mt-2 px-3 py-2 bg-gray-100 dark:bg-gray-700 rounded-md font-mono text-xs text-gray-600 dark:text-gray-300">
              {warning.journalHint}
            </div>
            <p className="mt-2 text-xs text-gray-400 dark:text-gray-500 italic">
              {t.transactionDetail.cogsAmountHint}
            </p>
            <button
              onClick={onCreateCogsEntry}
              className="mt-3 px-3 py-1.5 bg-gray-700 hover:bg-gray-800 dark:bg-gray-600 dark:hover:bg-gray-500 text-white text-sm font-medium rounded-lg transition-colors"
            >
              {t.transactionDetail.createCogsEntry}
            </button>
          </div>
        </div>
        <button
          onClick={onClose}
          className="p-1 rounded hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors flex-shrink-0"
          aria-label={t.transactionDetail.closeAria}
        >
          <X className="w-4 h-4 text-gray-400 dark:text-gray-500" />
        </button>
      </div>
    </div>
  );
}
