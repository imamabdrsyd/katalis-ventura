'use client';

import { useMemo, type ReactNode } from 'react';
import { useLanguage } from '@/context/LanguageContext';
import { isCashAccount } from '@/lib/accounting/classification';
import { calculateAccountBalances, type InvestedCapitalMetrics } from '@/lib/calculations';
import {
  cashSteps,
  layoutWaterfall,
  percentCells,
  profitStepAccounts,
  profitSteps,
  revenueSources,
  type WaterfallBar,
} from '@/lib/dashboardBreakdown';
import { formatCurrency, formatNumber, formatPercentage } from '@/lib/utils';
import type { FinancialSummary, Transaction } from '@/types';

/** Ilustrasi mulai digambar saat sisi belakang kartu sudah menghadap ke depan. */
const REVEAL_DELAY = 0.32;
const REVEAL_STAGGER = 0.07;

const revealAt = (step: number) => ({ animationDelay: `${REVEAL_DELAY + step * REVEAL_STAGGER}s` });

const formatChange = (amount: number) => `${amount > 0 ? '+' : ''}${formatCurrency(amount)}`;

// ─────────────────── Laba/Rugi ───────────────────

interface ProfitBreakdownProps {
  summary: FinancialSummary;
  transactions: Transaction[];
  period: string;
  margin: number | null;
  previous: { label: string; netProfit: number } | null;
}

export function ProfitBreakdown({ summary, transactions, period, margin, previous }: ProfitBreakdownProps) {
  const { t } = useLanguage();
  const b = t.dashboard.breakdown;
  const accounts = useMemo(() => profitStepAccounts(transactions), [transactions]);
  const steps = profitSteps(summary);
  const isEmpty = steps.length === 1 && steps[0].delta === 0;

  const labels = {
    revenue: t.incomeStatement.revenue,
    cogs: t.incomeStatement.costOfRevenue,
    opex: t.incomeStatement.opex,
    depreciation: t.incomeStatement.depreciation,
    interest: t.incomeStatement.financingCosts,
    tax: t.incomeStatement.taxExpense,
  };

  const listAccounts = (names: string[] = []) => {
    const shown = names.slice(0, 2).join(', ');
    return names.length > 2 ? `${shown} ${b.more.replace('{n}', String(names.length - 2))}` : shown;
  };

  return (
    <>
      <Intro>{(isEmpty ? b.profitEmpty : b.profitIntro).replace('{period}', period)}</Intro>
      {!isEmpty && (
        <Waterfall
          steps={steps.map(({ key, delta }) => ({
            key,
            delta,
            label: labels[key],
            note: key === 'depreciation' ? b.depreciationNote : listAccounts(accounts[key]),
          }))}
          totalLabel={t.incomeStatement.netIncome}
          total={summary.netProfit}
          totalTone={summary.netProfit < 0 ? 'loss' : 'gain'}
        />
      )}
      <Notes
        items={[
          margin !== null && [t.dashboard.margin.replace('{n}', margin.toFixed(1)), b.marginNote],
          previous && [
            formatChange(summary.netProfit - previous.netProfit),
            b.profitDeltaNote
              .replace('{period}', previous.label)
              .replace('{amount}', formatCurrency(previous.netProfit)),
          ],
        ]}
      />
    </>
  );
}

// ─────────────────── Saldo Kas ───────────────────

interface CashBreakdownProps {
  transactions: Transaction[];
  balance: number;
  settingsCapital: number;
  period: string;
  periodChange: number;
  runwayMonths: number | null;
  monthlyCost: number;
}

export function CashBreakdown({
  transactions,
  balance,
  settingsCapital,
  period,
  periodChange,
  runwayMonths,
  monthlyCost,
}: CashBreakdownProps) {
  const { t } = useLanguage();
  const b = t.dashboard.breakdown;
  const steps = useMemo(
    () => cashSteps(transactions, balance, settingsCapital),
    [transactions, balance, settingsCapital]
  );
  const accounts = useMemo(
    () => calculateAccountBalances(transactions, isCashAccount).sort((x, y) => y.balance - x.balance),
    [transactions]
  );
  // Modal yang hanya diisi di pengaturan menambah saldo tanpa masuk rekening mana pun.
  const unassigned = balance - accounts.reduce((sum, account) => sum + account.balance, 0);

  const labels = {
    settingsCapital: [b.settingsCapital, b.settingsCapitalNote],
    financing: [b.financing, b.financingNote],
    investing: [b.investing, b.investingNote],
    operating: [b.operating, b.operatingNote],
    other: [b.other, ''],
  };

  return (
    <>
      <Intro>{steps.length === 0 ? b.cashEmpty : b.cashIntro}</Intro>
      {steps.length > 0 && (
        <Waterfall
          steps={steps.map(({ key, delta }) => ({ key, delta, label: labels[key][0], note: labels[key][1] }))}
          totalLabel={t.dashboard.cashBalance}
          total={balance}
          totalTone="neutral"
        />
      )}
      {accounts.length > 0 && (
        <div className="mt-5">
          <h3 className="text-xs font-semibold text-gray-500 dark:text-gray-400">{b.cashStoredIn}</h3>
          <ul className="mt-1.5 space-y-1">
            {[
              ...accounts.map((account) => ({ key: account.accountId, name: account.accountName, amount: account.balance })),
              ...(Math.abs(unassigned) >= 1 ? [{ key: 'unassigned', name: b.cashUnassigned, amount: unassigned }] : []),
            ].map(({ key, name, amount }) => (
              <li key={key} className="flex items-baseline justify-between gap-4 text-sm">
                <span className="min-w-0 truncate text-gray-600 dark:text-gray-300">{name}</span>
                <span className="shrink-0 font-medium tabular-nums text-gray-800 dark:text-gray-100">
                  {formatCurrency(amount)}
                </span>
              </li>
            ))}
          </ul>
        </div>
      )}
      <Notes
        items={[
          periodChange !== 0 && [formatChange(periodChange), b.cashDeltaNote.replace('{period}', period)],
          runwayMonths !== null && runwayMonths > 0 && [
            b.runway(runwayMonths),
            b.runwayNote.replace('{amount}', formatCurrency(monthlyCost)),
          ],
        ]}
      />
    </>
  );
}

// ─────────────────── Pendapatan ───────────────────

interface RevenueBreakdownProps {
  transactions: Transaction[];
  total: number;
  period: string;
  /** Jumlah "transaksi masuk" yang tertulis di kartu (semua transaksi berkategori EARN). */
  incomingCount: number;
  growth: number | null;
  previous: { label: string; revenue: number };
}

export function RevenueBreakdown({
  transactions,
  total,
  period,
  incomingCount,
  growth,
  previous,
}: RevenueBreakdownProps) {
  const { t } = useLanguage();
  const b = t.dashboard.breakdown;
  const { sources, rest, transactionCount } = useMemo(
    () => revenueSources(transactions, t.dashboard.unnamed),
    [transactions, t.dashboard.unnamed]
  );
  const otherIncoming = incomingCount - transactionCount;

  const formatShare = (amount: number) => {
    const share = (amount / total) * 100;
    return share > 0 && share < 1 ? '<1%' : `${Math.round(share)}%`;
  };

  return (
    <>
      <Intro>{(sources.length === 0 ? b.revenueEmpty : b.revenueIntro).replace('{period}', period)}</Intro>
      {sources.length > 0 && (
        <Waterfall
          steps={[
            // Kunci dari urutan: dua akun boleh bernama sama.
            ...sources.map((source, i) => ({
              key: String(i),
              delta: source.amount,
              label: source.label,
              note: total > 0 ? b.revenueSource(formatShare(source.amount), source.transactionCount) : '',
            })),
            ...(rest
              ? [{ key: 'rest', delta: rest.amount, label: b.revenueRest.replace('{n}', String(rest.sourceCount)), note: '' }]
              : []),
          ]}
          totalLabel={t.incomeStatement.totalRevenue}
          total={total}
          totalTone="neutral"
        />
      )}
      <Notes
        items={[
          growth !== null && [
            `${growth > 0 ? '+' : ''}${formatPercentage(growth, 1)}`,
            b.revenueGrowthNote
              .replace('{period}', previous.label)
              .replace('{amount}', formatCurrency(previous.revenue)),
          ],
          otherIncoming > 0 && [
            b.revenueCount(incomingCount),
            b.revenueCountNote(otherIncoming),
          ],
        ]}
      />
    </>
  );
}

// ─────────────────── ROI ───────────────────

interface RoiBreakdownProps {
  roi: number;
  remainingRoi: number;
  summary: FinancialSummary;
  capital: InvestedCapitalMetrics;
  period: { months: number; sinceLabel: string; basis: 'operations_start' | 'first_transaction' } | null;
  hasDepreciation: boolean;
}

export function RoiBreakdown({ roi, remainingRoi, summary, capital, period, hasDepreciation }: RoiBreakdownProps) {
  const { t } = useLanguage();
  const b = t.dashboard.breakdown;

  if (capital.grossInvestedCapital <= 0) return <Intro>{b.roiEmpty}</Intro>;

  const isLoss = roi < 0;
  const hasSettingsCapital = capital.grossInvestedCapital - capital.capitalInjections >= 1;
  const capitalNote = !hasSettingsCapital
    ? b.roiCapitalNote
    : capital.capitalInjections > 0
      ? b.roiCapitalMixedNote
      : b.roiCapitalSettingsNote;

  return (
    <>
      <Intro>
        {(isLoss ? b.roiLoss : b.roiGain)
          .replace('{base}', formatCurrency(100))
          .replace('{amount}', `Rp\u00a0${formatNumber(Number(Math.abs(roi).toFixed(2)))}`)}
      </Intro>
      <div className="mt-5 flex items-center gap-5 sm:gap-8">
        <div className="shrink-0">
          <div aria-hidden="true" className="grid grid-cols-10 gap-[3px]">
            {percentCells(roi).map((fill, i) => (
              <div
                key={i}
                className="relative h-2.5 w-2.5 overflow-hidden rounded-[2px] bg-gray-200 dark:bg-gray-700 sm:h-3.5 sm:w-3.5"
              >
                {fill > 0 && (
                  <div
                    className={`animate-bar-grow absolute inset-y-0 left-0 ${isLoss ? 'bg-red-400 dark:bg-red-500' : 'bg-primary-500 dark:bg-primary-400'}`}
                    style={{ width: `${fill * 100}%`, animationDelay: `${REVEAL_DELAY + i * 0.012}s` }}
                  />
                )}
              </div>
            ))}
          </div>
        </div>
        <dl className="min-w-0 flex-1 space-y-3">
          <FormulaRow
            label={t.incomeStatement.netIncome}
            note={b.roiProfitNote
              .replace('{revenue}', formatCurrency(summary.totalEarn))
              .replace('{costs}', formatCurrency(summary.totalEarn - summary.netProfit))}
            value={formatCurrency(summary.netProfit)}
          />
          <FormulaRow
            operator="÷"
            label={b.roiCapital}
            note={capitalNote}
            value={formatCurrency(capital.grossInvestedCapital)}
          />
          <div className="border-t border-gray-100 pt-3 dark:border-gray-700">
            <FormulaRow operator="=" label={t.dashboard.roi} value={formatPercentage(roi)} isResult />
          </div>
        </dl>
      </div>
      <p className="mt-3 text-xs text-gray-500 dark:text-gray-400">{isLoss ? b.roiLegendLoss : b.roiLegend}</p>
      <Notes
        items={[
          capital.remainingInvestedCapital > 0 && capital.ownerWithdrawals > 0 && [
            t.dashboard.remainingCapitalRoi.replace('{n}', formatPercentage(remainingRoi)),
            b.roiRemainingNote
              .replace('{amount}', formatCurrency(capital.remainingInvestedCapital))
              .replace('{withdrawn}', formatCurrency(capital.ownerWithdrawals)),
          ],
          period && [
            t.dashboard.roiPeriodMonths.replace('{n}', String(period.months)),
            (period.basis === 'operations_start' ? b.roiSinceOperations : b.roiSinceFirst)
              .replace('{date}', period.sinceLabel),
          ],
          hasDepreciation && [b.roiDepreciation, b.roiDepreciationNote],
        ]}
      />
    </>
  );
}

function FormulaRow({
  operator,
  label,
  note,
  value,
  isResult = false,
}: {
  operator?: string;
  label: string;
  note?: string;
  value: string;
  isResult?: boolean;
}) {
  return (
    <div>
      <div className="flex flex-wrap items-baseline justify-between gap-x-3">
        <dt className={`text-sm ${isResult ? 'font-bold text-gray-800 dark:text-gray-100' : 'text-gray-600 dark:text-gray-300'}`}>
          {operator && <span className="mr-1.5 text-gray-500 dark:text-gray-400">{operator}</span>}
          {label}
        </dt>
        <dd className={`text-sm tabular-nums text-gray-800 dark:text-gray-100 ${isResult ? 'font-bold' : 'font-semibold'}`}>
          {value}
        </dd>
      </div>
      {note && <dd className="text-[11px] leading-snug text-gray-500 dark:text-gray-400">{note}</dd>}
    </div>
  );
}

// ─────────────────── Bagian bersama ───────────────────

function Intro({ children }: { children: ReactNode }) {
  return <p className="mt-4 text-sm text-gray-600 dark:text-gray-300">{children}</p>;
}

/** Penjelasan angka kecil lain yang tertulis di kartu. Item `false`/`null` dilewati. */
function Notes({ items }: { items: Array<[string, string] | false | null> }) {
  const shown = items.filter((item): item is [string, string] => Array.isArray(item));
  if (shown.length === 0) return null;
  return (
    <dl className="mt-5 space-y-1.5 rounded-xl bg-gray-50 p-4 text-xs dark:bg-gray-700/30">
      {shown.map(([term, description]) => (
        <div key={term} className="sm:flex sm:gap-3">
          <dt className="shrink-0 font-semibold tabular-nums text-gray-800 dark:text-gray-100 sm:w-28">{term}</dt>
          <dd className="text-gray-500 dark:text-gray-400">{description}</dd>
        </div>
      ))}
    </dl>
  );
}

interface WaterfallStep {
  key: string;
  label: string;
  note: string;
  delta: number;
}

const TOTAL_TONES = {
  gain: { bar: 'bg-emerald-500 dark:bg-emerald-400', text: 'text-emerald-700 dark:text-emerald-400' },
  loss: { bar: 'bg-red-500 dark:bg-red-400', text: 'text-red-600 dark:text-red-400' },
  neutral: { bar: 'bg-gray-900 dark:bg-gray-100', text: 'text-gray-900 dark:text-gray-100' },
};

/**
 * Batang air terjun: tiap langkah mulai di ujung langkah sebelumnya, batang terakhir
 * adalah angka di kartu. Indigo pekat menambah, indigo muda mengurangi, sama dengan
 * batang minus di sparkline kartunya.
 */
function Waterfall({
  steps,
  totalLabel,
  total,
  totalTone,
}: {
  steps: WaterfallStep[];
  totalLabel: string;
  total: number;
  totalTone: keyof typeof TOTAL_TONES;
}) {
  const layout = layoutWaterfall(steps.map((step) => step.delta));
  const tone = TOTAL_TONES[totalTone];

  return (
    <div className="mt-4 grid grid-cols-[minmax(0,1fr)_auto] gap-x-4 sm:grid-cols-[minmax(0,10.5rem)_minmax(0,1fr)_auto]">
      {steps.map((step, i) => (
        <WaterfallRow
          key={step.key}
          label={
            <>
              <span className="block text-sm text-gray-600 dark:text-gray-300">{step.label}</span>
              {step.note && (
                <span className="line-clamp-2 text-[11px] leading-snug text-gray-500 dark:text-gray-400">{step.note}</span>
              )}
            </>
          }
          amount={<span className="text-sm font-semibold text-gray-800 dark:text-gray-100">{formatCurrency(step.delta)}</span>}
          bar={layout.bars[i]}
          barClassName={step.delta < 0 ? 'bg-primary-300 dark:bg-primary-400/40' : 'bg-primary-500 dark:bg-primary-400'}
          growFrom={step.delta < 0 ? 'right' : 'left'}
          previousEnd={i > 0 ? layout.bars[i - 1].end : null}
          hasNext
          zero={layout.zero}
          order={i}
        />
      ))}
      <WaterfallRow
        className="border-t border-gray-100 dark:border-gray-700"
        label={<span className="block text-sm font-bold text-gray-800 dark:text-gray-100">{totalLabel}</span>}
        amount={<span className={`text-sm font-bold ${tone.text}`}>{formatCurrency(total)}</span>}
        bar={layout.total}
        barClassName={tone.bar}
        growFrom={total < 0 ? 'right' : 'left'}
        previousEnd={layout.total.end}
        hasNext={false}
        zero={layout.zero}
        order={steps.length}
      />
    </div>
  );
}

const CONNECTOR = 'absolute hidden border-l border-dashed border-gray-300 dark:border-gray-600 sm:block';

/** Satu baris: label, batang, nominal. Di layar HP batangnya turun ke bawah label. */
function WaterfallRow({
  label,
  amount,
  bar,
  barClassName,
  growFrom,
  previousEnd,
  hasNext,
  zero,
  order,
  className = '',
}: {
  label: ReactNode;
  amount: ReactNode;
  bar: WaterfallBar;
  barClassName: string;
  growFrom: 'left' | 'right';
  previousEnd: number | null;
  hasNext: boolean;
  zero: number;
  order: number;
  className?: string;
}) {
  return (
    <div className={`col-span-full grid grid-cols-subgrid items-center py-2 sm:py-0 ${className}`}>
      <div className="min-w-0 sm:py-2">{label}</div>
      <div className="whitespace-nowrap text-right tabular-nums sm:order-3">{amount}</div>
      <div
        aria-hidden="true"
        className="relative col-span-full mt-1.5 h-2.5 sm:order-2 sm:col-span-1 sm:mt-0 sm:h-auto sm:self-stretch"
      >
        {zero > 0 && (
          <div className="absolute inset-y-0 w-px bg-gray-200 dark:bg-gray-600" style={{ left: `${zero}%` }} />
        )}
        {previousEnd !== null && (
          <div className={`${CONNECTOR} bottom-1/2 top-0`} style={{ left: `${previousEnd}%` }} />
        )}
        {hasNext && <div className={`${CONNECTOR} bottom-0 top-1/2`} style={{ left: `${bar.end}%` }} />}
        <div
          className="absolute top-1/2 h-2.5 -translate-y-1/2 sm:h-3.5"
          style={{ left: `${bar.left}%`, width: `${bar.width}%`, minWidth: 2 }}
        >
          <div
            className={`animate-bar-grow h-full rounded-[3px] ${barClassName}`}
            style={{ ...revealAt(order), transformOrigin: `${growFrom} center` }}
          />
        </div>
      </div>
    </div>
  );
}
