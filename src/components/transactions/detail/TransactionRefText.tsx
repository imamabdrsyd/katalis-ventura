'use client';

import Link from 'next/link';
import { useQuery } from '@tanstack/react-query';
import type { Transaction } from '@/types';
import { getTransactions } from '@/lib/api/transactions';
import { splitTransactionNumbers } from '@/lib/utils/transactionNumber';

/**
 * Teks milik sebuah transaksi. Nomor transaksi lain yang disebut di dalamnya, mis.
 * "Penyesuaian TXN-2026-0236", jadi tautan ke transaksi itu. Nomor yang tidak
 * ketemu (transaksinya sudah dihapus) tetap teks biasa.
 */
export function TransactionRefText({
  text,
  businessId,
  onOpen,
}: {
  text: string | null | undefined;
  businessId: string;
  /** Buka di tempat. Tanpa ini tautannya menuju halaman Transaksi. */
  onOpen?: (transaction: Transaction) => void;
}) {
  const parts = splitTransactionNumbers(text ?? '');

  // Cache daftar penuh yang sama dengan halaman Transaksi, dashboard, dan laporan.
  // Bukan prop `allTransactions` modal: di Buku Besar isinya hanya periode terpilih.
  const { data: transactions } = useQuery({
    queryKey: ['transactions', businessId],
    queryFn: () => getTransactions(businessId),
    enabled: parts.length > 1,
  });

  return (
    <>
      {parts.map((part, index) => {
        const target =
          index % 2 === 1
            ? transactions?.find((tx) => tx.transaction_number === part.toUpperCase())
            : undefined;
        if (!target) return part;

        return (
          <Link
            key={index}
            href={`/transactions?detail=${target.id}`}
            onClick={(e) => {
              // Cmd/Ctrl/Shift+klik tetap membuka tab atau jendela baru
              if (!onOpen || e.metaKey || e.ctrlKey || e.shiftKey) return;
              e.preventDefault();
              onOpen(target);
            }}
            className="whitespace-nowrap py-1 text-primary-600 dark:text-primary-400 underline underline-offset-2 decoration-primary-300 dark:decoration-primary-600 hover:decoration-primary-600 dark:hover:decoration-primary-400 transition-colors"
          >
            {part}
          </Link>
        );
      })}
    </>
  );
}
