'use client';

import type { JournalLine, Transaction } from '@/types';
import { ACCOUNT_TYPE_BADGE_CLASSES } from '@/lib/accountTypeColors';
import { formatCurrency } from '@/lib/utils';
import { useLanguage } from '@/context/LanguageContext';
import { TransactionRefText } from './TransactionRefText';

type JoinedAccount = Transaction['debit_account'];

function JournalAccountRow({ side, account }: { side: string; account: JoinedAccount }) {
  const { t } = useLanguage();
  const typeLabel: Record<string, string> = {
    ASSET: t.generalLedger.asset,
    LIABILITY: t.generalLedger.liability,
    EQUITY: t.generalLedger.equityLabel,
    REVENUE: t.generalLedger.revenueLabel,
    EXPENSE: t.generalLedger.expense,
  };

  return (
    <div className="flex items-center gap-3 px-4 py-3">
      <span className="text-[10px] font-semibold uppercase tracking-wider text-gray-400 dark:text-gray-500 w-12 flex-shrink-0">
        {side}
      </span>
      {account?.account_code && (
        <span className="font-mono text-xs text-gray-400 dark:text-gray-500 flex-shrink-0">{account.account_code}</span>
      )}
      <p className="text-sm text-gray-900 dark:text-gray-100 font-medium truncate flex-1">
        {account?.account_name || 'Unknown'}
      </p>
      {account?.account_type && (
        <span className={`text-[10px] px-1.5 py-0.5 rounded font-medium flex-shrink-0 ${ACCOUNT_TYPE_BADGE_CLASSES[account.account_type] ?? 'bg-gray-100 dark:bg-gray-700 text-gray-500 dark:text-gray-400'}`}>
          {typeLabel[account.account_type] ?? account.account_type}
        </span>
      )}
    </div>
  );
}

/**
 * Isi jurnal transaksi: tabel baris untuk multi-line, pasangan Debit/Kredit
 * untuk double-entry, atau teks arah kas untuk draft yang belum berakun.
 */
export function TransactionJournalView({
  transaction,
  onShowRelatedTransaction,
}: {
  transaction: Transaction;
  onShowRelatedTransaction?: (transaction: Transaction) => void;
}) {
  const { t } = useLanguage();
  const lines = transaction.journal_lines;

  if (transaction.is_multi_line && lines && lines.length > 0) {
    const sum = (pick: (l: JournalLine) => number) => lines.reduce((s, l) => s + pick(l), 0);
    return (
      <div className="mt-4">
        <label className="text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-2 block">
          {t.transactionDetail.journalLines}
        </label>
        <div className="rounded-lg border border-gray-200 dark:border-gray-700 overflow-x-auto">
          <table className="w-full min-w-[420px] text-sm">
            <thead className="bg-gray-50 dark:bg-gray-800">
              <tr>
                <th className="text-left px-3 py-2 text-xs font-medium text-gray-500 dark:text-gray-400">{t.transactionDetail.account}</th>
                <th className="text-right px-3 py-2 text-xs font-medium text-gray-500 dark:text-gray-400 w-28">{t.transactionDetail.debit}</th>
                <th className="text-right px-3 py-2 text-xs font-medium text-gray-500 dark:text-gray-400 w-28">{t.transactionDetail.credit}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 dark:divide-gray-700">
              {lines.map((line) => (
                <tr key={line.id} className="bg-white dark:bg-gray-900">
                  <td className="px-3 py-2">
                    <p className="font-medium text-gray-900 dark:text-gray-100 flex items-center gap-1.5">
                      {line.account?.account_code && (
                        <span className="font-mono text-xs text-gray-400 dark:text-gray-500">{line.account.account_code}</span>
                      )}
                      {line.account?.account_name || 'Unknown'}
                    </p>
                    {line.description && (
                      <p className="text-xs text-gray-400 dark:text-gray-500 mt-0.5">
                        <TransactionRefText
                          text={line.description}
                          businessId={transaction.business_id}
                          onOpen={onShowRelatedTransaction}
                        />
                      </p>
                    )}
                  </td>
                  <td className="px-3 py-2 text-right font-medium text-gray-900 dark:text-gray-100">
                    {line.debit_amount > 0 ? formatCurrency(line.debit_amount) : ''}
                  </td>
                  <td className="px-3 py-2 text-right font-medium text-gray-900 dark:text-gray-100">
                    {line.credit_amount > 0 ? formatCurrency(line.credit_amount) : ''}
                  </td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr className="bg-gray-50 dark:bg-gray-800 font-semibold">
                <td className="px-3 py-2 text-xs text-gray-500 dark:text-gray-400">{t.transactionDetail.total}</td>
                <td className="px-3 py-2 text-right text-gray-900 dark:text-gray-100">
                  {formatCurrency(sum((l) => l.debit_amount))}
                </td>
                <td className="px-3 py-2 text-right text-gray-900 dark:text-gray-100">
                  {formatCurrency(sum((l) => l.credit_amount))}
                </td>
              </tr>
            </tfoot>
          </table>
        </div>
      </div>
    );
  }

  if (transaction.is_double_entry && (transaction.debit_account || transaction.credit_account)) {
    return (
      <div className="mt-2 rounded-xl border border-gray-200 dark:border-gray-700 divide-y divide-gray-100 dark:divide-gray-700 overflow-hidden">
        <JournalAccountRow side={t.transactionDetail.debit} account={transaction.debit_account} />
        <JournalAccountRow side={t.transactionDetail.credit} account={transaction.credit_account} />
      </div>
    );
  }

  // Draft tanpa akun jurnal: tampilkan arah kas dari kolom teks `account`.
  const template = transaction.category === 'EARN' ? t.transactionDetail.incomingTo : t.transactionDetail.outgoingFrom;
  const accountName = transaction.account || '';

  return (
    <div className="mt-4">
      <label className="text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
        {t.transactionDetail.chartOfAccount}
      </label>
      <p className="mt-1 text-gray-900 dark:text-gray-100">{template.replace('{account}', accountName)}</p>
    </div>
  );
}
