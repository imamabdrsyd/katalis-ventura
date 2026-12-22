'use client';

/**
 * Panel pelunasan di modal detail transaksi — satu komponen untuk piutang,
 * hutang & dividen. Aturan akuntansi per jenis ada di SETTLEMENT_KINDS;
 * komponen ini hanya memilih label dan arah tampilan.
 *
 * State (konfirmasi, input cicilan) lokal di sini. Pasang dengan
 * `key={transaction.id}` supaya state ter-reset saat user pindah transaksi.
 */

import { useState, type ReactNode } from 'react';
import { CheckCircle2, ChevronRight, FileText, History } from 'lucide-react';
import type { Account, Transaction } from '@/types';
import { formatCurrency, formatDate } from '@/lib/utils';
import { findDefaultCashAccount } from '@/lib/utils/quickTransactionHelper';
import { SETTLEMENT_KINDS, type SettlementKind } from '@/lib/accounting/guidance/settlement';
import { isSettled, getSettlementPaymentIds } from '@/lib/accounting/guidance/settlementCore';
import { CurrencyInputWithCalculator } from '@/components/ui/CurrencyInputWithCalculator';
import { useLanguage } from '@/context/LanguageContext';

interface SettlementPanelProps {
  kind: SettlementKind;
  transaction: Transaction;
  allTransactions?: Transaction[];
  accounts?: Account[];
  onSettle: (kind: SettlementKind, transaction: Transaction) => void;
  onPartialSettle?: (kind: SettlementKind, transaction: Transaction, amount: number) => Promise<void>;
  settleLoading?: boolean;
  onShowRelatedTransaction?: (transaction: Transaction) => void;
  /** Aksi tambahan di baris tombol, mis. "Invoice" untuk piutang usaha. */
  extraActions?: ReactNode;
  /** Ditampilkan di bawah baris tombol selama belum lunas. */
  footer?: ReactNode;
}

const CANCEL_BUTTON_CLASS =
  'flex-1 px-3 py-2 bg-white dark:bg-gray-700 text-gray-700 dark:text-gray-200 border border-gray-300 dark:border-gray-600 text-sm font-medium rounded-lg hover:bg-gray-50 dark:hover:bg-gray-600 transition-colors disabled:opacity-50';

export function SettlementPanel({
  kind,
  transaction,
  allTransactions,
  accounts,
  onSettle,
  onPartialSettle,
  settleLoading = false,
  onShowRelatedTransaction,
  extraActions,
  footer,
}: SettlementPanelProps) {
  const { t, locale } = useLanguage();
  const td = t.transactionDetail;
  const strategy = SETTLEMENT_KINDS[kind];

  const [mode, setMode] = useState<'idle' | 'confirm' | 'partial'>('idle');
  const [partialAmount, setPartialAmount] = useState(0);
  const [partialDisplay, setPartialDisplay] = useState('');
  const [partialError, setPartialError] = useState('');
  const [partialLoading, setPartialLoading] = useState(false);

  const labels = {
    receivable: {
      settledTitle: td.paidInFull,
      settledDesc: td.paidInFullDesc,
      pending: null,
      full: td.settleShort,
      partial: td.settlePartialShort,
      confirmTitle: td.confirmFullSettlement,
      confirmYes: td.yesSettle,
      partialTitle: td.partialRemaining,
      mustBeLess: td.mustBeLessThan,
      amountLabel: td.partialAmountLabel,
      partialRow: td.partialPayment,
      totalPaid: td.totalPaid,
    },
    payable: {
      settledTitle: td.payableSettled,
      settledDesc: td.payableSettledDesc,
      pending: { title: td.payableOutstanding, desc: td.payableOutstandingDesc },
      full: td.payDebtFull,
      partial: td.payDebtPartial,
      confirmTitle: td.confirmFullDebtPayment,
      confirmYes: td.yesPay,
      partialTitle: td.debtRemaining,
      mustBeLess: td.mustBeLessThanDebt,
      amountLabel: td.partialAmountLabel,
      partialRow: td.partialPayment,
      totalPaid: td.totalPaid,
    },
    dividend: {
      settledTitle: td.dividendPaidInFull,
      settledDesc: td.dividendPaidInFullDesc,
      pending: { title: td.dividendDeclared, desc: td.dividendDeclaredDesc },
      full: td.payDividendFull,
      partial: td.payDividendPartial,
      confirmTitle: td.confirmFullDividendPayment,
      confirmYes: td.yesPay,
      partialTitle: td.dividendRemaining,
      mustBeLess: td.dividendMustBeLessThan,
      amountLabel: td.paymentAmountLabel,
      partialRow: td.partialPaymentGeneric,
      totalPaid: td.totalPaidShort,
    },
  }[kind];

  const settled = isSettled(transaction);
  const finalSettlementId = transaction.meta?.settled_by_transaction_id;
  const paymentIds = getSettlementPaymentIds(transaction);
  const paymentTxns = (allTransactions?.filter((p) => paymentIds.includes(p.id)) ?? [])
    .sort((a, b) => a.date.localeCompare(b.date));
  const hasPayments = paymentTxns.length > 0;
  const outstanding = strategy.getOutstanding(transaction, paymentTxns);
  const settledAccount = strategy.getSettledAccount(transaction);
  const moneyIn = strategy.cashSide === 'debit';

  // Porsi tiap pembayaran yang benar-benar mengurangi saldo ini. Cicilan
  // pinjaman multi-baris berisi pokok + bunga/ujrah: header amount-nya lebih
  // besar dari yang melunasi hutang, jadi yang ditampilkan pokoknya saja dan
  // deret pembayaran menjumlah ke "Total dibayar".
  const settledPortionOf = (pt: Transaction): number => {
    if (!settledAccount.id || !pt.is_multi_line || !pt.journal_lines) return pt.amount;
    const net = pt.journal_lines
      .filter((l) => l.account_id === settledAccount.id)
      .reduce((sum, l) => sum + (moneyIn ? l.credit_amount - l.debit_amount : l.debit_amount - l.credit_amount), 0);
    return net > 0 ? net : pt.amount;
  };

  const cash = findDefaultCashAccount(accounts ?? []);
  const cashLabel = `${cash?.account_code ?? '1200'} – ${cash?.account_name ?? 'Bank'}`;
  const settledLabel = `${settledAccount.account?.account_code ?? ''} – ${settledAccount.account?.account_name ?? ''}`;

  const closePartial = () => {
    setMode('idle');
    setPartialError('');
  };

  const submitPartial = async () => {
    if (!onPartialSettle) return;
    if (partialAmount <= 0) {
      setPartialError(td.enterPaymentAmount);
      return;
    }
    if (partialAmount >= outstanding) {
      setPartialError(labels.mustBeLess.replace('{amount}', formatCurrency(outstanding)));
      return;
    }
    setPartialLoading(true);
    setPartialError('');
    try {
      await onPartialSettle(kind, transaction, partialAmount);
      setMode('idle');
      setPartialAmount(0);
      setPartialDisplay('');
    } catch (err) {
      setPartialError(err instanceof Error && err.message ? err.message : td.failedRecordPayment);
    } finally {
      setPartialLoading(false);
    }
  };

  return (
    <div className="border-t border-gray-200 dark:border-gray-700 pt-4 space-y-3">
      {settled ? (
        <div className="flex items-center gap-2 p-3 bg-emerald-50 dark:bg-emerald-900/20 border border-emerald-200 dark:border-emerald-700 rounded-lg">
          <CheckCircle2 className="w-4 h-4 text-emerald-500 dark:text-emerald-400 flex-shrink-0" />
          <div>
            <p className="text-sm font-semibold text-emerald-600 dark:text-emerald-300">{labels.settledTitle}</p>
            <p className="text-xs text-emerald-500 dark:text-emerald-400">{labels.settledDesc}</p>
          </div>
        </div>
      ) : !hasPayments && labels.pending ? (
        <div className="flex items-center gap-2 p-3 bg-gray-50 dark:bg-gray-700/50 border border-gray-200 dark:border-gray-600 rounded-lg">
          <FileText className="w-4 h-4 text-gray-500 dark:text-gray-400 flex-shrink-0" />
          <div>
            <p className="text-sm font-semibold text-gray-700 dark:text-gray-300">{labels.pending.title}</p>
            <p className="text-xs text-gray-500 dark:text-gray-400">{labels.pending.desc}</p>
          </div>
        </div>
      ) : null}

      {/* Riwayat pembayaran — cicilan + pelunasan akhir */}
      {hasPayments && (
        <div className="rounded-lg border border-gray-200 dark:border-gray-700 overflow-hidden">
          <div className="px-3 py-2.5 flex items-center justify-between gap-2 bg-gray-50 dark:bg-gray-700/50">
            <div className="flex items-center gap-1.5">
              <History className="w-3.5 h-3.5 text-gray-500 dark:text-gray-400" />
              <span className="text-xs font-semibold uppercase tracking-wide text-gray-500 dark:text-gray-400">
                {td.paymentHistory}
              </span>
            </div>
            {!settled && (
              <span className="text-xs text-gray-500 dark:text-gray-400">
                {td.remaining} <span className="font-semibold text-gray-700 dark:text-gray-200">{formatCurrency(outstanding)}</span>
              </span>
            )}
          </div>
          <div className="divide-y divide-gray-100 dark:divide-gray-700">
            {paymentTxns.map((pt) => {
              const clickable = !!onShowRelatedTransaction;
              const isFinal = settled && pt.id === finalSettlementId;
              const portion = settledPortionOf(pt);
              // Selisih = bunga/ujrah/biaya yang ikut dibayar tapi tidak
              // mengurangi saldo piutang/hutang.
              const hasExtra = Math.abs(pt.amount - portion) > 0.5;
              return (
                <div
                  key={pt.id}
                  onClick={clickable ? () => onShowRelatedTransaction!(pt) : undefined}
                  className={`flex items-center justify-between gap-3 px-3 py-2.5 ${clickable ? 'cursor-pointer group' : ''}`}
                >
                  <div className="min-w-0">
                    <p className="text-xs text-gray-500 dark:text-gray-400">{formatDate(pt.date, locale)}</p>
                    <p className={`text-sm font-medium text-gray-700 dark:text-gray-200 truncate ${clickable ? 'group-hover:underline' : ''}`}>
                      {pt.description || (isFinal ? td.finalSettlement : labels.partialRow)}
                    </p>
                  </div>
                  <div className="text-right shrink-0">
                    <span
                      className={`text-sm font-semibold ${
                        moneyIn ? 'text-emerald-600 dark:text-emerald-400' : 'text-gray-700 dark:text-gray-200'
                      }`}
                    >
                      {moneyIn ? '+' : '−'}
                      {formatCurrency(portion)}
                    </span>
                    {hasExtra && (
                      <p className="text-[11px] text-gray-400 dark:text-gray-500">
                        {td.ofTotalPaid.replace('{amount}', formatCurrency(pt.amount))}
                      </p>
                    )}
                  </div>
                </div>
              );
            })}
            <div className="flex items-center justify-between px-3 py-2 bg-gray-50 dark:bg-gray-700/50">
              <span className="text-xs font-semibold text-gray-500 dark:text-gray-400">{labels.totalPaid}</span>
              <span className="text-sm font-bold text-gray-700 dark:text-gray-200">
                {formatCurrency(strategy.getTotal(transaction) - outstanding)}
              </span>
            </div>
          </div>
        </div>
      )}

      {/* Aksi — hanya saat belum lunas */}
      {!settled && mode === 'idle' && (
        <>
          <div className="flex items-stretch gap-2">
            <button
              onClick={() => setMode('confirm')}
              className="flex-[3] flex items-center justify-between gap-1.5 px-4 py-2 text-sm font-semibold rounded-xl border border-gray-300 dark:border-gray-600 text-emerald-600 dark:text-emerald-400 hover:bg-emerald-50 dark:hover:bg-emerald-900/20 transition-colors"
            >
              {labels.full}
              <ChevronRight className="w-4 h-4 shrink-0" />
            </button>
            {onPartialSettle && (
              <button
                onClick={() => setMode('partial')}
                className="btn-ghost flex-[2] flex items-center justify-between gap-1.5"
              >
                {labels.partial}
                <ChevronRight className="w-4 h-4 shrink-0" />
              </button>
            )}
            {extraActions}
          </div>
          {footer}
        </>
      )}

      {/* Konfirmasi pelunasan penuh + pratinjau jurnal */}
      {mode === 'confirm' && (
        <div className="rounded-lg border border-emerald-200 dark:border-emerald-700 bg-emerald-50 dark:bg-emerald-900/20 p-4 space-y-3">
          <p className="text-sm font-semibold text-emerald-700 dark:text-emerald-300">{labels.confirmTitle}</p>
          <div className="px-3 py-2 bg-white dark:bg-gray-800 rounded-md font-mono text-xs text-gray-600 dark:text-gray-300 border border-gray-200 dark:border-gray-700">
            Dr {moneyIn ? cashLabel : settledLabel} &nbsp;|&nbsp; Cr {moneyIn ? settledLabel : cashLabel} &nbsp;|&nbsp;{' '}
            {formatCurrency(outstanding)}
          </div>
          <div className="flex gap-2">
            <button
              onClick={() => {
                setMode('idle');
                onSettle(kind, transaction);
              }}
              disabled={settleLoading}
              className="btn-emerald-glow flex-1"
            >
              {settleLoading ? td.processing : labels.confirmYes}
            </button>
            <button onClick={() => setMode('idle')} disabled={settleLoading} className={CANCEL_BUTTON_CLASS}>
              {td.cancel}
            </button>
          </div>
        </div>
      )}

      {/* Input pelunasan sebagian / cicilan */}
      {mode === 'partial' && onPartialSettle && (
        <div className="rounded-lg border border-indigo-200 dark:border-indigo-700 bg-indigo-50/50 dark:bg-indigo-900/10 p-4 space-y-3">
          <p className="text-sm font-semibold text-indigo-700 dark:text-indigo-300">
            {labels.partialTitle.replace('{amount}', formatCurrency(outstanding))}
          </p>
          <CurrencyInputWithCalculator
            label={labels.amountLabel}
            displayValue={partialDisplay}
            onChange={(num, fmt) => {
              setPartialAmount(num);
              setPartialDisplay(fmt);
              setPartialError('');
            }}
            colorVariant="default"
          />
          {partialError && <p className="text-xs text-red-500 dark:text-red-400">{partialError}</p>}
          <div className="flex gap-2">
            <button onClick={submitPartial} disabled={partialLoading} className="btn-primary-glow flex-1">
              {partialLoading ? td.processing : td.recordPayment}
            </button>
            <button onClick={closePartial} disabled={partialLoading} className={CANCEL_BUTTON_CLASS}>
              {td.cancel}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
