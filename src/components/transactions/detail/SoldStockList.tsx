'use client';

import type { Transaction } from '@/types';
import { formatCurrency, formatDate } from '@/lib/utils';
import { useLanguage } from '@/context/LanguageContext';

/** Stok yang ikut terjual bersama penjualan ini (meta.sold_stock_ids). */
export function SoldStockList({
  stocks,
  onShowRelatedTransaction,
}: {
  stocks: Transaction[];
  onShowRelatedTransaction?: (transaction: Transaction) => void;
}) {
  const { t, locale } = useLanguage();
  if (stocks.length === 0) return null;
  const clickable = !!onShowRelatedTransaction;

  return (
    <div className="border-t border-gray-200 dark:border-gray-700 pt-4">
      <h4 className="text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-3">
        {t.transactionDetail.soldInventory}
      </h4>
      <div className="border border-gray-200 dark:border-gray-700 rounded-lg overflow-hidden divide-y divide-gray-100 dark:divide-gray-700">
        {stocks.map((stock) => (
          <div
            key={stock.id}
            onClick={clickable ? () => onShowRelatedTransaction(stock) : undefined}
            className={`flex items-center justify-between p-3 ${
              clickable ? 'cursor-pointer group hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors' : ''
            }`}
          >
            <div className="min-w-0 flex-1">
              <p className={`text-sm font-medium text-gray-900 dark:text-gray-100 truncate ${
                clickable ? 'group-hover:underline' : ''
              }`}>
                {stock.description || stock.name}
              </p>
              <p className="text-xs text-gray-500 dark:text-gray-400">
                {formatDate(stock.date, locale)}
                {stock.debit_account && (
                  <span className="ml-2">
                    {stock.debit_account.account_code} - {stock.debit_account.account_name}
                  </span>
                )}
              </p>
            </div>
            <p className="text-sm font-semibold text-gray-700 dark:text-gray-200 ml-3 flex-shrink-0">
              {formatCurrency(stock.amount)}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}
