'use client';

import { ExternalLink, Link2 } from 'lucide-react';
import type { Transaction } from '@/types';
import { formatCurrency, formatDate } from '@/lib/utils';
import { useLanguage } from '@/context/LanguageContext';

function RelatedTransactionLink({
  label,
  related,
  onOpen,
}: {
  label: string;
  related: Transaction;
  onOpen?: (transaction: Transaction) => void;
}) {
  const { locale } = useLanguage();
  return (
    <button
      type="button"
      onClick={() => onOpen?.(related)}
      className="w-full flex items-start gap-3 p-3 bg-gray-50 dark:bg-gray-700/30 border border-gray-200 dark:border-gray-700 rounded-lg hover:bg-blue-50 dark:hover:bg-blue-900/20 hover:border-blue-300 dark:hover:border-blue-700 transition-colors text-left group cursor-pointer"
    >
      <Link2 className="w-4 h-4 text-gray-400 dark:text-gray-500 group-hover:text-blue-500 dark:group-hover:text-blue-400 flex-shrink-0 mt-0.5 transition-colors" />
      <div className="flex-1 min-w-0">
        <p className="text-xs text-gray-500 dark:text-gray-400 group-hover:text-blue-600 dark:group-hover:text-blue-300 font-semibold mb-1 transition-colors">
          {label}
        </p>
        <p className="text-sm text-gray-800 dark:text-gray-100 font-medium group-hover:text-blue-600 dark:group-hover:text-blue-300 group-hover:underline transition-colors">
          {formatDate(related.date, locale)} • {related.name}
        </p>
        <p className="text-xs text-gray-500 dark:text-gray-400 group-hover:text-blue-500 dark:group-hover:text-blue-400 mt-1 transition-colors">
          {formatCurrency(related.amount)}
        </p>
      </div>
      <ExternalLink className="w-4 h-4 text-gray-300 dark:text-gray-600 group-hover:text-blue-400 dark:group-hover:text-blue-500 flex-shrink-0 mt-0.5 opacity-0 group-hover:opacity-100 transition-all" />
    </button>
  );
}

/**
 * Tautan ke transaksi asal (untuk entri pelunasan) dan ke pelunasannya.
 * `showSettledBy` false bila pelunasan akhir sudah tampil di riwayat
 * pembayaran SettlementPanel — supaya tidak muncul dua kali.
 */
export function RelatedTransactions({
  transaction,
  allTransactions,
  showSettledBy,
  onShowRelatedTransaction,
}: {
  transaction: Transaction;
  allTransactions?: Transaction[];
  showSettledBy: boolean;
  onShowRelatedTransaction?: (transaction: Transaction) => void;
}) {
  const { t } = useLanguage();
  const findById = (id: string | undefined) => (id ? allTransactions?.find((tx) => tx.id === id) : undefined);

  const settlementOf = findById(transaction.meta?.settlement_of_transaction_id);
  const settledBy = showSettledBy ? findById(transaction.meta?.settled_by_transaction_id) : undefined;

  if (!settlementOf && !settledBy) return null;

  return (
    <div className="border-t border-gray-200 dark:border-gray-700 pt-4">
      <h4 className="text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-3">
        {t.transactionDetail.relatedInfo}
      </h4>
      <div className="space-y-2">
        {settlementOf && (
          <RelatedTransactionLink
            label={t.transactionDetail.settlementFrom}
            related={settlementOf}
            onOpen={onShowRelatedTransaction}
          />
        )}
        {settledBy && (
          <RelatedTransactionLink
            label={t.transactionDetail.settledBy}
            related={settledBy}
            onOpen={onShowRelatedTransaction}
          />
        )}
      </div>
    </div>
  );
}
