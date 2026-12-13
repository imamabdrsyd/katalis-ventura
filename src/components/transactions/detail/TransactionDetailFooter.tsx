'use client';

import { CheckCircle2, Copy } from 'lucide-react';
import type { Transaction } from '@/types';
import { useLanguage } from '@/context/LanguageContext';

const Dot = ({ className }: { className: string }) => (
  <span className={`text-gray-300 dark:text-gray-600 ${className}`}>·</span>
);

/**
 * Footer modal detail: Posting (draft) · Edit · Duplikat (HP saja — di desktop
 * pindah ke header) · Hapus. `onDuplicate` sudah termasuk menutup modal.
 */
export function TransactionDetailFooter({
  transaction,
  onClose,
  onEdit,
  onDelete,
  onDuplicate,
  onPost,
}: {
  transaction: Transaction;
  onClose: () => void;
  onEdit?: (transaction: Transaction) => void;
  onDelete?: (transaction: Transaction) => void;
  onDuplicate?: () => void;
  onPost?: (id: string) => void;
}) {
  const { t } = useLanguage();
  const canPost = !!onPost && transaction.status === 'draft';

  return (
    <div className="flex items-center gap-3">
      {canPost && (
        <button
          onClick={() => onPost(transaction.id)}
          className="btn-primary-glow flex-1 flex items-center justify-center gap-2"
        >
          <CheckCircle2 className="w-4 h-4" />
          {t.transactionDetail.postBtn}
        </button>
      )}
      <div className={`flex items-center gap-4 ${canPost ? '' : 'flex-1 justify-end'}`}>
        {onEdit && (
          <button
            onClick={() => {
              onClose();
              // Tunggu animasi close detail modal selesai sebelum membuka form edit
              // agar tidak ada dua overlay yang overlap (menyebabkan blink).
              setTimeout(() => onEdit(transaction), 200);
            }}
            className="flex items-center gap-1.5 px-2 py-1 text-sm text-gray-600 dark:text-gray-300 hover:text-gray-900 dark:hover:text-gray-100 font-medium transition-colors"
          >
            <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"
              />
            </svg>
            {t.transactionDetail.editBtn}
          </button>
        )}
        {/* Separator Edit→Delete di desktop (Duplicate disembunyikan di desktop) */}
        {onEdit && onDelete && <Dot className="hidden sm:inline" />}
        {onEdit && onDuplicate && <Dot className="sm:hidden" />}
        {onDuplicate && (
          <button
            onClick={onDuplicate}
            title={t.transactionDetail.duplicateBtn}
            aria-label={t.transactionDetail.duplicateBtn}
            className="min-w-[24px] min-h-[24px] inline-flex items-center justify-center sm:hidden p-1 text-gray-600 dark:text-gray-300 hover:text-gray-900 dark:hover:text-gray-100 transition-colors"
          >
            <Copy className="w-3.5 h-3.5" />
          </button>
        )}
        {onDuplicate && onDelete && <Dot className="sm:hidden" />}
        {onDelete && (
          <button
            onClick={() => {
              onClose();
              onDelete(transaction);
            }}
            className="flex items-center gap-1.5 px-2 py-1 text-sm text-red-500 dark:text-red-400 hover:text-red-600 dark:hover:text-red-300 font-medium transition-colors"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
              />
            </svg>
            {t.transactionDetail.deleteBtn}
          </button>
        )}
      </div>
    </div>
  );
}
