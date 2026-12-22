'use client';

import { useEffect, useState, type ReactNode } from 'react';
import { Info } from 'lucide-react';
import type { Transaction } from '@/types';
import { formatDateTime } from '@/lib/utils';
import { getProfileName } from '@/lib/api/profiles';
import { useLanguage } from '@/context/LanguageContext';
import { CollapsibleSection } from './CollapsibleSection';

/** Nama profil untuk `userId`, dimuat hanya saat `enabled`. */
function useProfileName(userId: string | null | undefined, enabled: boolean) {
  const [name, setName] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    setName(null);
    if (!userId || !enabled) return;
    let cancelled = false;
    setLoading(true);
    getProfileName(userId)
      .then((n) => { if (!cancelled) setName(n); })
      .finally(() => { if (!cancelled) setLoading(false); });
    return () => { cancelled = true; };
  }, [userId, enabled]);

  return { name, loading };
}

function Row({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex justify-between">
      <span className="text-gray-500 dark:text-gray-400">{label}</span>
      {children}
    </div>
  );
}

/** "Info tambahan": ID, status, pembuat & pengubah terakhir — tertutup secara default. */
export function TransactionMetadata({ transaction }: { transaction: Transaction }) {
  const { t, locale } = useLanguage();
  const [open, setOpen] = useState(false);
  const isDraft = transaction.status === 'draft';
  const updaterId =
    transaction.updated_by && transaction.updated_by !== transaction.created_by
      ? transaction.updated_by
      : null;
  const creator = useProfileName(transaction.created_by, open);
  const otherUpdater = useProfileName(updaterId, open);
  // Pengubah = pembuat → pakai nama pembuat (dulu tampil potongan UUID).
  const updater = updaterId ? otherUpdater : creator;

  const personName = (person: { name: string | null; loading: boolean }, fallbackId: string) =>
    person.loading ? (
      <span className="text-gray-400 dark:text-gray-500">{t.transactionDetail.loadingName}</span>
    ) : person.name ? (
      person.name
    ) : (
      <span className="font-mono text-xs">{fallbackId.slice(0, 8) || '—'}...</span>
    );

  return (
    <CollapsibleSection
      icon={Info}
      title={t.transactionDetail.additionalInfo}
      open={open}
      onToggle={() => setOpen(!open)}
    >
      <div className="mt-3 space-y-2.5 text-sm">
        <Row label={t.transactionDetail.txId}>
          <span className="text-gray-700 dark:text-gray-300 font-mono text-xs">
            {transaction.transaction_number ?? `${transaction.id.slice(0, 8)}...`}
          </span>
        </Row>
        <Row label={t.transactionDetail.status}>
          <span className={`font-medium ${isDraft ? 'text-gray-500 dark:text-gray-400' : 'text-emerald-500 dark:text-emerald-400'}`}>
            {isDraft ? t.transactionDetail.draft : t.transactionDetail.posted}
            {transaction.posted_at && ` (${formatDateTime(transaction.posted_at, locale)})`}
          </span>
        </Row>
        <Row label={t.transactionDetail.createdBy}>
          <span className="text-gray-700 dark:text-gray-300">
            {personName(creator, transaction.created_by ?? '')}
          </span>
        </Row>
        <Row label={t.transactionDetail.createdAt}>
          <span className="text-gray-700 dark:text-gray-300">{formatDateTime(transaction.created_at, locale)}</span>
        </Row>
        <Row label={t.transactionDetail.lastUpdated}>
          <span className="text-gray-700 dark:text-gray-300">{formatDateTime(transaction.updated_at, locale)}</span>
        </Row>
        {transaction.updated_by && (
          <Row label={t.transactionDetail.updatedBy}>
            <span className="text-gray-700 dark:text-gray-300">
              {personName(updater, transaction.updated_by)}
            </span>
          </Row>
        )}
      </div>
    </CollapsibleSection>
  );
}
