'use client';

import { useState, useMemo, useEffect, useRef, useId, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import dynamic from 'next/dynamic';
import { motion, useReducedMotion, type Variants } from 'framer-motion';
import { ChevronLeft, ChevronRight, TrendingUp, BarChart3, Target, Wallet, ClipboardList, ArrowUpRight, ArrowDownLeft, ArrowRight } from 'lucide-react';
import { useDashboard } from '@/hooks/useDashboard';
import { useLanguage } from '@/context/LanguageContext';
import { calculateFinancialSummary, calculateCategoryCounts, calculateIncomeStatementMetrics, applyDepreciationToSummary, buildFixedAssetCostMap, calculateCashFlow } from '@/lib/calculations';
import { calculateDepreciationSummary } from '@/lib/accounting/depreciation';
import { formatCurrency, formatPercentage, formatDateShort } from '@/lib/utils';
import { CategoryBadge } from '@/components/ui/CategoryBadge';
import { Sparkline } from '@/components/ui/Sparkline';
import { AnimatedNumber } from '@/components/ui/AnimatedNumber';
import { EmptyState } from '@/components/ui/EmptyState';
import { FxMiniWidget } from '@/components/market/FxMiniWidget';
import { TransactionDetailModal } from '@/components/transactions/TransactionDetailModal';
import { isTradeReceivableTransaction, isSettled, isSettlementEntry, getOutstandingAmount } from '@/lib/accounting/guidance/receivableSettlement';
import type { Transaction } from '@/types';
import { buildMonthlyProfitAndLossSeries } from '@/lib/monitoring';
import { lastDayOfMonthLocal } from '@/lib/utils/date';

// Lazy-load chart components — chart.js (~6.2 MB) only loads when charts render
const MonitoringChart = dynamic(() => import('@/components/charts/MonitoringChart'), {
  loading: () => <div className="animate-pulse h-80 bg-gray-200 dark:bg-gray-700 rounded-lg" />,
});
const ExpenseBreakdownChart = dynamic(() => import('@/components/charts/ExpenseBreakdownChart'), {
  loading: () => <div className="animate-pulse h-80 bg-gray-200 dark:bg-gray-700 rounded-lg" />,
});
const CapTableWidget = dynamic(() => import('@/components/dashboard/CapTableWidget'), {
  loading: () => <div className="animate-pulse h-60 bg-gray-200 dark:bg-gray-700 rounded-2xl" />,
});

const DASHBOARD_ITEM_VARIANTS: Variants = {
  // hidden state pakai opacity 1 supaya konten tidak pernah invisible —
  // mencegah kondisi blank kalau framer animation tidak ter-trigger pada re-mount.
  hidden: { opacity: 1, y: 0, scale: 1 },
  visible: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: { duration: 0.45, ease: [0.22, 1, 0.36, 1] },
  },
};

const DASHBOARD_STAGGER_VARIANTS: Variants = {
  hidden: {},
  visible: {
    transition: {
      staggerChildren: 0.08,
      delayChildren: 0.05,
    },
  },
};

const formatAnimatedCurrency = (value: number) => formatCurrency(value);

/** Badge perubahan nominal (▲ hijau naik / ▼ merah turun) di pojok kartu KPI. */
function DeltaBadge({ value, title }: { value: number; title: string }) {
  const tone = value === 0
    ? 'bg-gray-100 dark:bg-gray-700 text-gray-500 dark:text-gray-400'
    : value > 0
      ? 'bg-emerald-50 dark:bg-emerald-900/30 text-emerald-600 dark:text-emerald-400'
      : 'bg-red-50 dark:bg-red-900/30 text-red-500 dark:text-red-400';
  return (
    <div
      className={`inline-flex items-center gap-0.5 text-[11px] font-semibold px-2 py-0.5 rounded-full tabular-nums ${tone}`}
      title={title}
    >
      {value >= 0 ? (
        <ArrowUpRight className="w-3 h-3" strokeWidth={2.5} aria-hidden="true" />
      ) : (
        <ArrowDownLeft className="w-3 h-3" strokeWidth={2.5} aria-hidden="true" />
      )}
      <span className="sr-only">{title}: </span>
      <span>{value >= 0 ? '+' : '−'}{formatCurrency(Math.abs(value))}</span>
    </div>
  );
}
const formatAnimatedPercentage = (value: number) => formatPercentage(value);

function formatRelativeTime(createdAt: string, txDate: string): string {
  const now = new Date();
  const created = new Date(createdAt);
  const diffMs = now.getTime() - created.getTime();
  const diffSec = Math.floor(diffMs / 1000);
  const diffMin = Math.floor(diffSec / 60);
  const diffHour = Math.floor(diffMin / 60);
  const diffDay = Math.floor(diffHour / 24);
  const diffWeek = Math.floor(diffDay / 7);

  if (diffSec < 60) return `${diffSec}s ago`;
  if (diffMin < 60) return `${diffMin}m ago`;
  if (diffHour < 24) return `${diffHour}h ago`;
  if (diffDay < 7) return `${diffDay}d ago`;
  if (diffWeek === 1) return `${diffWeek}w ago`;
  return formatDateShort(txDate);
}

export default function DashboardPage() {
  const {
    business,
    businessLoading,
    canManageTransactions,
    transactions,
    accounts,
    transactionsLoading,
    balanceSheet,
    summary: allTimeSummary,
    investedCapital,
  } = useDashboard();

  const router = useRouter();
  const { t } = useLanguage();
  const shouldReduceMotion = useReducedMotion();
  const monthPillId = useId();

  // --- Global year + month filter ---
  const [selectedYear, setSelectedYear] = useState<number>(() => new Date().getFullYear());
  // Default bulan berjalan — pertanyaan pertama pemilik usaha adalah "bulan ini
  // untung atau rugi?", dan semua laporan juga default ke bulan ini.
  const [selectedMonth, setSelectedMonth] = useState<number | null>(() => new Date().getMonth()); // null = Yearly, 0-11 = specific month
  const [detailTransaction, setDetailTransaction] = useState<Transaction | null>(null);
  const userPickedYearRef = useRef(false);
  const dashboardAnimationKey = `${selectedYear}-${selectedMonth ?? 'year'}-${transactionsLoading ? 'loading' : 'ready'}`;

  const MONTH_LABELS = t.dashboard.months;

  // Strip bulan bisa lebih lebar dari layar — geser otomatis supaya pil yang
  // terpilih (default: bulan berjalan, mis. Desember) langsung terlihat tanpa
  // user harus slide dulu. Pertama kali tanpa animasi, selanjutnya smooth.
  const monthScrollRef = useRef<HTMLDivElement>(null);
  const monthScrolledOnceRef = useRef(false);
  const isPageLoading = businessLoading || transactionsLoading;
  useEffect(() => {
    const container = monthScrollRef.current;
    if (!container) return;
    const active = container.querySelector<HTMLElement>('[data-month-active="true"]');
    if (!active) return;
    const containerRect = container.getBoundingClientRect();
    const activeRect = active.getBoundingClientRect();
    const target =
      container.scrollLeft +
      (activeRect.left - containerRect.left) -
      (container.clientWidth - activeRect.width) / 2;
    container.scrollTo({
      left: Math.max(0, target),
      behavior: !monthScrolledOnceRef.current || shouldReduceMotion ? 'auto' : 'smooth',
    });
    monthScrolledOnceRef.current = true;
  }, [selectedMonth, selectedYear, MONTH_LABELS, isPageLoading, shouldReduceMotion]);

  // Bulan kalender saat ini — ditandai bold meski bukan bulan terpilih.
  // Hanya berlaku saat tahun terpilih == tahun berjalan.
  const now = new Date();
  const currentMonthIndex = selectedYear === now.getFullYear() ? now.getMonth() : -1;

  const selectedPeriodLabel = selectedMonth === null
    ? `${t.dashboard.yearly} ${selectedYear}`
    : `${MONTH_LABELS[selectedMonth]} ${selectedYear}`;

  const availableYears = useMemo(() => {
    const years = new Set<number>();
    transactions.forEach((t) => years.add(new Date(t.date).getFullYear()));
    const sorted = Array.from(years).sort();
    if (sorted.length === 0) sorted.push(new Date().getFullYear());
    return sorted;
  }, [transactions]);

  // Kalau bulan berjalan belum punya transaksi, snap ke bulan terakhir yang ada
  // datanya (dan tahunnya) supaya pembukaan pertama tidak menampilkan Rp0 semua.
  // Hanya berlaku untuk initial render — setelah user ganti periode manual, biarkan.
  useEffect(() => {
    if (userPickedYearRef.current) return;
    if (transactions.length === 0) return;
    const today = new Date();
    const hasDataIn = (y: number, m: number) =>
      transactions.some((tx) => {
        const d = new Date(tx.date);
        return d.getFullYear() === y && d.getMonth() === m;
      });
    if (hasDataIn(today.getFullYear(), today.getMonth())) return;
    // Transaksi terbaru yang tidak di masa depan (recurring terjadwal diabaikan).
    let latest: Date | null = null;
    for (const tx of transactions) {
      const d = new Date(tx.date);
      if (d > today) continue;
      if (!latest || d > latest) latest = d;
    }
    if (!latest) return;
    userPickedYearRef.current = true; // snap sekali saja
    setSelectedYear(latest.getFullYear());
    setSelectedMonth(latest.getMonth());
  }, [transactions]);

  const minYear = availableYears[0];
  const maxYear = availableYears[availableYears.length - 1];

  const yearTransactions = useMemo(
    () => transactions.filter((t) => new Date(t.date).getFullYear() === selectedYear),
    [transactions, selectedYear]
  );

  const filteredTransactions = useMemo(
    () => selectedMonth === null
      ? yearTransactions
      : yearTransactions.filter((t) => new Date(t.date).getMonth() === selectedMonth),
    [yearTransactions, selectedMonth]
  );

  // Periode start/end untuk depresiasi: cocokkan dengan filter year/month aktif.
  // Yearly → 1 Jan s/d 31 Des tahun terpilih. Monthly → 1 s/d akhir bulan terpilih.
  const periodRange = useMemo(() => {
    if (selectedMonth === null) {
      return { start: new Date(selectedYear, 0, 1), end: new Date(selectedYear, 11, 31) };
    }
    return {
      start: new Date(selectedYear, selectedMonth, 1),
      end: new Date(selectedYear, selectedMonth + 1, 0),
    };
  }, [selectedYear, selectedMonth]);

  // Ringkasan laba-rugi satu periode, termasuk penyusutan — dipakai untuk periode
  // terpilih DAN periode pembanding supaya keduanya apel-ke-apel.
  const summarizePeriod = useCallback(
    (periodTxns: Transaction[], start: Date, end: Date) => {
      const baseSummary = calculateFinancialSummary(periodTxns);
      if (!accounts.length) return baseSummary;
      // Cost map dari SEMUA transaksi (cumulative) — konsisten dgn useIncomeStatement.
      const fixedAssetCosts = buildFixedAssetCostMap(transactions);
      const depSummary = calculateDepreciationSummary(
        accounts,
        (accountId) => fixedAssetCosts.get(accountId) ?? 0,
        end,
        start
      );
      return applyDepreciationToSummary(baseSummary, depSummary.periodDepreciation);
    },
    [accounts, transactions]
  );

  const summary = useMemo(
    () => summarizePeriod(filteredTransactions, periodRange.start, periodRange.end),
    [summarizePeriod, filteredTransactions, periodRange]
  );

  // Periode pembanding: bulan sebelumnya (mode bulanan) atau tahun sebelumnya.
  const previousPeriod = useMemo(() => {
    const start = selectedMonth === null
      ? new Date(selectedYear - 1, 0, 1)
      : new Date(selectedYear, selectedMonth - 1, 1);
    const end = selectedMonth === null
      ? new Date(selectedYear - 1, 11, 31)
      : new Date(selectedYear, selectedMonth, 0);
    const txns = transactions.filter((tx) => {
      const d = new Date(tx.date);
      return selectedMonth === null
        ? d.getFullYear() === start.getFullYear()
        : d.getFullYear() === start.getFullYear() && d.getMonth() === start.getMonth();
    });
    const label = selectedMonth === null
      ? String(start.getFullYear())
      : start.getFullYear() === selectedYear
        ? MONTH_LABELS[start.getMonth()]
        : `${MONTH_LABELS[start.getMonth()]} ${start.getFullYear()}`;
    return {
      label,
      hasData: txns.length > 0,
      summary: summarizePeriod(txns, start, end),
    };
  }, [transactions, selectedYear, selectedMonth, summarizePeriod, MONTH_LABELS]);

  // Perubahan saldo kas selama periode terpilih ("uang saya bertambah/berkurang
  // berapa?") — saldo kas di kartu sendiri tetap posisi hari ini.
  const periodCashChange = useMemo(
    () => calculateCashFlow(filteredTransactions).netCashFlow,
    [filteredTransactions]
  );
  const categoryCounts = useMemo(() => calculateCategoryCounts(filteredTransactions), [filteredTransactions]);

  // --- Monthly series untuk sparkline KPI cards (basis: tahun terpilih) ---
  const monthlySeries = useMemo(
    () => buildMonthlyProfitAndLossSeries(yearTransactions, selectedYear),
    [yearTransactions, selectedYear]
  );

  // --- AR Tracker: outstanding piutang across all time, bucketed by age ---
  const arData = useMemo(() => {
    const today = new Date();
    const outstanding = transactions.filter(
      (tx) => isTradeReceivableTransaction(tx) && !isSettled(tx) && !isSettlementEntry(tx)
    );

    const buckets = { current: 0, b30: 0, b60: 0, b90: 0, over90: 0 };
    const byContact = new Map<string, number>();
    let total = 0;

    for (const tx of outstanding) {
      const amount = getOutstandingAmount(tx);
      if (amount <= 0) continue;
      total += amount;

      const txDate = new Date(tx.date);
      const days = Math.floor((today.getTime() - txDate.getTime()) / (1000 * 60 * 60 * 24));
      if (days <= 30) buckets.current += amount;
      else if (days <= 60) buckets.b30 += amount;
      else if (days <= 90) buckets.b60 += amount;
      else if (days <= 120) buckets.b90 += amount;
      else buckets.over90 += amount;

      const contactName = tx.name || t.dashboard.unnamed;
      byContact.set(contactName, (byContact.get(contactName) || 0) + amount);
    }

    const topDebtors = Array.from(byContact.entries())
      .map(([name, amt]) => ({ name, amount: amt }))
      .sort((a, b) => b.amount - a.amount)
      .slice(0, 3);

    return { total, buckets, topDebtors, count: outstanding.length, contactCount: byContact.size };
  }, [transactions]);
  // --- Revenue: growth comparison vs periode sebelumnya (bulan / tahun) ---
  const revenueGrowthData = useMemo(() => {
    const currentRevenue = summary.totalEarn;
    const prevRevenue = previousPeriod.summary.totalEarn;
    if (prevRevenue > 0) {
      return {
        growth: ((currentRevenue - prevRevenue) / prevRevenue) * 100,
        label: `vs ${previousPeriod.label}`,
      };
    }
    return { growth: null, label: null, isNew: currentRevenue > 0 };
  }, [summary.totalEarn, previousPeriod]);

  // Periode ROI:
  // - Jika business.operations_start_date di-set → hitung sejak tanggal tsb
  //   (operating period ROI: hanya menilai fase operasi aktif).
  // - Jika tidak → fallback ke tanggal transaksi pertama
  //   (holding period return: sejak modal pertama dikeluarkan).
  // NOTE: harus di atas early-return supaya order hooks stabil.
  const roiPeriod = useMemo(() => {
    if (transactions.length === 0) return null;

    let earliest: Date;
    let basis: 'operations_start' | 'first_transaction';

    if (business?.operations_start_date) {
      earliest = new Date(business.operations_start_date);
      basis = 'operations_start';
    } else {
      earliest = new Date(transactions[0].date);
      for (const t of transactions) {
        const d = new Date(t.date);
        if (d < earliest) earliest = d;
      }
      basis = 'first_transaction';
    }

    const now = new Date();
    const months = Math.max(
      1,
      (now.getFullYear() - earliest.getFullYear()) * 12 + (now.getMonth() - earliest.getMonth())
    );
    const sinceLabel = `${MONTH_LABELS[earliest.getMonth()]} ${earliest.getFullYear()}`;
    return { months, sinceLabel, basis };
  }, [transactions, MONTH_LABELS, business?.operations_start_date]);

  if (businessLoading || transactionsLoading) {
    return (
      <div className="p-4 md:p-8 animate-pulse">
        {/* Filter bar skeleton */}
        <div className="h-9 w-full max-w-2xl bg-gray-200 dark:bg-gray-700 rounded-lg mb-6" />
        {/* Stats cards skeleton — 4 kolom */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          {[0, 1, 2, 3].map((i) => (
            <div key={i} className="h-32 bg-gray-200 dark:bg-gray-700 rounded-2xl" />
          ))}
        </div>
        {/* Charts skeleton — 2 kolom */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
          <div className="h-80 bg-gray-200 dark:bg-gray-700 rounded-2xl" />
          <div className="h-80 bg-gray-200 dark:bg-gray-700 rounded-2xl" />
        </div>
        {/* Recent transactions skeleton */}
        <div className="h-64 bg-gray-200 dark:bg-gray-700 rounded-2xl" />
      </div>
    );
  }

  const recentTransactions = transactions.slice(0, 10);

  // --- Profit/Loss: net margin & expense ratio ---
  const netMargin =
    summary.totalEarn > 0
      ? (summary.netProfit / summary.totalEarn) * 100
      : null;


  // --- ROI: Net Profit / invested capital ---
  // Jika operations_start_date di-set, hitung net profit hanya dari transaksi
  // sejak tanggal tsb (operating ROI). Jika tidak, pakai net profit all-time
  // (holding period return). Penyebut (invested capital) tetap all-time karena
  // modal investor sudah masuk sejak hari pertama, terlepas dari kapan bisnis
  // mulai beroperasi.
  const roiNetProfit = (() => {
    if (!business?.operations_start_date) return allTimeSummary.netProfit;
    const opStart = new Date(business.operations_start_date);
    const operatingTxns = transactions.filter((t) => new Date(t.date) >= opStart);
    return calculateFinancialSummary(operatingTxns).netProfit;
  })();

  const roi = investedCapital.grossInvestedCapital > 0
    ? (roiNetProfit / investedCapital.grossInvestedCapital) * 100
    : 0;
  const remainingCapitalRoi = investedCapital.remainingInvestedCapital > 0
    ? (roiNetProfit / investedCapital.remainingInvestedCapital) * 100
    : 0;

  // --- Cash Balance: runway in months (uses all-time data, not year-filtered) ---
  const totalAllTimeExpenses = allTimeSummary.totalOpex + allTimeSummary.totalVar + allTimeSummary.totalTax + allTimeSummary.totalInterest;
  const avgMonthlyExpense = (() => {
    if (totalAllTimeExpenses === 0) return 0;
    const expenseMonths = new Set(
      transactions
        .filter((t) => {
          if (t.category === 'OPEX' || t.category === 'TAX') return true;
          if (t.category !== 'VAR') return false;
          // Skip inventory purchases — bukan expense bulan tersebut
          return !(t.is_double_entry && t.debit_account?.account_type === 'ASSET');
        })
        .map((t) => {
          const d = new Date(t.date);
          return `${d.getFullYear()}-${d.getMonth()}`;
        })
    ).size;
    return expenseMonths > 0 ? totalAllTimeExpenses / expenseMonths : totalAllTimeExpenses;
  })();

  const cashRunwayMonths =
    avgMonthlyExpense > 0 && balanceSheet.assets.cash > 0
      ? Math.floor(balanceSheet.assets.cash / avgMonthlyExpense)
      : null;

  const profitDelta = summary.netProfit - previousPeriod.summary.netProfit;

  const periodStartStr = selectedMonth === null
    ? `${selectedYear}-01-01`
    : `${selectedYear}-${String(selectedMonth + 1).padStart(2, '0')}-01`;
  const periodEndStr = selectedMonth === null
    ? `${selectedYear}-12-31`
    : lastDayOfMonthLocal(selectedYear, selectedMonth);


  return (
    <div className="p-4 pb-24 md:p-8">
      {/* Halaman ini tidak punya judul terlihat — desainnya langsung masuk ke
          filter periode. h1 sr-only supaya hierarki heading tetap benar dan
          screen reader punya nama halaman untuk dilompati. */}
      <h1 className="sr-only">{t.nav.dashboard}</h1>

      {/* Global Year + Month Filter */}
      <div className="flex items-center gap-3 mb-6">
        {/* Year nav pill — fixed, tidak ikut scroll */}
        <div className="flex-shrink-0 inline-flex items-center gap-0.5 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl shadow-sm p-1">
          <button
            onClick={() => {
              userPickedYearRef.current = true;
              setSelectedYear((y) => y - 1);
            }}
            disabled={selectedYear <= minYear}
            aria-label="Previous year"
            className="p-1.5 rounded-lg text-gray-500 dark:text-gray-400 hover:bg-white dark:hover:bg-gray-700 hover:text-gray-700 dark:hover:text-gray-200 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <span className="px-2 text-sm font-bold text-gray-800 dark:text-gray-100 min-w-[3rem] text-center tabular-nums">
            {selectedYear}
          </span>
          <button
            onClick={() => {
              userPickedYearRef.current = true;
              setSelectedYear((y) => y + 1);
            }}
            disabled={selectedYear >= maxYear}
            aria-label="Next year"
            className="p-1.5 rounded-lg text-gray-500 dark:text-gray-400 hover:bg-white dark:hover:bg-gray-700 hover:text-gray-700 dark:hover:text-gray-200 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>

        {/* Month tabs — scrollable */}
        <div className="flex-1 min-w-0 rounded-full bg-[#EEF0F2] dark:bg-gray-800 p-1 overflow-hidden">
          <div ref={monthScrollRef} className="overflow-x-auto [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]">
            <div className="inline-flex items-center min-w-max">
              <button
                onClick={() => {
                  userPickedYearRef.current = true;
                  setSelectedMonth(null);
                }}
                data-month-active={selectedMonth === null}
                className={`relative px-4 py-1.5 text-sm rounded-full transition-colors ${
                  selectedMonth === null
                    ? 'text-primary-500 dark:text-primary-400 font-bold'
                    : 'text-gray-500 dark:text-gray-400 font-normal hover:text-gray-700 dark:hover:text-gray-200'
                }`}
              >
                {selectedMonth === null && (
                  <motion.span
                    layoutId={monthPillId}
                    className="absolute inset-0 bg-white dark:bg-gray-700 rounded-full shadow-sm"
                    transition={shouldReduceMotion ? { duration: 0 } : { type: 'spring', stiffness: 380, damping: 32 }}
                  />
                )}
                <span className="relative">{t.dashboard.yearly}</span>
              </button>
              {MONTH_LABELS.map((label, i) => (
                <button
                  key={i}
                  onClick={() => {
                    userPickedYearRef.current = true;
                    setSelectedMonth(i);
                  }}
                  data-month-active={selectedMonth === i}
                  className={`relative px-4 py-1.5 text-sm rounded-full transition-colors ${
                    selectedMonth === i
                      ? 'text-primary-500 dark:text-primary-400 font-bold'
                      : i === currentMonthIndex
                        ? 'text-gray-700 dark:text-gray-200 font-bold hover:text-gray-900 dark:hover:text-white'
                        : 'text-gray-500 dark:text-gray-400 font-normal hover:text-gray-700 dark:hover:text-gray-200'
                  }`}
                >
                  {selectedMonth === i && (
                    <motion.span
                      layoutId={monthPillId}
                      className="absolute inset-0 bg-white dark:bg-gray-700 rounded-full shadow-sm"
                      transition={shouldReduceMotion ? { duration: 0 } : { type: 'spring', stiffness: 380, damping: 32 }}
                    />
                  )}
                  <span className="relative">{label}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
        <FxMiniWidget className="hidden xl:flex flex-shrink-0" />
      </div>

      {/* Stats Cards */}
      <motion.div
        className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6"
        initial={false}
        animate="visible"
        variants={shouldReduceMotion ? undefined : DASHBOARD_STAGGER_VARIANTS}
      >
        {/* Urutan untuk pemilik usaha: untung/rugi → uang di mana → omzet → ROI (metrik investor). */}
        {/* Profit / Loss */}
        <motion.div variants={shouldReduceMotion ? undefined : DASHBOARD_ITEM_VARIANTS}>
          <div
            className="card h-full cursor-pointer flex flex-col group"
            onClick={() => router.push(`/income-statement?startDate=${periodStartStr}&endDate=${periodEndStr}&scrollTo=net-income`)}
          >
            <div className="flex items-start justify-between mb-3">
              <div className="w-10 h-10 rounded-xl bg-gray-100 dark:bg-gray-700 text-gray-500 dark:text-gray-400 flex items-center justify-center transition-colors duration-200 group-hover:bg-gray-900 group-hover:text-white dark:group-hover:bg-gray-100 dark:group-hover:text-gray-900">
                <BarChart3 className="w-5 h-5" />
              </div>
              {!transactionsLoading && previousPeriod.hasData && (
                <DeltaBadge
                  value={profitDelta}
                  title={t.dashboard.profitChangeVs.replace('{period}', previousPeriod.label)}
                />
              )}
            </div>
            <div className="text-[11px] font-semibold text-gray-400 dark:text-gray-500 uppercase tracking-wider mb-1 transition-colors duration-200 group-hover:text-gray-900 dark:group-hover:text-gray-100">{t.dashboard.profitLoss}</div>
            <div className={`text-xl md:text-2xl font-bold break-all tabular-nums ${summary.netProfit === 0 ? 'text-gray-500 dark:text-gray-400' : summary.netProfit > 0 ? 'text-emerald-500 dark:text-emerald-400' : 'text-red-500 dark:text-red-400'}`}>
              {transactionsLoading ? '...' : (
                <AnimatedNumber
                  value={summary.netProfit}
                  formatter={formatAnimatedCurrency}
                  replayKey={dashboardAnimationKey}
                />
              )}
            </div>
            <div className="text-xs text-gray-500 dark:text-gray-400 mt-1">
              {transactionsLoading
                ? '...'
                : netMargin !== null
                  ? t.dashboard.margin.replace('{n}', netMargin.toFixed(1))
                  : '—'}
              {!transactionsLoading && previousPeriod.hasData && (
                <span className="text-gray-400 dark:text-gray-500"> · {t.dashboard.vsMonth.replace('{month}', previousPeriod.label)}</span>
              )}
            </div>
            {monthlySeries.netProfit.some((v) => v !== 0) && (
              <div className={`mt-auto pt-3 ${summary.netProfit >= 0 ? 'text-emerald-500 dark:text-emerald-400' : 'text-red-500 dark:text-red-400'}`}>
                <Sparkline data={monthlySeries.netProfit} height={28} variant="bar" />
              </div>
            )}
          </div>
        </motion.div>

        {/* Cash Balance */}
        <motion.div variants={shouldReduceMotion ? undefined : DASHBOARD_ITEM_VARIANTS}>
          <div
            className="card h-full cursor-pointer flex flex-col group"
            onClick={() => router.push('/balance-sheet?focus=cash')}
          >
            <div className="flex items-start justify-between mb-3">
              <div className="w-10 h-10 rounded-xl bg-gray-100 dark:bg-gray-700 text-gray-500 dark:text-gray-400 flex items-center justify-center transition-colors duration-200 group-hover:bg-gray-900 group-hover:text-white dark:group-hover:bg-gray-100 dark:group-hover:text-gray-900">
                <Wallet className="w-5 h-5" />
              </div>
              {!transactionsLoading && periodCashChange !== 0 && (
                <DeltaBadge
                  value={periodCashChange}
                  title={t.dashboard.cashChangeInPeriod.replace('{period}', selectedPeriodLabel)}
                />
              )}
            </div>
            <div className="text-[11px] font-semibold text-gray-400 dark:text-gray-500 uppercase tracking-wider mb-1 transition-colors duration-200 group-hover:text-gray-900 dark:group-hover:text-gray-100">{t.dashboard.cashBalance}</div>
            <div className="text-xl md:text-2xl font-bold text-gray-900 dark:text-gray-100 break-all tabular-nums">
              {transactionsLoading ? '...' : (
                <AnimatedNumber
                  value={balanceSheet.assets.cash}
                  formatter={formatAnimatedCurrency}
                  replayKey={dashboardAnimationKey}
                />
              )}
            </div>
            <div className="text-xs text-gray-500 dark:text-gray-400 mt-1">
              {t.dashboard.cashAndBank}
              {cashRunwayMonths !== null && cashRunwayMonths > 0 && (
                <span className="text-gray-400 dark:text-gray-500"> · {t.dashboard.cashRunway.replace('{n}', String(cashRunwayMonths))}</span>
              )}
            </div>
            {/* Runway bar: 12 bulan = full — mt-auto agar sejajar bawah dengan kartu lain */}
            <div className="mt-auto pt-3">
            <div className="h-1.5 rounded-full bg-gray-100 dark:bg-gray-700 overflow-hidden">
              {!transactionsLoading && cashRunwayMonths !== null && cashRunwayMonths > 0 && (
                <div
                  className={`h-full rounded-full ${cashRunwayMonths >= 3 ? 'bg-primary-500 dark:bg-primary-400' : 'bg-red-400 dark:bg-red-500'}`}
                  style={{ width: `${Math.min(100, (cashRunwayMonths / 12) * 100)}%` }}
                />
              )}
            </div>
            </div>
          </div>
        </motion.div>
        {/* Revenue */}
        <motion.div variants={shouldReduceMotion ? undefined : DASHBOARD_ITEM_VARIANTS}>
          <div
            className="card h-full cursor-pointer flex flex-col group"
            onClick={() => router.push(`/transactions?category=EARN&start=${periodStartStr}&end=${periodEndStr}`)}
          >
            <div className="flex items-start justify-between mb-3">
              <div className="w-10 h-10 rounded-xl bg-gray-100 dark:bg-gray-700 text-gray-500 dark:text-gray-400 flex items-center justify-center transition-colors duration-200 group-hover:bg-gray-900 group-hover:text-white dark:group-hover:bg-gray-100 dark:group-hover:text-gray-900">
                <TrendingUp className="w-5 h-5" />
              </div>
              {!transactionsLoading && revenueGrowthData.growth !== null && (
                <div className={`inline-flex items-center gap-0.5 text-[11px] font-semibold px-2 py-0.5 rounded-full ${revenueGrowthData.growth === 0 ? 'bg-gray-100 dark:bg-gray-700 text-gray-500 dark:text-gray-400' : revenueGrowthData.growth > 0 ? 'bg-emerald-50 dark:bg-emerald-900/30 text-emerald-600 dark:text-emerald-400' : 'bg-red-50 dark:bg-red-900/30 text-red-500 dark:text-red-400'}`}>
                  {revenueGrowthData.growth >= 0 ? (
                    <ArrowUpRight className="w-3 h-3" strokeWidth={2.5} />
                  ) : (
                    <ArrowDownLeft className="w-3 h-3" strokeWidth={2.5} />
                  )}
                  <span>{Math.abs(revenueGrowthData.growth).toFixed(1)}%</span>
                </div>
              )}
              {!transactionsLoading && revenueGrowthData.growth === null && revenueGrowthData.isNew && (
                <div className="text-[11px] text-gray-500 dark:text-gray-400">
                  {t.dashboard.noComparisonData}
                </div>
              )}
            </div>
            <div className="text-[11px] font-semibold text-gray-400 dark:text-gray-500 uppercase tracking-wider mb-1 transition-colors duration-200 group-hover:text-gray-900 dark:group-hover:text-gray-100">{t.dashboard.revenue}</div>
            <div className="text-xl md:text-2xl font-bold text-gray-900 dark:text-gray-100 break-all tabular-nums">
              {transactionsLoading ? '...' : (
                <AnimatedNumber
                  value={summary.totalEarn}
                  formatter={formatAnimatedCurrency}
                  replayKey={dashboardAnimationKey}
                />
              )}
            </div>
            <div className="text-xs text-gray-500 dark:text-gray-400 mt-1">
              {transactionsLoading ? '...' : t.dashboard.transactionsIn.replace('{n}', String(categoryCounts.EARN))}
              {revenueGrowthData.label && <span className="text-gray-400 dark:text-gray-500"> · {revenueGrowthData.label}</span>}
            </div>
            {monthlySeries.revenue.some((v) => v > 0) && (
              <div className="mt-auto pt-3 text-emerald-500 dark:text-emerald-400">
                <Sparkline data={monthlySeries.revenue} height={28} variant="area" />
              </div>
            )}
          </div>
        </motion.div>

        {/* ROI */}
        <motion.div variants={shouldReduceMotion ? undefined : DASHBOARD_ITEM_VARIANTS}>
          <div className="card h-full flex flex-col group">
            <div className="flex items-start justify-between mb-3">
              <div className="w-10 h-10 rounded-xl bg-gray-100 dark:bg-gray-700 text-gray-500 dark:text-gray-400 flex items-center justify-center transition-colors duration-200 group-hover:bg-gray-900 group-hover:text-white dark:group-hover:bg-gray-100 dark:group-hover:text-gray-900">
                <Target className="w-5 h-5" />
              </div>
              {!transactionsLoading && investedCapital.remainingInvestedCapital > 0 && (
                <div
                  className="text-[11px] font-semibold"
                  title={t.dashboard.remainingCapitalRoiTooltip}
                >
                  <span className="text-gray-500 dark:text-gray-400">
                    {t.dashboard.remainingCapitalRoi.replace('{n}', '').trim()}{' '}
                  </span>
                  <span className={remainingCapitalRoi === 0 ? 'text-gray-500 dark:text-gray-400' : remainingCapitalRoi > 0 ? 'text-emerald-600 dark:text-emerald-400' : 'text-red-500 dark:text-red-400'}>
                    {formatPercentage(remainingCapitalRoi)}
                  </span>
                </div>
              )}
            </div>
            <div className="text-[11px] font-semibold text-gray-400 dark:text-gray-500 uppercase tracking-wider mb-1 transition-colors duration-200 group-hover:text-gray-900 dark:group-hover:text-gray-100">{t.dashboard.roi}</div>
            <div className={`text-xl md:text-2xl font-bold tabular-nums ${roi === 0 ? 'text-gray-500 dark:text-gray-400' : roi > 0 ? 'text-emerald-500 dark:text-emerald-400' : 'text-red-500 dark:text-red-400'}`}>
              {transactionsLoading ? '...' : (
                <AnimatedNumber
                  value={roi}
                  formatter={formatAnimatedPercentage}
                  replayKey={dashboardAnimationKey}
                />
              )}
            </div>
            <div className="text-xs text-gray-500 dark:text-gray-400 mt-1">
              {roiPeriod?.basis === 'operations_start'
                ? t.dashboard.roiPeriodSince.replace('{date}', roiPeriod.sinceLabel)
                : t.dashboard.allTime}
              {roiPeriod && (
                <span className="text-gray-400 dark:text-gray-500"> · {t.dashboard.roiPeriodMonths.replace('{n}', String(roiPeriod.months))}</span>
              )}
            </div>
            {/* Progress bar: clamp ke 30% target reference, sebelah kiri zero kalau negatif */}
            <div className="mt-auto pt-3">
            <div className="h-1.5 rounded-full bg-gray-100 dark:bg-gray-700 overflow-hidden relative">
              {!transactionsLoading && (() => {
                const target = 30; // reference: 30% ROI sebagai full bar
                const pct = Math.min(100, Math.abs(roi) / target * 100);
                const isNeg = roi < 0;
                return (
                  <div
                    className={`h-full rounded-full ${isNeg ? 'bg-red-400 dark:bg-red-500' : roi === 0 ? 'bg-gray-300 dark:bg-gray-600' : 'bg-primary-500 dark:bg-primary-400'}`}
                    style={{ width: `${pct}%` }}
                  />
                );
              })()}
            </div>
            </div>
          </div>
        </motion.div>

      </motion.div>

      {/* Monitoring Chart + Expense Breakdown */}
      <motion.div
        className="grid grid-cols-1 lg:grid-cols-3 gap-4 mb-6"
        initial={false}
        animate="visible"
        variants={shouldReduceMotion ? undefined : DASHBOARD_STAGGER_VARIANTS}
      >
        <motion.div className="lg:col-span-2 flex flex-col" variants={shouldReduceMotion ? undefined : DASHBOARD_ITEM_VARIANTS}>
          <MonitoringChart transactions={transactions} loading={transactionsLoading} selectedYear={selectedYear} />
        </motion.div>
        <motion.div className="lg:col-span-1 flex flex-col" variants={shouldReduceMotion ? undefined : DASHBOARD_ITEM_VARIANTS}>
          <ExpenseBreakdownChart
            transactions={transactions}
            loading={transactionsLoading}
            selectedYear={selectedYear}
            selectedMonth={selectedMonth}
            periodLabel={selectedPeriodLabel}
          />
        </motion.div>
      </motion.div>

      {/* AR Tracker (Monitor Piutang) — hanya tampil bila ada piutang outstanding */}
      {arData.total > 0 && (
        <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-card border border-transparent dark:border-gray-700 p-4 md:p-6 mb-6 transition-all duration-200 hover:shadow-card-hover dark:hover:border-gray-600 hover:-translate-y-1">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-3">
              <h2 className="text-lg md:text-xl font-bold text-gray-800 dark:text-gray-100">{t.dashboard.arTrackerTitle}</h2>
              {arData.count > 0 && (
                <div className="flex items-center gap-1">
                  <span className="inline-flex items-center justify-center w-5 h-5 rounded-full bg-gray-100 dark:bg-gray-700 text-[10px] font-bold text-gray-600 dark:text-gray-300">
                    {arData.count}
                  </span>
                  <span className="text-xs text-gray-500 dark:text-gray-400 mr-1">{t.dashboard.arTrackerOutstandingLabel}</span>
                  <span className="text-xs text-gray-400 dark:text-gray-600 mr-1">{t.dashboard.arTrackerFrom}</span>
                  <span className="inline-flex items-center justify-center w-5 h-5 rounded-full bg-gray-100 dark:bg-gray-700 text-[10px] font-bold text-gray-600 dark:text-gray-300">
                    {arData.contactCount}{arData.contactCount > 1 ? '+' : ''}
                  </span>
                  <span className="text-xs text-gray-500 dark:text-gray-400">{t.dashboard.arTrackerContactsLabel}</span>
                </div>
              )}
            </div>
            <button
              onClick={() => router.push('/ar-ap')}
              aria-label={t.dashboard.viewAll}
              className="p-1.5 rounded-lg text-gray-400 dark:text-gray-500 hover:text-indigo-500 dark:hover:text-indigo-400 hover:bg-indigo-50 dark:hover:bg-indigo-900/30 transition-colors cursor-pointer"
            >
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Left: Total + aging breakdown */}
            <div className="lg:col-span-2">
              <div className="mb-4">
                <div className="text-xs font-semibold text-gray-400 dark:text-gray-500 uppercase tracking-wider mb-1">{t.dashboard.arTotalOutstanding}</div>
                <div className="text-2xl md:text-3xl font-bold text-gray-900 dark:text-gray-100 break-all tabular-nums">{formatCurrency(arData.total)}</div>
              </div>
              {/* Aging bar */}
              <div className="flex rounded-lg overflow-hidden h-2 bg-gray-100 dark:bg-gray-700 mb-3">
                {([
                  { key: 'current', value: arData.buckets.current, color: 'bg-[#6ec196]' },
                  { key: 'b30', value: arData.buckets.b30, color: 'bg-[#b9cc78]' },
                  { key: 'b60', value: arData.buckets.b60, color: 'bg-[#e8c772]' },
                  { key: 'b90', value: arData.buckets.b90, color: 'bg-[#e0a169]' },
                  { key: 'over90', value: arData.buckets.over90, color: 'bg-[#d47a72]' },
                ] as const)
                  .filter((b) => b.value > 0)
                  .map((b) => (
                    <div
                      key={b.key}
                      className={b.color}
                      style={{ width: `${(b.value / arData.total) * 100}%` }}
                      title={formatCurrency(b.value)}
                    />
                  ))}
              </div>
              {/* Aging chips */}
              <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
                {([
                  { label: t.arAp.current, value: arData.buckets.current, dot: 'bg-[#6ec196]' },
                  { label: t.arAp.days1to30, value: arData.buckets.b30, dot: 'bg-[#b9cc78]' },
                  { label: t.arAp.days31to60, value: arData.buckets.b60, dot: 'bg-[#e8c772]' },
                  { label: t.arAp.days61to90, value: arData.buckets.b90, dot: 'bg-[#e0a169]' },
                  { label: t.arAp.daysOver90, value: arData.buckets.over90, dot: 'bg-[#d47a72]' },
                ] as const).map((bucket) => (
                  <div key={bucket.label} className="p-3 bg-gray-50 dark:bg-gray-700/30 rounded-lg">
                    <div className="flex items-center gap-1.5 mb-1">
                      <div className={`w-1.5 h-1.5 rounded-full ${bucket.dot}`} />
                      <div className="text-[10px] font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">{bucket.label}</div>
                    </div>
                    <div className={`text-sm font-bold tabular-nums ${bucket.value === 0 ? 'text-gray-400 dark:text-gray-500' : 'text-gray-900 dark:text-gray-100'}`}>
                      {bucket.value === 0 ? '—' : formatCurrency(bucket.value)}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Right: Top debtors */}
            <div className="lg:col-span-1">
              <div className="text-xs font-semibold text-gray-400 dark:text-gray-500 uppercase tracking-wider mb-3">{t.dashboard.arTopDebtors}</div>
              <div className="space-y-2">
                {arData.topDebtors.map((debtor, idx) => {
                  const pct = (debtor.amount / arData.total) * 100;
                  return (
                    <div key={debtor.name} className="p-3 bg-gray-50 dark:bg-gray-700/30 rounded-lg">
                      <div className="flex items-center justify-between mb-1.5">
                        <div className="flex items-center gap-2 min-w-0">
                          <div className="w-5 h-5 rounded-full bg-indigo-100 dark:bg-indigo-900/40 text-indigo-600 dark:text-indigo-400 text-[10px] font-bold flex items-center justify-center flex-shrink-0">
                            {idx + 1}
                          </div>
                          <div className="text-sm font-medium text-gray-800 dark:text-gray-200 truncate">{debtor.name}</div>
                        </div>
                        <div className="text-sm font-bold text-gray-900 dark:text-gray-100 flex-shrink-0 ml-2 tabular-nums">
                          {formatCurrency(debtor.amount)}
                        </div>
                      </div>
                      <div className="h-1 bg-gray-200 dark:bg-gray-600 rounded-full overflow-hidden">
                        <div className="h-full bg-indigo-500 dark:bg-indigo-400 rounded-full" style={{ width: `${pct}%` }} />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Dual Panel: Financial Summary + Recent Transactions */}
      {transactions.length > 0 && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Financial Summary */}
          <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-card border border-transparent dark:border-gray-700 p-4 md:p-6 transition-all duration-200 hover:shadow-card-hover dark:hover:border-gray-600 hover:-translate-y-1">
            <div className="flex items-center justify-between gap-3 mb-4">
              <h2 className="text-lg md:text-xl font-bold text-gray-800 dark:text-gray-100">{t.dashboard.financialSummary}</h2>
              <span className="rounded-lg border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900 px-2.5 py-1 text-xs font-semibold text-gray-500 dark:text-gray-400">
                {selectedPeriodLabel}
              </span>
            </div>

            {/* Cap Table — kepemilikan dinamis dari akun is_stock */}
            <CapTableWidget transactions={transactions} loading={transactionsLoading} />

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {([
                { label: t.dashboard.earnings, cat: 'EARN', value: summary.totalEarn, count: categoryCounts.EARN },
                { label: t.dashboard.opex, cat: 'OPEX', value: summary.totalOpex, count: categoryCounts.OPEX },
                { label: t.dashboard.variable, cat: 'VAR', value: summary.totalVar, count: categoryCounts.VAR },
                { label: t.dashboard.capex, cat: 'CAPEX', value: summary.totalCapex, count: categoryCounts.CAPEX },
                { label: t.dashboard.taxes, cat: 'TAX', value: summary.totalTax, count: categoryCounts.TAX },
                { label: t.dashboard.financing, cat: 'FIN', value: summary.totalFin, count: categoryCounts.FIN },
              ] as const).map((item) => (
                <div key={item.label} className="p-3 bg-gray-50 dark:bg-gray-700/30 rounded-xl">
                  <div className="flex items-center justify-between">
                    <div className="text-sm text-gray-600 dark:text-gray-400">{item.label}</div>
                    <div className="text-xs text-gray-500 dark:text-gray-400 bg-gray-100 dark:bg-gray-600/50 px-2 py-0.5 rounded-full">{t.dashboard.records.replace('{n}', String(item.count))}</div>
                  </div>
                  <div className="text-base font-bold text-gray-900 dark:text-gray-100 mt-1 tabular-nums">{formatCurrency(item.value)}</div>
                </div>
              ))}
            </div>

            {/* Mini P&L Summary */}
            {(() => {
              const metrics = calculateIncomeStatementMetrics(summary);
              const hasRevenue = summary.totalEarn > 0;
              const rows = [
                { label: t.incomeStatement.grossProfit, value: summary.grossProfit, margin: hasRevenue ? metrics.grossMargin : null },
                { label: t.incomeStatement.operatingIncome, value: metrics.operatingIncome, margin: hasRevenue ? metrics.operatingMargin : null },
                { label: t.incomeStatement.netIncome, value: summary.netProfit, margin: hasRevenue ? metrics.netMargin : null, bold: true },
              ];
              return (
                <div className="mt-4 pt-4 border-t border-gray-100 dark:border-gray-700">
                  <p className="text-xs font-semibold text-gray-400 dark:text-gray-500 uppercase tracking-wider mb-2">{t.dashboard.financialResults}</p>
                  <div className="space-y-1.5">
                    {rows.map((row) => {
                      const isPositive = row.value >= 0;
                      return (
                        <div
                          key={row.label}
                          className={`flex items-center justify-between px-3 py-2 rounded-lg ${row.bold ? 'bg-gray-50 dark:bg-gray-700/40' : ''}`}
                        >
                          <span className={`text-sm ${row.bold ? 'font-bold text-gray-700 dark:text-gray-200' : 'text-gray-500 dark:text-gray-400'}`}>
                            {row.label}
                          </span>
                          <div className="flex items-center gap-2">
                            {row.margin !== null && (
                              <span className={`text-xs font-medium ${
                                row.bold
                                  ? row.margin >= 0 ? 'text-emerald-600 dark:text-emerald-400' : 'text-red-500 dark:text-red-400'
                                  : 'text-gray-500 dark:text-gray-400'
                              }`}>
                                {formatPercentage(row.margin)}
                              </span>
                            )}
                            <span className={`text-sm tabular-nums ${row.bold ? 'font-bold' : 'font-semibold'} ${
                              row.bold
                                ? isPositive ? 'text-emerald-600 dark:text-emerald-400' : 'text-red-500 dark:text-red-400'
                                : 'text-gray-700 dark:text-gray-200'
                            }`}>
                              {!isPositive && '('}
                              {formatCurrency(Math.abs(row.value))}
                              {!isPositive && ')'}
                            </span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              );
            })()}
          </div>

          {/* Recent Transactions */}
          <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-card border border-transparent dark:border-gray-700 p-4 md:p-6 transition-all duration-200 hover:shadow-card-hover dark:hover:border-gray-600 hover:-translate-y-1">
          <div className="flex items-center justify-between pb-4 border-b border-gray-100 dark:border-gray-700">
            <h2 className="text-lg md:text-xl font-bold text-gray-800 dark:text-gray-100">{t.dashboard.recentTransactions}</h2>
            <button
              onClick={() => router.push('/transactions')}
              aria-label={t.dashboard.viewAll}
              className="p-1.5 rounded-lg text-gray-400 dark:text-gray-500 hover:text-primary-500 dark:hover:text-primary-400 hover:bg-primary-50 dark:hover:bg-primary-900/30 transition-colors cursor-pointer"
            >
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full">
              <tbody className="divide-y divide-gray-100 dark:divide-gray-700">
                {recentTransactions.map((transaction) => {
                  const descriptionText = transaction.description || transaction.name;
                  const contactName = transaction.contact?.name || transaction.name;
                  const showContact = Boolean(contactName && contactName !== descriptionText);

                  return (
                    <tr
                      key={transaction.id}
                      role="button"
                      tabIndex={0}
                      onClick={() => setDetailTransaction(transaction)}
                      onKeyDown={(event) => {
                        if (event.key === 'Enter' || event.key === ' ') {
                          event.preventDefault();
                          setDetailTransaction(transaction);
                        }
                      }}
                      className="cursor-pointer transition-colors hover:bg-gray-50 dark:hover:bg-gray-700/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2 dark:focus-visible:ring-offset-gray-800"
                      title={t.dashboard.viewTransactionDetail}
                    >
                      {/* Kolom waktu disembunyikan di HP — empat kolom tidak
                          muat di layar telepon dan memaksa tabel geser mendatar.
                          Isinya dipindah jadi baris kecil di kolom deskripsi. */}
                      <td className="hidden sm:table-cell py-3 pr-4 text-sm text-gray-500 dark:text-gray-400 whitespace-nowrap">
                        {formatRelativeTime(transaction.created_at, transaction.date)}
                      </td>
                      <td className="py-3 pr-3 md:pr-4 max-w-[150px] sm:max-w-[220px]">
                        <div className="truncate text-sm font-medium text-gray-800 dark:text-gray-200">
                          {descriptionText}
                        </div>
                        {showContact && (
                          <div className="mt-0.5 truncate text-xs text-gray-400 dark:text-gray-500">
                            {contactName}
                          </div>
                        )}
                        <div className="mt-0.5 truncate text-xs text-gray-400 dark:text-gray-500 sm:hidden">
                          {formatRelativeTime(transaction.created_at, transaction.date)}
                        </div>
                      </td>
                      <td className="py-3 pr-3 md:pr-4">
                        <CategoryBadge category={transaction.category} size="xs" />
                      </td>
                      <td className={`py-3 text-sm font-semibold text-right whitespace-nowrap tabular-nums ${
                        transaction.amount === 0
                          ? 'text-gray-500 dark:text-gray-400'
                          : transaction.category === 'EARN'
                            ? 'text-emerald-500 dark:text-emerald-400'
                            : (transaction.category === 'VAR' || transaction.category === 'OPEX')
                              ? 'text-red-500 dark:text-red-400'
                              : 'text-gray-800 dark:text-gray-200'
                      }`}>
                        {transaction.category === 'EARN' ? '+' : ''}{formatCurrency(transaction.amount)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          </div>
        </div>
      )}

      {/* Empty State */}
      {!transactionsLoading && transactions.length === 0 && (
        <EmptyState
          className="mt-8"
          variant="accent"
          icon={ClipboardList}
          title={t.dashboard.noTransactions}
          description={
            canManageTransactions
              ? t.dashboard.noTransactionsDesc
              : t.dashboard.noTransactionsForBusiness
          }
          action={
            canManageTransactions ? (
              <button onClick={() => router.push('/transactions')} className="btn-primary">
                {t.dashboard.addFirstTransaction}
              </button>
            ) : undefined
          }
        />
      )}

      <TransactionDetailModal
        transaction={detailTransaction}
        isOpen={!!detailTransaction}
        onClose={() => setDetailTransaction(null)}
        allTransactions={transactions}
        onTransactionUpdated={setDetailTransaction}
      />
    </div>
  );
}
