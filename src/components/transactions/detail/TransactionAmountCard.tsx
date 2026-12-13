'use client';

import type { ReactNode } from 'react';
import { CheckCircle2, Info } from 'lucide-react';
import type { Transaction } from '@/types';
import { CATEGORY_BADGE_CLASSES } from '@/lib/categoryColors';
import { isStockTransaction } from '@/lib/utils/inventoryHelper';
import { formatCurrency } from '@/lib/utils';
import { useLanguage } from '@/context/LanguageContext';
import { SalesChannelBadge } from '@/components/transactions/SalesChannelBadge';
import { AddToCalendarButton } from '@/components/transactions/AddToCalendarButton';

function CategoryBadge({ transaction }: { transaction: Transaction }) {
  const { t } = useLanguage();

  if (isStockTransaction(transaction)) {
    return (
      <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold ${CATEGORY_BADGE_CLASSES.STOCK}`}>
        {t.transactionDetail.stock}
      </span>
    );
  }

  const isSettlement = !!transaction.meta?.settlement_of_transaction_id;
  const entryType = transaction.meta?.entry_type;
  return (
    <div className="relative group inline-flex items-center gap-1.5">
      <span
        className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold ${CATEGORY_BADGE_CLASSES[isSettlement ? 'SETTLE' : transaction.category]}`}
      >
        {isSettlement ? t.arAp.settlementBadge : t.categories[transaction.category]}
      </span>
      {entryType && (
        <>
          <Info className="w-3.5 h-3.5 text-gray-400 dark:text-gray-500 cursor-help" />
          <div className="absolute left-0 top-full mt-1.5 z-50 hidden group-hover:block">
            <div className="bg-gray-900 dark:bg-gray-700 text-white rounded-lg px-3 py-2 shadow-lg whitespace-nowrap">
              <p className="text-sm font-semibold">{entryType.label}</p>
              <p className="text-xs text-gray-300 dark:text-gray-400">{entryType.description}</p>
            </div>
          </div>
        </>
      )}
    </div>
  );
}

/**
 * Kartu utama modal detail: badge kategori & status, nominal (plus valuta
 * asing, selisih kurs, rincian unit), dan tombol tandai ke kalender.
 * `warningAction` = tombol "!" peringatan HPP bila ada.
 */
export function TransactionAmountCard({
  transaction,
  warningAction,
}: {
  transaction: Transaction;
  warningAction?: ReactNode;
}) {
  const { t } = useLanguage();
  const isDraft = transaction.status === 'draft';
  const fxGainLoss = transaction.fx_gain_loss_amount;
  const unit = transaction.meta?.unit_breakdown;

  return (
    <div className="rounded-2xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800/40 p-5">
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-2 flex-wrap">
          <CategoryBadge transaction={transaction} />
          {isDraft ? (
            <span className="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-semibold uppercase tracking-wider bg-gray-200 dark:bg-gray-600 text-gray-600 dark:text-gray-300">
              {t.transactionDetail.draft}
            </span>
          ) : (
            <span className="inline-flex items-center gap-1 text-[10px] font-semibold uppercase tracking-wider text-gray-400 dark:text-gray-500">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 dark:text-emerald-400" />
              {t.transactionDetail.posted}
            </span>
          )}
        </div>
        {transaction.sales_channel && transaction.category === 'EARN' && (
          <SalesChannelBadge channel={transaction.sales_channel} size="md" />
        )}
        {warningAction}
      </div>
      <p className={`mt-3 text-3xl font-bold tabular-nums leading-tight ${
        transaction.category === 'EARN'
          ? 'text-emerald-500 dark:text-emerald-400'
          : 'text-gray-900 dark:text-gray-100'
      }`}>
        {formatCurrency(transaction.amount)}
      </p>
      {transaction.currency_code && transaction.currency_code !== 'IDR' && transaction.original_amount && (
        <p className="mt-1 text-sm text-gray-500 dark:text-gray-400 tabular-nums">
          {formatCurrency(transaction.original_amount, transaction.currency_code)}
          {transaction.fx_rate ? (
            <span className="ml-2">
              @ {Number(transaction.fx_rate).toLocaleString('id-ID')} IDR/{transaction.currency_code}
            </span>
          ) : null}
        </p>
      )}
      {fxGainLoss ? (
        <p className={`mt-1 text-xs tabular-nums ${fxGainLoss > 0 ? 'text-emerald-600 dark:text-emerald-400' : 'text-red-500 dark:text-red-400'}`}>
          FX {fxGainLoss > 0 ? 'gain' : 'loss'}: {formatCurrency(Math.abs(fxGainLoss))}
        </p>
      ) : null}
      {unit && (
        <p className="mt-1 text-xs text-gray-500 dark:text-gray-400 tabular-nums">
          {formatCurrency(unit.price_per_unit, transaction.currency_code ?? 'IDR')}
          <span className="mx-1.5 text-gray-300 dark:text-gray-600">×</span>
          {unit.quantity.toLocaleString('id-ID')}
          {unit.unit && <span className="ml-1">{unit.unit}</span>}
        </p>
      )}
      {/* Flag ke kalender — booking mengalir dari transaksi (bukan input di kalender) */}
      <div className="mt-3">
        <AddToCalendarButton transaction={transaction} />
      </div>
    </div>
  );
}
