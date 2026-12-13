'use client';

import { useState, useEffect, useMemo } from 'react';
import type { TransactionCategory, TransactionStatus } from '@/types';
import type { TransactionFilters } from '@/lib/api/transactions';

/**
 * Filter + paginasi daftar transaksi. `filters` dikirim apa adanya ke query
 * server-side (getTransactionsPaginated); halaman kembali ke 1 setiap kali
 * filter atau ukuran halaman berubah.
 */
export function useTransactionFilters() {
  const [statusFilter, setStatusFilter] = useState<TransactionStatus | 'all'>('all');
  const [categoryFilter, setCategoryFilter] = useState<TransactionCategory | 'SETTLE' | 'STOCK' | ''>('');
  const [contactFilter, setContactFilter] = useState<string>('');
  const [descriptionSearch, setDescriptionSearch] = useState<string>('');
  const [dateRange, setDateRange] = useState<{ start: string; end: string }>({ start: '', end: '' });
  const [rowsPerPage, setRowsPerPage] = useState<number>(50);
  const [currentPage, setCurrentPage] = useState<number>(1);

  const filters: TransactionFilters = useMemo(() => ({
    status: statusFilter,
    category: categoryFilter,
    contact: contactFilter,
    description: descriptionSearch.trim(),
    startDate: dateRange.start,
    endDate: dateRange.end,
  }), [statusFilter, categoryFilter, contactFilter, descriptionSearch, dateRange]);

  useEffect(() => {
    setCurrentPage(1);
  }, [statusFilter, categoryFilter, contactFilter, descriptionSearch, rowsPerPage, dateRange]);

  return {
    filters,
    statusFilter,
    setStatusFilter,
    categoryFilter,
    setCategoryFilter,
    contactFilter,
    setContactFilter,
    descriptionSearch,
    setDescriptionSearch,
    dateRange,
    setDateRange,
    rowsPerPage,
    setRowsPerPage,
    currentPage,
    setCurrentPage,
  };
}
