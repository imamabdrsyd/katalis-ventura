'use client';

import { Suspense, useEffect, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { Download, FileText, FileSpreadsheet, CheckCircle, AlertCircle, ArrowUpRight, ChevronDown } from 'lucide-react';
import { ReportsIcon } from '@/lib/navIcons';
import type { AccountBalanceLine } from '@/lib/calculations';
import { useBalanceSheet } from '@/hooks/useBalanceSheet';
import { useLanguage } from '@/context/LanguageContext';
import { formatCurrency } from '@/lib/utils';
import { ReportSkeleton } from '@/components/ui/PageSkeleton';
import { AnimatedNumber } from '@/components/ui/AnimatedNumber';

/**
 * Baris rincian per akun di bawah angka neraca; tiap baris membuka Buku Besar
 * akun tsb. `prominent` = baris utama seksi (liabilitas), bukan sub-baris.
 */
function AccountBreakdownRows({
  id,
  lines,
  linkTitle,
  prominent = false,
}: {
  id?: string;
  lines: AccountBalanceLine[];
  linkTitle: string;
  prominent?: boolean;
}) {
  return (
    <ul id={id} className={prominent ? '' : 'mb-1'}>
      {lines.map((line) => (
        <li key={line.accountId}>
          <Link
            href={`/general-ledger?account=${line.accountId}`}
            title={linkTitle}
            className={`group flex justify-between items-center rounded-lg transition-colors hover:bg-gray-50 dark:hover:bg-gray-800/60 ${
              prominent ? 'py-2 pl-4 min-h-[40px]' : 'py-1.5 pl-8 min-h-[36px] text-sm'
            }`}
          >
            <span className={`flex items-center gap-1 ${prominent ? 'text-gray-700 dark:text-gray-300' : 'text-gray-500 dark:text-gray-400'}`}>
              {line.accountName}
              <ArrowUpRight className="w-3.5 h-3.5 opacity-0 group-hover:opacity-100 transition-opacity" aria-hidden="true" />
            </span>
            <span
              className={`tabular-nums ${prominent ? 'font-semibold' : ''} ${
                line.balance < 0
                  ? 'text-red-500 dark:text-red-400'
                  : prominent
                    ? 'text-gray-900 dark:text-gray-100'
                    : 'text-gray-600 dark:text-gray-300'
              }`}
            >
              {formatCurrency(line.balance)}
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}

function BalanceSheetPageInner() {
  const { t, locale } = useLanguage();
  const {
    activeBusiness,
    loading,
    asOfDate,
    setAsOfDate,
    showExportMenu,
    setShowExportMenu,
    exportButtonRef,
    balanceSheet,
    capTable,
    isBalanced,
    cashBreakdown,
    liabilityBreakdown,
    handleExportPDF,
    handleExportExcel,
  } = useBalanceSheet();

  // ?focus=cash (dari kartu Saldo Kas di dashboard) → rincian rekening terbuka
  // dan baris Kas & Bank digulir ke layar.
  const searchParams = useSearchParams();
  const focusCash = searchParams.get('focus') === 'cash';
  const [cashExpanded, setCashExpanded] = useState(focusCash);
  useEffect(() => {
    if (!focusCash || loading) return;
    setCashExpanded(true);
    document.getElementById('bs-cash')?.scrollIntoView({ block: 'center' });
  }, [focusCash, loading]);

  if (loading) {
    return <ReportSkeleton />;
  }

  if (!activeBusiness) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="text-center">
          <ReportsIcon className="w-16 h-16 text-gray-400 dark:text-gray-600 mx-auto mb-4" />
          <p className="text-gray-500 dark:text-gray-400">{t.common.selectBusinessFirst}</p>
        </div>
      </div>
    );
  }

  // Berubah saat tanggal neraca ganti → animasi total berdetak ulang dari 0.
  const bsAnimationKey = asOfDate;

  const asOfLabel = new Date(asOfDate).toLocaleDateString(
    locale === 'id' ? 'id-ID' : 'en-US',
    { day: 'numeric', month: 'long', year: 'numeric' }
  );
  // DAR = Total Liabilities / Total Assets
  const dar = balanceSheet.assets.totalAssets > 0
    ? balanceSheet.liabilities.totalLiabilities / balanceSheet.assets.totalAssets
    : null;
  const darLabel = dar === null
    ? '-'
    : new Intl.NumberFormat(locale === 'id' ? 'id-ID' : 'en-US', {
      style: 'percent',
      minimumFractionDigits: 1,
      maximumFractionDigits: 1,
    }).format(dar);
  const darTone = dar === null
    ? 'text-gray-400 dark:text-gray-500'
    : dar <= 0.4
      ? 'text-emerald-600 dark:text-emerald-400'
      : dar <= 0.7
        ? 'text-amber-600 dark:text-amber-400'
        : 'text-red-600 dark:text-red-400';

  // DER = Total Liabilities / Total Equity
  const der = balanceSheet.equity.totalEquity > 0
    ? balanceSheet.liabilities.totalLiabilities / balanceSheet.equity.totalEquity
    : null;
  const derLabel = der === null
    ? '-'
    : new Intl.NumberFormat(locale === 'id' ? 'id-ID' : 'en-US', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(der) + 'x';
  const derTone = der === null
    ? 'text-gray-400 dark:text-gray-500'
    : der <= 1
      ? 'text-emerald-600 dark:text-emerald-400'
      : der <= 2
        ? 'text-amber-600 dark:text-amber-400'
        : 'text-red-600 dark:text-red-400';


  return (
    <div className="p-8 max-w-7xl mx-auto">
      {/* Header */}
      <div className="mb-6 flex items-center justify-between gap-4">
        <h1 className="text-3xl font-bold text-gray-800 dark:text-gray-100 flex items-center gap-3">
          <ReportsIcon className="page-icon" />
          {t.balanceSheetPage.title}
        </h1>

        {/* Controls: date picker + export */}
        <div className="flex items-center gap-3 flex-shrink-0">
          <div className="flex items-center gap-2">
            <input
              type="date"
              value={asOfDate}
              onChange={(e) => setAsOfDate(e.target.value)}
              className="input text-sm py-1.5 px-3"
            />
          </div>

          <div className="relative" ref={exportButtonRef}>
            <button
              onClick={() => setShowExportMenu(!showExportMenu)}
              className="btn-ghost flex items-center gap-2"
            >
              <Download className="w-4 h-4" />
              {t.common.export}
            </button>

            {showExportMenu && (
              <div className="absolute right-0 top-full mt-2 w-48 bg-white dark:bg-gray-800 rounded-lg shadow-lg border border-gray-200 dark:border-gray-700 py-2 z-10">
                <button
                  onClick={handleExportPDF}
                  className="w-full px-4 py-2 text-left text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 flex items-center gap-3"
                >
                  <FileText className="w-4 h-4 text-red-500" />
                  {t.common.exportPDF}
                </button>
                <button
                  onClick={handleExportExcel}
                  className="w-full px-4 py-2 text-left text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 flex items-center gap-3"
                >
                  <FileSpreadsheet className="w-4 h-4 text-green-500" />
                  {t.common.exportExcel}
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* As of Date Display */}
      <div className="mb-6 flex items-center justify-between">
        <p className="text-lg font-semibold text-gray-800 dark:text-gray-100">
          {t.balanceSheetPage.asOf.replace('{date}', asOfLabel)}
        </p>
        {activeBusiness.logo_url && (
          <img
            src={activeBusiness.logo_url}
            alt=""
            className="h-10 w-10 rounded-full object-cover"
          />
        )}
      </div>

      {/* Balance Sheet Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
        {/* ASSETS */}
        <div className="card-static flex flex-col">
          <div className="border-b-2 border-gray-300 dark:border-gray-600 pb-3 mb-6 flex items-center justify-between">
            <h2 className="text-xl font-bold text-gray-800 dark:text-gray-100 uppercase text-sm">
              {t.balanceSheetPage.assets}
            </h2>
            <div className="relative group flex items-center gap-1.5 cursor-default">
              <span className="text-[11px] font-semibold uppercase tracking-wide text-gray-400 dark:text-gray-500">DAR</span>
              <span className={`text-[11px] font-semibold tabular-nums ${darTone}`}>{darLabel}</span>
              <div className="absolute right-0 bottom-full mb-2 hidden group-hover:flex flex-col whitespace-nowrap bg-gray-800 dark:bg-gray-700 text-white text-xs rounded-md px-3 py-2 shadow-lg z-10 gap-0.5 pointer-events-none">
                <span className="font-semibold">{t.balanceSheetPage.debtToAssetRatio}</span>
                <span className="text-gray-300">{t.balanceSheetPage.debtRatioFormula}</span>
                <div className="absolute right-3 top-full w-0 h-0 border-x-4 border-x-transparent border-t-4 border-t-gray-800 dark:border-t-gray-700" />
              </div>
            </div>
          </div>

          <div className="flex flex-col flex-1 space-y-6">
            {/* Current Assets */}
            <div>
              <div className="flex items-center gap-2 mb-3 pb-2 border-b border-gray-200 dark:border-gray-700/60">
                <span className="w-1 h-3.5 rounded-full bg-blue-500 dark:bg-blue-400" />
                <h3 className="text-[11px] font-semibold uppercase tracking-[0.08em] text-blue-600 dark:text-blue-400">{t.balanceSheetPage.currentAssets}</h3>
              </div>
              {cashBreakdown.length > 0 ? (
                <div id="bs-cash" className="scroll-mt-24">
                  <button
                    type="button"
                    onClick={() => setCashExpanded((v) => !v)}
                    aria-expanded={cashExpanded}
                    aria-controls="bs-cash-breakdown"
                    className="w-full flex justify-between items-center py-2 pl-4 min-h-[44px] rounded-lg text-left hover:bg-gray-50 dark:hover:bg-gray-800/60 transition-colors"
                  >
                    <span className="flex items-center gap-1.5 text-gray-700 dark:text-gray-300">
                      {t.balanceSheetPage.cashAndBank}
                      <ChevronDown
                        className={`w-4 h-4 text-gray-400 transition-transform ${cashExpanded ? 'rotate-180' : ''}`}
                        aria-hidden="true"
                      />
                    </span>
                    <span className="font-semibold text-gray-900 dark:text-gray-100 tabular-nums">
                      {formatCurrency(balanceSheet.assets.cash)}
                    </span>
                  </button>
                  {cashExpanded && (
                    <AccountBreakdownRows id="bs-cash-breakdown" lines={cashBreakdown} linkTitle={t.balanceSheetPage.viewInLedger} />
                  )}
                </div>
              ) : (
                <div className="flex justify-between py-2 pl-4">
                  <span className="text-gray-700 dark:text-gray-300">{t.balanceSheetPage.cashAndBank}</span>
                  <span className="font-semibold text-gray-900 dark:text-gray-100 tabular-nums">
                    {formatCurrency(balanceSheet.assets.cash)}
                  </span>
                </div>
              )}
              {balanceSheet.assets.inventory !== 0 && (
                <div className="flex justify-between py-2 pl-4">
                  <span className="text-gray-700 dark:text-gray-300">{t.balanceSheetPage.inventory}</span>
                  <span className="font-semibold text-gray-900 dark:text-gray-100 tabular-nums">
                    {formatCurrency(balanceSheet.assets.inventory)}
                  </span>
                </div>
              )}
              {balanceSheet.assets.receivables !== 0 && (
                <div className="flex justify-between py-2 pl-4">
                  <span className="text-gray-700 dark:text-gray-300">{t.balanceSheetPage.accountsReceivable}</span>
                  <span className="font-semibold text-gray-900 dark:text-gray-100 tabular-nums">
                    {formatCurrency(balanceSheet.assets.receivables)}
                  </span>
                </div>
              )}
              {balanceSheet.assets.otherCurrentAssets !== 0 && (
                <div className="flex justify-between py-2 pl-4">
                  <span className="text-gray-700 dark:text-gray-300">{t.balanceSheetPage.otherCurrentAssets}</span>
                  <span className="font-semibold text-gray-900 dark:text-gray-100 tabular-nums">
                    {formatCurrency(balanceSheet.assets.otherCurrentAssets)}
                  </span>
                </div>
              )}
              <div className="flex justify-between py-3 bg-gray-50 dark:bg-gray-800 px-4 font-semibold border-t border-gray-200 dark:border-gray-700 mt-2">
                <span className="text-gray-800 dark:text-gray-100">{t.balanceSheetPage.totalCurrentAssets}</span>
                <span className="text-gray-900 dark:text-gray-100 tabular-nums">
                  {formatCurrency(balanceSheet.assets.totalCurrentAssets)}
                </span>
              </div>
            </div>

            {/* Fixed Assets */}
            <div className="flex flex-col flex-1">
              <div className="flex items-center gap-2 mb-3 pb-2 border-b border-gray-200 dark:border-gray-700/60">
                <span className="w-1 h-3.5 rounded-full bg-blue-500 dark:bg-blue-400" />
                <h3 className="text-[11px] font-semibold uppercase tracking-[0.08em] text-blue-600 dark:text-blue-400">{t.balanceSheetPage.fixedAssets}</h3>
              </div>
              <div className="flex justify-between py-2 pl-4">
                <span className="text-gray-700 dark:text-gray-300">{t.balanceSheetPage.acquisitionValue}</span>
                <span className="font-semibold text-gray-900 dark:text-gray-100 tabular-nums">
                  {formatCurrency(balanceSheet.assets.fixedAssets)}
                </span>
              </div>
              {balanceSheet.assets.accumulatedDepreciation > 0 && (
                <div className="flex justify-between py-2 pl-4">
                  <span className="text-gray-500 dark:text-gray-400 italic">{t.balanceSheetPage.accumulatedDepreciation}</span>
                  <span className="font-semibold text-red-500 dark:text-red-400 tabular-nums">
                    ({formatCurrency(balanceSheet.assets.accumulatedDepreciation)})
                  </span>
                </div>
              )}
              <div className="flex justify-between py-3 bg-gray-50 dark:bg-gray-800 px-4 font-semibold border-t border-gray-200 dark:border-gray-700 mt-2">
                <span className="text-gray-800 dark:text-gray-100">
                  {balanceSheet.assets.accumulatedDepreciation > 0 ? t.balanceSheetPage.netFixedAssets : t.balanceSheetPage.fixedAssets}
                </span>
                <span className="text-gray-900 dark:text-gray-100 tabular-nums">
                  {formatCurrency(balanceSheet.assets.totalFixedAssets)}
                </span>
              </div>
            </div>

            {/* Total Assets */}
            <div className="flex justify-between py-3 bg-gray-50 dark:bg-gray-800 px-4 font-bold border-t-2 border-gray-900 dark:border-gray-100 mt-auto">
              <span className="text-lg text-gray-800 dark:text-gray-100">{t.balanceSheetPage.totalAssets}</span>
              <span className="text-lg text-gray-900 dark:text-gray-100 tabular-nums">
                <AnimatedNumber value={balanceSheet.assets.totalAssets} formatter={formatCurrency} replayKey={bsAnimationKey} />
              </span>
            </div>
          </div>
        </div>

        {/* LIABILITIES & EQUITY */}
        <div className="card-static flex flex-col">
          <div className="border-b-2 border-gray-300 dark:border-gray-600 pb-3 mb-6 flex items-center justify-between">
            <h2 className="text-xl font-bold text-gray-800 dark:text-gray-100 uppercase text-sm">
              {t.balanceSheetPage.liabilitiesAndEquity}
            </h2>
            <div className="relative group flex items-center gap-1.5 cursor-default">
              <span className="text-[11px] font-semibold uppercase tracking-wide text-gray-400 dark:text-gray-500">DER</span>
              <span className={`text-[11px] font-semibold tabular-nums ${derTone}`}>{derLabel}</span>
              <div className="absolute right-0 bottom-full mb-2 hidden group-hover:flex flex-col whitespace-nowrap bg-gray-800 dark:bg-gray-700 text-white text-xs rounded-md px-3 py-2 shadow-lg z-10 gap-0.5 pointer-events-none">
                <span className="font-semibold">{t.balanceSheetPage.debtToEquityRatio}</span>
                <span className="text-gray-300">{t.balanceSheetPage.debtToEquityFormula}</span>
                <div className="absolute right-3 top-full w-0 h-0 border-x-4 border-x-transparent border-t-4 border-t-gray-800 dark:border-t-gray-700" />
              </div>
            </div>
          </div>

          <div className="flex flex-col flex-1 space-y-6">
            {/* Liabilities */}
            <div>
              <div className="flex items-center gap-2 mb-3 pb-2 border-b border-gray-200 dark:border-gray-700/60">
                <span className="w-1 h-3.5 rounded-full bg-amber-500 dark:bg-amber-400" />
                <h3 className="text-[11px] font-semibold uppercase tracking-[0.08em] text-amber-600 dark:text-amber-400">{t.balanceSheetPage.liabilities}</h3>
              </div>
              {/* Per akun (Hutang Usaha, Hutang Bank, …) — dulu satu baris "Pinjaman"
                  yang ikut menamai utang usaha & pajak sebagai pinjaman. */}
              {liabilityBreakdown.length > 0 ? (
                <AccountBreakdownRows lines={liabilityBreakdown} linkTitle={t.balanceSheetPage.viewInLedger} prominent />
              ) : (
                <div className="flex justify-between py-2 pl-4">
                  <span className="text-gray-700 dark:text-gray-300">{t.balanceSheetPage.loans}</span>
                  <span className="font-semibold text-gray-900 dark:text-gray-100 tabular-nums">
                    {formatCurrency(balanceSheet.liabilities.loans)}
                  </span>
                </div>
              )}
              <div className="flex justify-between py-3 bg-gray-50 dark:bg-gray-800 px-4 font-semibold border-t border-gray-200 dark:border-gray-700 mt-2">
                <span className="text-gray-800 dark:text-gray-100">{t.balanceSheetPage.totalLiabilities}</span>
                <span className="text-gray-800 dark:text-gray-100 tabular-nums">
                  <AnimatedNumber value={balanceSheet.liabilities.totalLiabilities} formatter={formatCurrency} replayKey={bsAnimationKey} />
                </span>
              </div>
            </div>

            {/* Equity */}
            <div className="flex flex-col flex-1">
              <div className="flex items-center gap-2 mb-3 pb-2 border-b border-gray-200 dark:border-gray-700/60">
                <span className="w-1 h-3.5 rounded-full bg-purple-500 dark:bg-purple-400" />
                <Link
                  href="/statement-of-changes-in-equity"
                  className="group inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.08em] text-purple-600 dark:text-purple-400 hover:text-purple-700 dark:hover:text-purple-300 transition-colors"
                  title={t.balanceSheetPage.viewChangesInEquity}
                >
                  {t.balanceSheetPage.equity}
                  <ArrowUpRight className="w-3 h-3 opacity-60 group-hover:opacity-100 transition-opacity" />
                </Link>
              </div>
              <div className="space-y-2">
                <div className="flex justify-between py-2 pl-4">
                  <span className="text-gray-700 dark:text-gray-300">{t.balanceSheetPage.paidInCapital}</span>
                  <span className="font-semibold text-gray-900 dark:text-gray-100 tabular-nums">
                    {formatCurrency(balanceSheet.equity.capital)}
                  </span>
                </div>
                {capTable.entries.length > 0 && capTable.totalContributed > 0 && (
                  <div className="pl-8 space-y-1.5 py-1">
                    {capTable.entries.map((entry) => (
                      <div key={entry.accountId} className="flex items-center justify-between text-sm">
                        <div className="flex items-center gap-2 min-w-0 flex-1 pr-3">
                          <span className="text-gray-500 dark:text-gray-400 truncate">
                            {entry.accountName}
                          </span>
                          <span className="inline-flex items-center px-1.5 py-0.5 rounded text-xs font-medium bg-gray-100 dark:bg-gray-700 text-gray-500 dark:text-gray-400 flex-shrink-0">
                            Share {entry.percentage.toFixed(2)}%
                          </span>
                        </div>
                        <div className="flex items-center flex-shrink-0">
                          <span className="text-gray-600 dark:text-gray-400 tabular-nums">
                            {formatCurrency(entry.contributed)}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
                <div className="flex justify-between py-2 pl-4">
                  <span className="text-gray-700 dark:text-gray-300">{t.balanceSheetPage.retainedEarnings}</span>
                  <span className={`font-semibold tabular-nums ${
                    balanceSheet.equity.retainedEarnings >= 0
                      ? 'text-emerald-500 dark:text-emerald-400'
                      : 'text-red-500 dark:text-red-400'
                  }`}>
                    {balanceSheet.equity.retainedEarnings < 0 ? '(' : ''}
                    {formatCurrency(Math.abs(balanceSheet.equity.retainedEarnings))}
                    {balanceSheet.equity.retainedEarnings < 0 ? ')' : ''}
                  </span>
                </div>
              </div>
              <div className="flex justify-between py-3 bg-gray-50 dark:bg-gray-800 px-4 font-semibold border-t border-gray-200 dark:border-gray-700 mt-2">
                <span className="text-gray-800 dark:text-gray-100">{t.balanceSheetPage.totalEquity}</span>
                <span className="text-gray-800 dark:text-gray-100 tabular-nums">
                  <AnimatedNumber value={balanceSheet.equity.totalEquity} formatter={formatCurrency} replayKey={bsAnimationKey} />
                </span>
              </div>
            </div>

            {/* Total Liabilities & Equity */}
            <div className="flex justify-between py-3 bg-gray-50 dark:bg-gray-800 px-4 font-bold border-t-2 border-gray-900 dark:border-gray-100 mt-auto">
              <span className="text-lg text-gray-800 dark:text-gray-100">
                {t.balanceSheetPage.totalLiabilitiesEquity}
              </span>
              <span className="text-lg text-gray-900 dark:text-gray-100 tabular-nums">
                <AnimatedNumber
                  value={balanceSheet.liabilities.totalLiabilities + balanceSheet.equity.totalEquity}
                  formatter={formatCurrency}
                  replayKey={bsAnimationKey}
                />
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Accounting Equation Validation */}
      <div className="card bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700">
        <div className="flex items-center gap-3">
          {isBalanced ? (
            <CheckCircle className="w-6 h-6 text-emerald-500 dark:text-emerald-400 flex-shrink-0" />
          ) : (
            <AlertCircle className="w-6 h-6 text-red-500 dark:text-red-400 flex-shrink-0" />
          )}
          <div className="flex-1">
            <p className="font-semibold text-gray-800 dark:text-gray-100">
              {isBalanced ? `\u2713 ${t.balanceSheetPage.balanced}` : `\u26A0\uFE0F ${t.balanceSheetPage.notBalanced}`}
            </p>
            <p className="text-sm mt-1 text-gray-500 dark:text-gray-400">
              {t.balanceSheetPage.totalAssets} ({formatCurrency(balanceSheet.assets.totalAssets)}) = {t.balanceSheetPage.totalLiabilities} ({formatCurrency(balanceSheet.liabilities.totalLiabilities)}) + {t.balanceSheetPage.totalEquity} ({formatCurrency(balanceSheet.equity.totalEquity)})
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function BalanceSheetPage() {
  return (
    <Suspense fallback={<ReportSkeleton />}>
      <BalanceSheetPageInner />
    </Suspense>
  );
}
