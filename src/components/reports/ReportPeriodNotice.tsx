'use client';

import { useMemo } from 'react';
import { CalendarSearch, Plus } from 'lucide-react';
import type { Transaction } from '@/types';
import { useLanguage } from '@/context/LanguageContext';
import { useBusinessContext } from '@/context/BusinessContext';
import { isManagerRole } from '@/lib/roles';
import { OPEN_QUICK_ADD_EVENT } from '@/components/transactions/FloatingQuickAdd';
import { firstDayOfMonthLocal, lastDayOfMonthLocal } from '@/lib/utils/date';

interface ReportPeriodNoticeProps {
  /** Semua transaksi posted bisnis (tanpa filter periode). */
  transactions: Transaction[];
  /** Transaksi di periode yang sedang dipilih. */
  filteredTransactions: Transaction[];
  /** Pindah ke periode lain — dipakai tombol "Lihat {bulan}". */
  onJumpToPeriod: (startDate: string, endDate: string) => void;
}

/**
 * Penjelasan saat laporan periode ini kosong, supaya pemilik usaha tidak
 * menatap laporan penuh Rp0 tanpa tahu kenapa:
 * - belum ada transaksi sama sekali → ajak catat transaksi pertama;
 * - ada transaksi, tapi bukan di periode ini → tombol ke bulan terakhir berdata.
 *
 * SENGAJA berupa banner di atas laporan, bukan pengganti laporan: bulan tanpa
 * transaksi tetap bisa punya beban penyusutan yang sah.
 */
export function ReportPeriodNotice({
  transactions,
  filteredTransactions,
  onJumpToPeriod,
}: ReportPeriodNoticeProps) {
  const { t } = useLanguage();
  const { userRole } = useBusinessContext();
  const canRecord = isManagerRole(userRole);

  // Bulan terakhir yang punya transaksi (abaikan tanggal masa depan, mis. recurring).
  const latestMonth = useMemo(() => {
    if (transactions.length === 0 || filteredTransactions.length > 0) return null;
    const today = new Date();
    let latest: Date | null = null;
    let latestAny: Date | null = null;
    for (const tx of transactions) {
      const d = new Date(tx.date);
      if (!latestAny || d > latestAny) latestAny = d;
      if (d <= today && (!latest || d > latest)) latest = d;
    }
    const target = latest ?? latestAny;
    if (!target) return null;
    const y = target.getFullYear();
    const m = target.getMonth();
    return {
      start: firstDayOfMonthLocal(y, m),
      end: lastDayOfMonthLocal(y, m),
      label: `${t.dashboard.months[m]} ${y}`,
    };
  }, [transactions, filteredTransactions.length, t.dashboard.months]);

  if (filteredTransactions.length > 0) return null;

  const rn = t.reportNotice;
  const noData = transactions.length === 0;
  if (!noData && !latestMonth) return null;

  return (
    <div
      role="status"
      className="card-static border border-primary-100 dark:border-primary-900/50 bg-primary-50/50 dark:bg-primary-950/20"
    >
      <div className="flex items-start gap-3">
        <div className="w-9 h-9 rounded-xl bg-white dark:bg-gray-800 text-primary-600 dark:text-primary-400 flex items-center justify-center flex-shrink-0">
          <CalendarSearch className="w-[18px] h-[18px]" aria-hidden="true" />
        </div>
        <div className="min-w-0">
          <p className="text-sm font-semibold text-gray-900 dark:text-gray-100">
            {noData ? rn.noTransactionsTitle : rn.emptyPeriodTitle}
          </p>
          <p className="text-sm text-gray-600 dark:text-gray-400 mt-0.5">
            {noData ? rn.noTransactionsDesc : rn.emptyPeriodDesc.replace('{period}', latestMonth!.label)}
          </p>
          {noData ? (
            canRecord && (
              <button
                type="button"
                onClick={() => window.dispatchEvent(new Event(OPEN_QUICK_ADD_EVENT))}
                className="btn-primary mt-3 inline-flex items-center gap-1.5 min-h-[40px] text-sm"
              >
                <Plus className="w-4 h-4" aria-hidden="true" />
                {rn.recordFirst}
              </button>
            )
          ) : (
            <button
              type="button"
              onClick={() => onJumpToPeriod(latestMonth!.start, latestMonth!.end)}
              className="btn-outline mt-3 min-h-[40px] text-sm"
            >
              {rn.viewPeriod.replace('{period}', latestMonth!.label)}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
