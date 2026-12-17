import { useState, useEffect } from 'react';
import { fetchReportInputs, useLedgerRevision } from '@/lib/ledger';
import {
  calculateIncomeStatementMetrics,
  calculateBalanceSheet,
  calculateCashFlow,
  computeSummary,
  filterTransactionsByDateRange,
  filterTransactionsUpToDate,
} from '@shared/calculations';
import type {
  Transaction,
  FinancialSummary,
  IncomeStatementMetrics,
  BalanceSheetData,
  CashFlowData,
} from '@shared/types';

interface UseReportsResult {
  incomeStatement: {
    summary: FinancialSummary | null;
    metrics: IncomeStatementMetrics | null;
    transactions: Transaction[];
  };
  balanceSheet: BalanceSheetData | null;
  cashFlow: CashFlowData | null;
  isLoading: boolean;
  error: Error | null;
}

export function useReports(
  businessId: string,
  startDate: string,
  endDate: string
): UseReportsResult {
  const [incomeStatement, setIncomeStatement] = useState<UseReportsResult['incomeStatement']>({
    summary: null,
    metrics: null,
    transactions: [],
  });
  const [balanceSheet, setBalanceSheet] = useState<BalanceSheetData | null>(null);
  const [cashFlow, setCashFlow] = useState<CashFlowData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);
  const revision = useLedgerRevision();

  useEffect(() => {
    if (!businessId || !startDate || !endDate) {
      setIsLoading(false);
      return;
    }

    let current = true; // false once a newer load has started
    const fetchReportData = async () => {
      try {
        setIsLoading(true);

        const { transactions: allTxs, accounts, capital } = await fetchReportInputs(businessId);
        if (!current) return;

        // Filter by date range
        const filtered = filterTransactionsByDateRange(allTxs, startDate, endDate);

        // Calculate income statement
        const summary = computeSummary(filtered, allTxs, accounts, startDate, endDate);
        const metrics = calculateIncomeStatementMetrics(summary);

        // Calculate balance sheet (cumulative up to endDate)
        const bs = calculateBalanceSheet(
          filterTransactionsUpToDate(allTxs, endDate),
          capital,
          accounts,
          new Date(endDate)
        );

        // Calculate cash flow
        const cf = calculateCashFlow(filtered, capital, allTxs, startDate);

        setIncomeStatement({ summary, metrics, transactions: filtered });
        setBalanceSheet(bs);
        setCashFlow(cf);
        setError(null);
      } catch (err) {
        if (current) setError(err instanceof Error ? err : new Error('Unknown error'));
      } finally {
        if (current) setIsLoading(false);
      }
    };

    fetchReportData();
    return () => {
      current = false;
    };
  }, [businessId, startDate, endDate, revision]);

  return {
    incomeStatement,
    balanceSheet,
    cashFlow,
    isLoading,
    error,
  };
}
