'use client';

import { useCallback, useState } from 'react';

export type TransactionView = 'list' | 'timeline';

const STORAGE_KEY = 'katalis_tx_view';

function readSavedView(): TransactionView {
  if (typeof window === 'undefined') return 'list';
  try {
    return window.localStorage.getItem(STORAGE_KEY) === 'timeline' ? 'timeline' : 'list';
  } catch {
    return 'list';
  }
}

/**
 * Pilihan tampilan /transactions (daftar atau timeline), diingat per perangkat.
 *
 * Aman dibaca langsung saat render pertama: selama hidrasi halaman masih berupa
 * skeleton (BusinessContext belum selesai), jadi HTML server dan klien tetap sama.
 */
export function useTransactionView() {
  const [view, setViewState] = useState<TransactionView>(readSavedView);

  const setView = useCallback((next: TransactionView) => {
    setViewState(next);
    try {
      window.localStorage.setItem(STORAGE_KEY, next);
    } catch {
      // localStorage tidak tersedia: pilihan tetap berlaku untuk sesi ini
    }
  }, []);

  return { view, setView };
}
