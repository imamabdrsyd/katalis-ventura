import { useState, useEffect } from 'react';
import { fetchReportInputs, useLedgerRevision } from '@/lib/ledger';
import { formatDateInput } from '@/lib/formatters';
import {
  calculateFinancialSummary,
  calculateBalanceSheet,
  calculateInvestedCapital,
  calculateROI,
  computeSummary,
  filterTransactionsByDateRange,
  calculateCategoryCounts,
} from '@shared/calculations';
import type { Transaction, FinancialSummary, BalanceSheetData } from '@shared/types';

interface UseDashboardResult {
  transactions: Transaction[];
  summary: FinancialSummary | null;
  roi: number;
  /** Start of the period the ROI covers (YYYY-MM-DD); not limited to `year`. */
  roiSince: string | null;
  balanceSheet: BalanceSheetData | null;
  categoryCounts: Record<string, number>;
  isLoading: boolean;
  error: Error | null;
}

export function useDashboard(businessId: string, year: number, month?: number): UseDashboardResult {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [summary, setSummary] = useState<FinancialSummary | null>(null);
  const [roi, setRoi] = useState(0);
  const [roiSince, setRoiSince] = useState<string | null>(null);
  const [balanceSheet, setBalanceSheet] = useState<BalanceSheetData | null>(null);
  const [categoryCounts, setCategoryCounts] = useState<Record<string, number>>({});
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);
  const revision = useLedgerRevision();

  useEffect(() => {
    if (!businessId) {
      setTransactions([]);
      setSummary(null);
      setIsLoading(false);
      return;
    }

    let current = true; // false once a newer load has started
    const fetchData = async () => {
      try {
        setIsLoading(true);

        const { transactions: allTxs, accounts, capital, operationsStartDate } =
          await fetchReportInputs(businessId);
        if (!current) return;

        // Calculate date range
        const startDate = formatDateInput(new Date(year, month ?? 0, 1));
        const endDate = formatDateInput(
          month !== undefined ? new Date(year, month + 1, 0) : new Date(year + 1, 0, 0)
        );

        const filtered = filterTransactionsByDateRange(allTxs, startDate, endDate);

        // Calculate metrics
        const financialSummary = computeSummary(filtered, allTxs, accounts, startDate, endDate);
        const counts = calculateCategoryCounts(filtered);
        const bs = calculateBalanceSheet(allTxs, capital, accounts, new Date());

        // ROI covers the whole operating period, as on the web dashboard
        const operatingTxs = operationsStartDate
          ? allTxs.filter((t) => t.date >= operationsStartDate)
          : allTxs;
        const roiValue = calculateROI(
          calculateFinancialSummary(operatingTxs).netProfit,
          calculateInvestedCapital(allTxs, capital).grossInvestedCapital
        );

        setTransactions(filtered);
        setSummary(financialSummary);
        setRoi(roiValue);
        setRoiSince(operationsStartDate ?? allTxs.at(-1)?.date ?? null);
        setBalanceSheet(bs);
        setCategoryCounts(counts);
        setError(null);
      } catch (err) {
        if (current) setError(err instanceof Error ? err : new Error('Unknown error'));
      } finally {
        if (current) setIsLoading(false);
      }
    };

    fetchData();
    return () => {
      current = false;
    };
  }, [businessId, year, month, revision]);

  return {
    transactions,
    summary,
    roi,
    roiSince,
    balanceSheet,
    categoryCounts,
    isLoading,
    error,
  };
}
