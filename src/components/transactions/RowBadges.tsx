'use client';

import { useLanguage } from '@/context/LanguageContext';
import { CATEGORY_BADGE_CLASSES } from '@/lib/categoryColors';
import { isStockTransaction } from '@/lib/utils/inventoryHelper';
import type { Transaction } from '@/types';
import { SalesChannelBadge } from './SalesChannelBadge';

/**
 * Gugus badge baris (kategori/STOCK/SETTLE/channel + DRAFT + INV). Dipakai tabel
 * (md+), kartu HP, DAN Timeline supaya ketiganya tak pernah drift.
 */
export function RowBadges({
  transaction,
  invoiced,
  showLabel = false,
}: {
  transaction: Transaction;
  invoiced?: boolean;
  /** Nama kategori lengkap ("Beban Operasional") alih-alih kodenya (OPEX). */
  showLabel?: boolean;
}) {
  const { t } = useLanguage();
  const sizeClass = showLabel ? 'px-2 py-0.5 text-[11px]' : 'px-2 md:px-3 py-1 text-xs';
  const categoryBadge = (key: string, label: string) => (
    <span className={`inline-flex items-center whitespace-nowrap rounded-full font-semibold ${sizeClass} ${CATEGORY_BADGE_CLASSES[key]}`}>
      {showLabel ? label : key}
    </span>
  );

  return (
    <div className="flex items-center gap-1">
      {isStockTransaction(transaction) ? (
        categoryBadge('STOCK', t.transactions.filterStock)
      ) : transaction.meta?.settlement_of_transaction_id ? (
        categoryBadge('SETTLE', t.categories.SETTLE)
      ) : transaction.category === 'EARN' && transaction.sales_channel ? (
        <SalesChannelBadge channel={transaction.sales_channel} size="sm" />
      ) : (
        categoryBadge(transaction.category, t.categories[transaction.category])
      )}
      {transaction.status === 'draft' && (
        <span className="inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-medium bg-gray-200 dark:bg-gray-600 text-gray-600 dark:text-gray-300">
          DRAFT
        </span>
      )}
      {invoiced && (
        <span
          className="inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-medium bg-gray-100 dark:bg-gray-700 text-gray-500 dark:text-gray-400"
          title={t.transactions.alreadyInvoiced}
        >
          INV
        </span>
      )}
    </div>
  );
}

/** Warna nominal per kategori, sama untuk baris tabel, kartu HP, dan Timeline. */
export function amountToneClass(transaction: Transaction): string {
  if (transaction.meta?.settlement_of_transaction_id) return 'text-gray-900 dark:text-gray-300';
  if (transaction.category === 'EARN') return 'text-emerald-500 dark:text-emerald-400';
  if (transaction.category === 'OPEX' || transaction.category === 'VAR' || transaction.category === 'TAX') {
    return 'text-red-500 dark:text-red-400';
  }
  return 'text-gray-900 dark:text-gray-300';
}
