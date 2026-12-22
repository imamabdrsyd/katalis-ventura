'use client';

import { useEffect, useMemo, useState } from 'react';
import { ArrowRight, History } from 'lucide-react';
import type { Account, AuditLog } from '@/types';
import { formatDateTime } from '@/lib/utils';
import { getRecordAuditHistory, getFieldChanges, formatFieldName, formatAuditValue } from '@/lib/api/audit';
import { useLanguage } from '@/context/LanguageContext';
import { CollapsibleSection } from './CollapsibleSection';

/**
 * Tooltip nilai mentah di riwayat perubahan — nilai yang tampil sudah dipendekkan
 * (UUID dipotong, objek diringkas), jadi aslinya disimpan di `title`. Objek wajib
 * lewat JSON: `String()` hanya menghasilkan "[object Object]".
 */
function rawValueTitle(value: unknown): string | undefined {
  if (value === null || value === undefined) return undefined;
  return typeof value === 'object' ? JSON.stringify(value) : String(value);
}

const OPERATION_COLOR: Record<AuditLog['operation'], string> = {
  INSERT: 'text-emerald-600 dark:text-emerald-400',
  UPDATE: 'text-primary-600 dark:text-primary-400',
  DELETE: 'text-red-600 dark:text-red-400',
};

const OPERATION_DOT: Record<AuditLog['operation'], string> = {
  INSERT: 'bg-emerald-500',
  UPDATE: 'bg-primary-500',
  DELETE: 'bg-red-500',
};

/** Timeline riwayat perubahan transaksi — dimuat saat section dibuka. */
export function TransactionAuditHistory({
  transactionId,
  accounts,
}: {
  transactionId: string;
  accounts?: Account[];
}) {
  const { t, locale } = useLanguage();
  const [open, setOpen] = useState(false);
  const [auditHistory, setAuditHistory] = useState<AuditLog[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!open) return;
    setLoading(true);
    getRecordAuditHistory('transactions', transactionId)
      .then(setAuditHistory)
      .catch((error) => {
        console.error('Failed to load audit history:', error);
        setAuditHistory([]);
      })
      .finally(() => setLoading(false));
  }, [transactionId, open]);

  // Konteks format riwayat perubahan — tanpa ini nilai mentah DB (UUID akun,
  // ISO timestamp, enum huruf kecil) bocor apa adanya ke layar.
  const auditValueOptions = useMemo(() => {
    const accountById = new Map((accounts ?? []).map((a) => [a.id, a]));
    return {
      locale,
      resolveAccount: (id: string) => {
        const acc = accountById.get(id);
        return acc ? `${acc.account_code} · ${acc.account_name}` : undefined;
      },
      labels: {
        empty: t.transactionDetail.auditEmpty,
        yes: t.transactionDetail.auditYes,
        no: t.transactionDetail.auditNo,
        structured: t.transactionDetail.auditStructured,
        values: {
          draft: t.transactionDetail.draft,
          posted: t.transactionDetail.posted,
        } as Record<string, string>,
      },
    };
  }, [accounts, t, locale]);

  // Entri UPDATE yang seluruh perubahannya field tersembunyi (mis. hanya
  // updated_at/updated_by yang bergerak) akan tampil sebagai entri kosong —
  // kepala tanpa isi. Saring di sini supaya tidak ada baris hantu di timeline,
  // sekalian jadi dasar cek "tidak ada riwayat".
  const visibleAuditHistory = useMemo(
    () =>
      auditHistory
        .map((log) => ({ log, changes: getFieldChanges(log) }))
        .filter(({ log, changes }) => log.operation !== 'UPDATE' || changes.length > 0),
    [auditHistory]
  );

  const operationLabel: Record<AuditLog['operation'], string> = {
    INSERT: t.transactionDetail.opCreated,
    UPDATE: t.transactionDetail.opUpdated,
    DELETE: t.transactionDetail.opDeleted,
  };

  return (
    <CollapsibleSection
      icon={History}
      title={t.transactionDetail.changeHistory}
      open={open}
      onToggle={() => setOpen(!open)}
    >
      <div className="mt-4 space-y-3">
        {loading ? (
          <div className="text-center py-4 text-gray-500 dark:text-gray-400">
            {t.transactionDetail.loadingHistory}
          </div>
        ) : visibleAuditHistory.length === 0 ? (
          <div className="text-center py-4 text-gray-500 dark:text-gray-400">
            {t.transactionDetail.noHistory}
          </div>
        ) : (
          <ol className="space-y-5">
            {visibleAuditHistory.map(({ log, changes }, index) => {
              const isLast = index === visibleAuditHistory.length - 1;

              return (
                <li key={log.id} className="relative pl-5">
                  {/* Rel timeline — disembunyikan di entri terakhir supaya
                      garisnya tidak menjuntai ke ruang kosong. */}
                  {!isLast && (
                    <span
                      aria-hidden
                      className="absolute left-[3px] top-4 -bottom-5 w-px bg-gray-200 dark:bg-gray-700"
                    />
                  )}
                  <span
                    aria-hidden
                    className={`absolute left-0 top-[7px] w-[7px] h-[7px] rounded-full ${OPERATION_DOT[log.operation]}`}
                  />

                  <div className="flex flex-wrap items-baseline gap-x-2">
                    <span className={`text-sm font-semibold ${OPERATION_COLOR[log.operation]}`}>
                      {operationLabel[log.operation]}
                    </span>
                    <span className="text-xs text-gray-400 dark:text-gray-500 tabular-nums">
                      {formatDateTime(log.changed_at, locale)}
                    </span>
                    {log.changed_by_name && (
                      <span className="text-xs text-gray-500 dark:text-gray-400 ml-auto">
                        {t.transactionDetail.by} {log.changed_by_name}
                      </span>
                    )}
                  </div>

                  {changes.length > 0 && (
                    <dl className="mt-2 grid grid-cols-[6rem_minmax(0,1fr)] gap-x-3 gap-y-1.5 text-xs">
                      {changes.map((change) => {
                        const hasOld = change.oldValue !== null && change.oldValue !== undefined;
                        const format = (value: unknown) =>
                          formatAuditValue(value, { ...auditValueOptions, field: change.field });

                        return (
                          <div key={change.field} className="contents">
                            <dt className="text-gray-500 dark:text-gray-400 leading-5 break-words">
                              {formatFieldName(change.field, t.transactionDetail.auditField)}
                            </dt>
                            <dd className="min-w-0 leading-5 flex flex-wrap items-baseline gap-x-1.5">
                              {hasOld && (
                                <>
                                  <span
                                    className="text-gray-400 dark:text-gray-500 line-through decoration-gray-300 dark:decoration-gray-600 break-words"
                                    title={rawValueTitle(change.oldValue)}
                                  >
                                    {format(change.oldValue)}
                                  </span>
                                  <ArrowRight
                                    aria-hidden
                                    className="w-3 h-3 shrink-0 text-gray-300 dark:text-gray-600 translate-y-[1px]"
                                  />
                                </>
                              )}
                              <span
                                className="font-medium text-gray-800 dark:text-gray-100 break-words"
                                title={rawValueTitle(change.newValue)}
                              >
                                {format(change.newValue)}
                              </span>
                            </dd>
                          </div>
                        );
                      })}
                    </dl>
                  )}
                </li>
              );
            })}
          </ol>
        )}
      </div>
    </CollapsibleSection>
  );
}
