import { beforeEach, describe, expect, it } from 'vitest';
import {
  buildMonitoringDataPoints,
  buildMonthlyProfitAndLossSeries,
  type MonitoringInterval,
} from '@/lib/monitoring';
import type { Locale } from '@/lib/i18n/types';
import { ACC, doubleEntryTxn, multiLineTxn, resetSeq } from './fixtures';

beforeEach(resetSeq);

describe('monitoring data aggregation', () => {
  it('uses journal-line revenue for multi-line entries and excludes settlements', () => {
    const transactions = [
      doubleEntryTxn({ date: '2026-04-01', category: 'EARN', amount: 1_373_000, debit: ACC.kas, credit: ACC.revenue }),
      multiLineTxn({
        date: '2026-04-05',
        category: 'EARN',
        amount: 1_987_000,
        lines: [
          { account: ACC.kas, debit: 1_987_000 },
          { account: ACC.revenue, credit: 1_987_000 },
        ],
      }),
      doubleEntryTxn({
        date: '2026-04-10',
        category: 'EARN',
        amount: 900_000,
        debit: ACC.kas,
        credit: ACC.piutang,
      }),
    ];

    const points = buildMonitoringDataPoints({
      transactions,
      period: 'monthly',
      interval: '1m',
      selectedYear: 2026,
      locale: 'id',
    });

    expect(points).toEqual([
      { label: 'Apr', earning: 3_360_000, expense: 0 },
    ]);
  });

  it('uses Income Statement expense classification, including tax and interest', () => {
    const transactions = [
      multiLineTxn({
        date: '2026-05-01',
        category: 'VAR',
        amount: 400_000,
        lines: [
          { account: ACC.cogs, debit: 400_000 },
          { account: ACC.kas, credit: 400_000 },
        ],
      }),
      doubleEntryTxn({
        date: '2026-05-02',
        category: 'TAX',
        amount: 25_000,
        debit: ACC.tax,
        credit: ACC.kas,
      }),
      doubleEntryTxn({
        date: '2026-05-03',
        category: 'FIN',
        amount: 75_000,
        debit: ACC.interest,
        credit: ACC.kas,
      }),
    ];

    const [point] = buildMonitoringDataPoints({
      transactions,
      period: 'monthly',
      interval: '1m',
      selectedYear: 2026,
      locale: 'id',
    });

    expect(point.expense).toBe(500_000);
  });

  it('includes future-dated entries within the selected month (accrual / piutang)', () => {
    const transactions = [
      multiLineTxn({
        date: '2099-12-22',
        category: 'EARN',
        amount: 1_358_379,
        lines: [
          { account: ACC.piutang, debit: 1_124_670 },
          { account: ACC.opexExpense, debit: 233_709 },
          { account: ACC.revenue, credit: 1_358_379 },
        ],
      }),
    ];

    const points = buildMonitoringDataPoints({
      transactions,
      period: 'monthly',
      interval: '1m',
      selectedYear: 2099,
      locale: 'id',
    });

    expect(points).toEqual([{ label: 'Des', earning: 1_358_379, expense: 233_709 }]);
  });

  it('writes month labels in the active language', () => {
    // Bulan yang namanya beda di kedua bahasa. Tengah bulan, supaya bulannya sama di
    // zona waktu mana pun ('YYYY-MM-DD' dibaca sebagai UTC).
    const transactions = ['2026-05-15', '2026-10-15', '2026-12-15'].map((date) =>
      doubleEntryTxn({ date, category: 'EARN', amount: 100_000, debit: ACC.kas, credit: ACC.revenue })
    );
    const labels = (locale: Locale, interval: MonitoringInterval) =>
      buildMonitoringDataPoints({ transactions, period: 'monthly', interval, selectedYear: 2026, locale })
        .map((point) => point.label);

    expect(labels('id', '1m')).toEqual(['Mei', 'Okt', 'Des']);
    expect(labels('en', '1m')).toEqual(['May', 'Oct', 'Dec']);

    for (const interval of ['1d', '3d', '1w'] as const) {
      expect(labels('id', interval)[2]).toMatch(/^\d+ Des$/);
      expect(labels('en', interval)[2]).toMatch(/^Dec \d+$/);
    }
  });

  it('keeps dashboard monthly sparklines consistent with multi-line revenue', () => {
    const transactions = [
      doubleEntryTxn({ date: '2026-05-01', category: 'EARN', amount: 700_000, debit: ACC.kas, credit: ACC.revenue }),
      multiLineTxn({
        date: '2026-05-02',
        category: 'EARN',
        amount: 4_759_000,
        lines: [
          { account: ACC.kas, debit: 4_759_000 },
          { account: ACC.revenue, credit: 4_759_000 },
        ],
      }),
    ];

    const series = buildMonthlyProfitAndLossSeries(transactions, 2026);

    expect(series.revenue[4]).toBe(5_459_000);
    expect(series.netProfit[4]).toBe(5_459_000);
  });
});
