'use client';

import { useId } from 'react';
import type { Account } from '@/types';
import { AlertTriangle, Lock } from 'lucide-react';
import { AnimatedDialog } from '@/components/ui/AnimatedDialog';
import { useLanguage } from '@/context/LanguageContext';

interface AccountDeleteModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  loading?: boolean;
  account: Account | null;
}

export function AccountDeleteModal({
  isOpen,
  onClose,
  onConfirm,
  loading = false,
  account,
}: AccountDeleteModalProps) {
  const titleId = useId();
  const { t } = useLanguage();
  const ad = t.accountDelete;

  if (!account) return null;

  const isSystemAccount = account.is_system;

  return (
    <AnimatedDialog
      isOpen={isOpen}
      onClose={onClose}
      ariaLabelledBy={titleId}
      panelClassName="bg-white dark:bg-gray-800 rounded-2xl shadow-xl max-w-md w-full"
      backdropClassName="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4 backdrop-blur-sm"
    >
      <div className="p-6">
        {/* Icon */}
        <div className="flex items-center justify-center w-12 h-12 mx-auto mb-4 rounded-full bg-amber-100 dark:bg-amber-900/30">
          {isSystemAccount ? (
            <Lock className="w-6 h-6 text-amber-500 dark:text-amber-400" />
          ) : (
            <AlertTriangle className="w-6 h-6 text-amber-500 dark:text-amber-400" />
          )}
        </div>

        {/* Title */}
        <h3 id={titleId} className="text-xl font-bold text-center text-gray-900 dark:text-gray-100 mb-2">
          {isSystemAccount ? ad.titleSystem : ad.titleConfirm}
        </h3>

        {/* Content */}
        {isSystemAccount ? (
          <div className="space-y-3 mb-6">
            <p className="text-center text-gray-600 dark:text-gray-400">
              {ad.systemBody}
            </p>
            <div className="bg-gray-50 dark:bg-gray-900/50 border border-gray-200 dark:border-gray-700 rounded-lg p-3">
              <div className="flex items-center gap-2 mb-1">
                <Lock className="w-4 h-4 text-gray-500 dark:text-gray-400" />
                <span className="text-sm font-semibold text-gray-900 dark:text-gray-100">
                  {account.account_code} - {account.account_name}
                </span>
              </div>
              <p className="text-xs text-gray-500 dark:text-gray-400">{ad.systemBadge}</p>
            </div>
          </div>
        ) : (
          <div className="space-y-3 mb-6">
            <p className="text-center text-gray-600 dark:text-gray-400">
              {ad.confirmBody}
            </p>
            <div className="bg-gray-50 dark:bg-gray-900/50 border border-gray-200 dark:border-gray-700 rounded-lg p-3">
              <div className="flex items-center gap-2 mb-1">
                <span className="font-mono text-sm font-semibold text-gray-900 dark:text-gray-100">
                  {account.account_code}
                </span>
                <span className="text-sm text-gray-700 dark:text-gray-300">
                  {account.account_name}
                </span>
              </div>
              <p className="text-xs text-gray-500 dark:text-gray-400">
                {t.common.accountTypes[account.account_type]}
              </p>
            </div>
            <p className="text-sm text-gray-500 dark:text-gray-400 text-center">
              {ad.historyKept}
            </p>
          </div>
        )}

        {/* Actions */}
        <div className="flex flex-col-reverse sm:flex-row gap-3">
          {isSystemAccount ? (
            <button
              onClick={onClose}
              className="btn-primary w-full"
              disabled={loading}
            >
              {ad.understood}
            </button>
          ) : (
            <>
              <button
                onClick={onClose}
                className="btn-secondary flex-1"
                disabled={loading}
              >
                {t.common.cancel}
              </button>
              <button
                onClick={onConfirm}
                className="flex-1 px-4 py-2 bg-red-500 dark:bg-red-600 text-white font-medium rounded-lg hover:bg-red-600 dark:hover:bg-red-500 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                disabled={loading}
              >
                {loading ? ad.deactivating : t.accounts.deactivate}
              </button>
            </>
          )}
        </div>
      </div>
    </AnimatedDialog>
  );
}
