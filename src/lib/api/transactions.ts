import { createClient } from '@/lib/supabase';
import type { Transaction, TransactionCategory, TransactionStatus, TransactionMeta, JournalLineInput } from '@/types';
import { isSettlementEntry } from '@/lib/accounting/guidance/settlementCore';
import { isStockTransaction } from '@/lib/utils/inventoryHelper';
import { ApiError, apiFetch } from './_fetchHelper';
import { fetchAllRows, newestFirst } from './fetchAllRows';

export interface TransactionInsert {
  /** Diisi pembuatnya kalau transaksi ini bisa terkirim dua kali: id yang sudah ada tidak disimpan lagi. */
  id?: string;
  business_id: string;
  date: string;
  category: TransactionCategory;
  name: string;
  description: string;
  amount: number;
  original_amount?: number | null;
  currency_code?: string | null;
  fx_rate?: number | null;
  fx_rate_date?: string | null;
  fx_gain_loss_amount?: number | null;
  account: string; // Legacy field
  created_by: string;
  status?: TransactionStatus;

  // Optional double-entry fields
  debit_account_id?: string;
  credit_account_id?: string;
  is_double_entry?: boolean;
  contact_id?: string | null;
  notes?: string;
  meta?: TransactionMeta | null;

  // Import batch linkage (diisi saat dibuat via bulk import)
  import_batch_id?: string;
}

export interface MultiLineTransactionInsert {
  business_id: string;
  created_by: string;
  date: string;
  category: TransactionCategory;
  name: string;
  description: string;
  notes?: string;
  sales_channel?: import('@/types').SalesChannel | null;
  status?: TransactionStatus;
  meta?: Record<string, unknown> | null;
  original_amount?: number | null;
  currency_code?: string | null;
  fx_rate?: number | null;
  fx_rate_date?: string | null;
  fx_gain_loss_amount?: number | null;
  attachments?: import('@/types').TransactionAttachment[];
  journal_lines: JournalLineInput[];
}

export interface TransactionUpdate {
  date?: string;
  category?: TransactionCategory;
  name?: string;
  description?: string;
  amount?: number;
  original_amount?: number | null;
  currency_code?: string | null;
  fx_rate?: number | null;
  fx_rate_date?: string | null;
  fx_gain_loss_amount?: number | null;
  account?: string;
  status?: TransactionStatus;

  // Optional double-entry fields
  debit_account_id?: string;
  credit_account_id?: string;
  is_double_entry?: boolean;
  contact_id?: string | null;
  notes?: string;
  meta?: TransactionMeta | null;
}

export interface BulkImportResult {
  success: boolean;
  /** Selalu sekian baris pertama, jadi sisanya `transactions.slice(inserted)`. */
  inserted: number;
  failed: number;
  errors: string[];
  /** Server tidak menjawab dengan pasti: sebagian dari `failed` mungkin sudah tersimpan. */
  unconfirmed?: boolean;
}

export interface BulkDeleteEvent {
  type: 'progress' | 'result' | 'error' | 'done';
  message?: string;
  current?: number;
  total?: number;
  deleted?: number;
  failed?: number;
  errors?: string[];
}

export interface BulkDeleteResult {
  deleted: number;
  failed: number;
  errors: string[];
}

/**
 * Sinkronkan `meta.catalog_item.name` dengan nama TERKINI di `catalog_items`.
 *
 * `meta.catalog_item` adalah snapshot { id, name } yang dibekukan saat transaksi
 * dibuat, jadi rename item di Katalog (mis. "Bitcoin" → "BTC") tidak menyentuh
 * transaksi lama — daftar transaksi jadi menampilkan dua nama untuk satu item
 * yang sama. Alih-alih menulis ulang baris ledger (plus banjir audit_log) setiap
 * rename, nama di-resolve saat baca: `id` yang jadi sumber kebenaran, `name`
 * hanya label tampilan.
 *
 * Item yang sudah di-soft-delete tetap ikut di-resolve (tanpa filter
 * `deleted_at`) supaya histori tidak kehilangan label. Best-effort: id yang
 * tidak ditemukan — atau query yang gagal — mempertahankan snapshot lama.
 */
async function resolveCatalogNames(rows: Transaction[]): Promise<Transaction[]> {
  const ids = Array.from(
    new Set(
      rows
        .map((r) => r.meta?.catalog_item?.id)
        .filter((id): id is string => Boolean(id))
    )
  );
  if (ids.length === 0) return rows;

  const supabase = createClient();
  const { data, error } = await supabase
    .from('catalog_items')
    .select('id, name')
    .in('id', ids);

  if (error || !data) return rows;

  const nameById = new Map(data.map((i) => [i.id as string, i.name as string]));

  return rows.map((row) => {
    const item = row.meta?.catalog_item;
    if (!item) return row;
    const freshName = nameById.get(item.id);
    if (!freshName || freshName === item.name) return row;
    return {
      ...row,
      meta: { ...row.meta, catalog_item: { ...item, name: freshName } },
    };
  });
}

export interface TransactionExportFilters {
  /** Inklusif, format YYYY-MM-DD. */
  dateFrom?: string;
  dateTo?: string;
  status?: TransactionStatus;
}

/**
 * Hitung transaksi yang cocok dengan filter ekspor, tanpa menarik datanya.
 *
 * Pratinjau jumlah dipanggil ulang setiap filter berubah. Memakai
 * `getTransactionsForExport()` untuk itu berarti mengunduh ribuan baris lengkap
 * dengan join akun & baris jurnal hanya untuk menampilkan satu angka.
 */
export async function countTransactionsForExport(
  businessId: string,
  filters: TransactionExportFilters = {}
): Promise<number> {
  const supabase = createClient();

  let query = supabase
    .from('transactions')
    .select('id', { count: 'exact', head: true })
    .eq('business_id', businessId)
    .is('deleted_at', null);

  if (filters.dateFrom) query = query.gte('date', filters.dateFrom);
  if (filters.dateTo) query = query.lte('date', filters.dateTo);
  if (filters.status) query = query.eq('status', filters.status);

  const { count, error } = await query;
  if (error) throw new Error(error.message);
  return count ?? 0;
}

/** Transaksi lengkap dengan kontak, akun & baris jurnalnya. Hasilnya urut `id`. */
function fetchTransactions(
  businessId: string,
  filters: TransactionExportFilters = {}
): Promise<Transaction[]> {
  const supabase = createClient();

  return fetchAllRows((afterId) => {
    let query = supabase
      .from('transactions')
      .select(`
        *,
        contact:business_contacts!transactions_contact_id_fkey(*),
        debit_account:accounts!transactions_debit_account_id_fkey(*),
        credit_account:accounts!transactions_credit_account_id_fkey(*),
        journal_lines(*, account:accounts(*))
      `, { count: 'exact' })
      .eq('business_id', businessId)
      .is('deleted_at', null)
      .gt('id', afterId);

    if (filters.dateFrom) query = query.gte('date', filters.dateFrom);
    if (filters.dateTo) query = query.lte('date', filters.dateTo);
    if (filters.status) query = query.eq('status', filters.status);

    return query.order('id').overrideTypes<Transaction[], { merge: false }>();
  });
}

/** Seluruh transaksi sebuah bisnis, terbaru dulu — sumber data dashboard & laporan. */
export async function getTransactions(businessId: string): Promise<Transaction[]> {
  const rows = await fetchTransactions(businessId);
  return resolveCatalogNames(rows.sort(newestFirst));
}

/** Seluruh transaksi yang cocok dengan filter ekspor, terlama dulu. */
export async function getTransactionsForExport(
  businessId: string,
  filters: TransactionExportFilters = {}
): Promise<Transaction[]> {
  const rows = await fetchTransactions(businessId, filters);
  return resolveCatalogNames(rows.sort((a, b) => newestFirst(b, a)));
}

/** Baris ramping untuk Galeri Lampiran — hanya kolom yang dipakai kartu galeri. */
export type TransactionAttachmentRow = Pick<
  Transaction,
  'id' | 'date' | 'name' | 'description' | 'amount' | 'category' | 'currency_code' | 'meta'
>;

/**
 * Ambil seluruh transaksi yang PUNYA lampiran, untuk halaman Galeri Lampiran
 * (`/transactions/attachments`).
 *
 * Tiga keputusan yang disengaja:
 * - **Proyeksi ramping, tanpa join.** Galeri hanya butuh identitas transaksi
 *   sebagai keterangan kartu; menarik akun debit/kredit + baris jurnal seperti
 *   `getTransactions()` berarti mengunduh berkali lipat data untuk ditampilkan
 *   sebagai satu baris teks.
 * - **Filter di server.** `meta->attachments`/`meta->attachment` disaring lewat
 *   PostgREST supaya transaksi tanpa lampiran (mayoritas) tidak pernah ikut
 *   terkirim. Baris dengan `attachments: []` masih lolos filter dan dibuang di
 *   sisi klien — murah, karena jumlahnya kecil.
 * - **Lewat `fetchAllRows`.** Response PostgREST terpotong di 1000 baris; galeri
 *   yang diam-diam kehilangan lampiran lama adalah kegagalan yang sulit disadari.
 */
export async function getTransactionsWithAttachments(
  businessId: string
): Promise<TransactionAttachmentRow[]> {
  const supabase = createClient();

  const rows = await fetchAllRows((afterId) =>
    supabase
      .from('transactions')
      .select('id, date, name, description, amount, category, currency_code, meta', { count: 'exact' })
      .eq('business_id', businessId)
      .is('deleted_at', null)
      .or('meta->attachments.not.is.null,meta->attachment.not.is.null')
      .gt('id', afterId)
      .order('id')
      .overrideTypes<TransactionAttachmentRow[], { merge: false }>()
  );

  return rows.sort(newestFirst);
}

// Create a multi-line journal entry (routes through POST /api/transactions
// when journal_lines is in body — handled atomically server-side).
export async function createMultiLineTransaction(
  insert: MultiLineTransactionInsert
): Promise<Transaction> {
  // Build meta: merge caller-supplied meta with attachments
  const meta: Record<string, unknown> = { ...(insert.meta ?? {}) };
  if (insert.attachments && insert.attachments.length > 0) {
    meta.attachments = insert.attachments;
  }

  const lines = insert.journal_lines.map((l, i) => ({
    account_id: l.account_id,
    debit_amount: l.debit_amount,
    credit_amount: l.credit_amount,
    description: l.description ?? null,
    sort_order: l.sort_order ?? i,
    currency_code: l.currency_code ?? 'IDR',
    original_debit_amount: l.original_debit_amount ?? l.debit_amount,
    original_credit_amount: l.original_credit_amount ?? l.credit_amount,
    fx_rate: l.fx_rate ?? 1,
  }));

  return apiFetch<Transaction>('/api/transactions', {
    method: 'POST',
    body: {
      business_id: insert.business_id,
      date: insert.date,
      category: insert.category,
      name: insert.name,
      description: insert.description,
      notes: insert.notes ?? '',
      status: insert.status ?? 'draft',
      sales_channel: insert.sales_channel ?? undefined,
      meta: Object.keys(meta).length > 0 ? meta : undefined,
      original_amount: insert.original_amount ?? undefined,
      currency_code: insert.currency_code ?? undefined,
      fx_rate: insert.fx_rate ?? undefined,
      fx_rate_date: insert.fx_rate_date ?? undefined,
      fx_gain_loss_amount: insert.fx_gain_loss_amount ?? undefined,
      journal_lines: lines,
    },
  });
}

// Update a multi-line journal entry (routes through PATCH /api/transactions/[id]/multi-line;
// header + line replacement are handled atomically server-side).
export async function updateMultiLineTransaction(
  id: string,
  updates: Partial<Omit<MultiLineTransactionInsert, 'business_id'>>
): Promise<Transaction> {
  if (updates.journal_lines) {
    const totalDebit = updates.journal_lines.reduce((s, l) => s + l.debit_amount, 0);
    const totalCredit = updates.journal_lines.reduce((s, l) => s + l.credit_amount, 0);
    if (Math.abs(totalDebit - totalCredit) > 0.01) {
      throw new Error('Jurnal tidak seimbang: total debit harus sama dengan total kredit');
    }
  }

  const body: Record<string, unknown> = {};
  if (updates.date !== undefined) body.date = updates.date;
  if (updates.category !== undefined) body.category = updates.category;
  if (updates.name !== undefined) body.name = updates.name;
  if (updates.description !== undefined) body.description = updates.description;
  if (updates.notes !== undefined) body.notes = updates.notes;
  if (updates.status !== undefined) body.status = updates.status;
  if (updates.sales_channel !== undefined) body.sales_channel = updates.sales_channel;
  if (updates.meta !== undefined) body.meta = updates.meta;
  if (updates.original_amount !== undefined) body.original_amount = updates.original_amount;
  if (updates.currency_code !== undefined) body.currency_code = updates.currency_code;
  if (updates.fx_rate !== undefined) body.fx_rate = updates.fx_rate;
  if (updates.fx_rate_date !== undefined) body.fx_rate_date = updates.fx_rate_date;
  if (updates.fx_gain_loss_amount !== undefined) body.fx_gain_loss_amount = updates.fx_gain_loss_amount;
  if (updates.journal_lines) {
    body.journal_lines = updates.journal_lines.map((l, i) => ({
      account_id: l.account_id,
      debit_amount: l.debit_amount,
      credit_amount: l.credit_amount,
      description: l.description ?? null,
      sort_order: l.sort_order ?? i,
      currency_code: l.currency_code ?? 'IDR',
      original_debit_amount: l.original_debit_amount ?? l.debit_amount,
      original_credit_amount: l.original_credit_amount ?? l.credit_amount,
      fx_rate: l.fx_rate ?? 1,
    }));
  }

  return apiFetch<Transaction>(`/api/transactions/${id}/multi-line`, {
    method: 'PATCH',
    body,
  });
}

// Get paginated transactions for the transactions list page
export interface PaginatedTransactions {
  data: Transaction[];
  totalCount: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

export interface TransactionFilters {
  status?: TransactionStatus | 'all';
  category?: TransactionCategory | 'SETTLE' | 'STOCK' | '';
  startDate?: string;
  endDate?: string;
  contact?: string;
  description?: string;
}

/**
 * Cermin sisi klien dari filter di `getTransactionsPaginated()`, untuk tampilan
 * Timeline yang bekerja di atas daftar penuh. Ubah salah satu = ubah keduanya;
 * `tests/unit/transactionTimeline.test.ts` membandingkan hasil keduanya.
 */
export function matchesTransactionFilters(t: Transaction, filters: TransactionFilters): boolean {
  const { status, category, contact, description, startDate, endDate } = filters;
  if (status && status !== 'all' && t.status !== status) return false;
  if (category === 'SETTLE') {
    if (!isSettlementEntry(t)) return false;
  } else if (category === 'STOCK') {
    if (!isStockTransaction(t)) return false;
  } else if (category && t.category !== category) return false;
  if (contact && t.name !== contact) return false;
  if (description && !(t.description ?? '').toLowerCase().includes(description.toLowerCase())) return false;
  if (startDate && t.date < startDate) return false;
  if (endDate && t.date > endDate) return false;
  return true;
}

export async function getTransactionsPaginated(
  businessId: string,
  page: number = 1,
  pageSize: number = 50,
  filters?: TransactionFilters
): Promise<PaginatedTransactions> {
  const supabase = createClient();
  const offset = (page - 1) * pageSize;

  // Filter STOCK menyaring via kolom akun debit → butuh INNER join supaya
  // kondisi embed ikut menyaring baris transaksi (default PostgREST = LEFT join
  // yang hanya meng-null-kan embed). Jangan inner join di query biasa: transaksi
  // legacy/multi-line tanpa debit_account_id akan ikut terbuang.
  const debitJoin = filters?.category === 'STOCK' ? '!inner' : '';
  let query = supabase
    .from('transactions')
    .select(`
      *,
      contact:business_contacts!transactions_contact_id_fkey(*),
      debit_account:accounts!transactions_debit_account_id_fkey${debitJoin}(*),
      credit_account:accounts!transactions_credit_account_id_fkey(*),
      journal_lines(*, account:accounts(*))
    `, { count: 'exact' })
    .eq('business_id', businessId)
    .is('deleted_at', null);

  // Apply filters
  if (filters?.status && filters.status !== 'all') {
    query = query.eq('status', filters.status);
  }
  if (filters?.category === 'SETTLE') {
    query = query.not('meta->>settlement_of_transaction_id', 'is', null);
  } else if (filters?.category === 'STOCK') {
    // Transaksi stok = VAR yang debit akun persediaan — mirror
    // isInventoryAccount() di src/lib/utils/inventoryHelper.ts
    query = query
      .eq('category', 'VAR')
      .eq('debit_account.account_type', 'ASSET')
      .or(
        'default_category.eq.VAR,account_name.ilike.%persediaan%,account_name.ilike.%inventory%,account_name.ilike.%stok%,account_name.ilike.%barang%,account_name.ilike.%bahan%',
        { referencedTable: 'debit_account' }
      );
  } else if (filters?.category) {
    query = query.eq('category', filters.category);
  }
  if (filters?.contact) {
    query = query.eq('name', filters.contact);
  }
  if (filters?.description) {
    query = query.ilike('description', `%${filters.description}%`);
  }
  if (filters?.startDate) {
    query = query.gte('date', filters.startDate);
  }
  if (filters?.endDate) {
    query = query.lte('date', filters.endDate);
  }

  query = query
    .order('date', { ascending: false })
    .order('created_at', { ascending: false })
    .range(offset, offset + pageSize - 1);

  const { data, error, count } = await query.overrideTypes<Transaction[], { merge: false }>();

  if (error) throw new Error(error.message);

  const totalCount = count ?? 0;
  return {
    data: await resolveCatalogNames(data),
    totalCount,
    page,
    pageSize,
    totalPages: Math.ceil(totalCount / pageSize),
  };
}

// Validate double-entry transaction rules
function validateDoubleEntryTransaction(transaction: TransactionInsert | TransactionUpdate): void {
  // Skip validation for legacy transactions
  if (!transaction.is_double_entry) return;

  // Validate debit and credit accounts are different
  if (
    transaction.debit_account_id &&
    transaction.credit_account_id &&
    transaction.debit_account_id === transaction.credit_account_id
  ) {
    throw new Error('Akun debit dan kredit tidak boleh sama. Transaksi harus melibatkan minimal dua akun yang berbeda.');
  }

  // Validate amount is positive
  if (transaction.amount !== undefined && transaction.amount <= 0) {
    throw new Error('Jumlah transaksi harus lebih dari 0');
  }
}

// Create a new transaction (routes through POST /api/transactions)
export async function createTransaction(transaction: TransactionInsert): Promise<Transaction> {
  // Client-side pre-validation for fast feedback. Server re-validates with Zod.
  validateDoubleEntryTransaction(transaction);

  // Server fills in created_by from auth; strip if present to avoid confusion.
  const { created_by: _omit, ...payload } = transaction;
  void _omit;

  return apiFetch<Transaction>('/api/transactions', {
    method: 'POST',
    body: { ...payload, status: payload.status || 'draft' },
  });
}

// Post a draft transaction (draft → posted, one-way)
export async function postTransaction(id: string): Promise<Transaction> {
  return apiFetch<Transaction>(`/api/transactions/${id}/post`, { method: 'POST' });
}

// Bulk post multiple draft transactions.
// `skipped` = draft yang dilewati karena belum lengkap (akun/jumlah kosong).
export async function postTransactionsBulk(
  ids: string[]
): Promise<{ posted: number; skipped: number }> {
  const data = await apiFetch<{ posted: number; skipped?: number }>('/api/transactions/bulk-post', {
    method: 'POST',
    body: { ids },
  });
  return { posted: data.posted, skipped: data.skipped ?? 0 };
}

/**
 * Impor massal lewat POST /api/transactions/bulk. Tidak pernah melempar: hasilnya ada di
 * `BulkImportResult`. Kalau penyimpanannya lambat, server menjawab sebelum semuanya masuk dan
 * sisanya dikirim di permintaan berikutnya.
 */
export async function createTransactionsBulk(
  transactions: TransactionInsert[],
  onProgress?: (current: number, total: number) => void
): Promise<BulkImportResult> {
  const businessIds = new Set(transactions.map((t) => t.business_id));
  if (businessIds.size > 1) {
    return {
      success: false,
      inserted: 0,
      failed: transactions.length,
      errors: ['Semua transaksi harus dalam bisnis yang sama'],
    };
  }
  const [business_id] = businessIds;

  // Strip business_id and created_by from each row — server fills them in.
  const payload = transactions.map(({ business_id: _b, created_by: _c, ...rest }) => {
    void _b;
    void _c;
    return rest;
  });

  let inserted = 0;
  const stopped = (errors: string[], unconfirmed = false): BulkImportResult => ({
    success: false,
    inserted,
    failed: payload.length - inserted,
    errors,
    unconfirmed,
  });

  while (inserted < payload.length) {
    try {
      const result = await apiFetch<BulkImportResult>('/api/transactions/bulk', {
        method: 'POST',
        body: { business_id, transactions: payload.slice(inserted) },
      });
      inserted += result.inserted;
      onProgress?.(inserted, payload.length);
      if (result.errors.length > 0 || result.inserted === 0) return stopped(result.errors);
    } catch (err) {
      // Status 4xx berarti ditolak sebelum ada yang ditulis
      const rejected = err instanceof ApiError && err.status < 500;
      return stopped([err instanceof Error ? err.message : 'Unknown error'], !rejected);
    }
  }

  return { success: true, inserted, failed: 0, errors: [] };
}

// Update an existing transaction (routes through PUT /api/transactions/[id])
export async function updateTransaction(
  id: string,
  updates: TransactionUpdate
): Promise<Transaction> {
  validateDoubleEntryTransaction(updates);
  return apiFetch<Transaction>(`/api/transactions/${id}`, {
    method: 'PUT',
    body: updates,
  });
}

// Soft delete a transaction (routes through DELETE /api/transactions/[id])
export async function deleteTransaction(id: string): Promise<void> {
  await apiFetch(`/api/transactions/${id}`, { method: 'DELETE' });
}

// Soft delete multiple transactions through one SSE request so the UI can
// display server-side progress while each audited soft-delete RPC completes.
export async function deleteTransactionsBulk(
  ids: string[],
  onEvent?: (event: BulkDeleteEvent) => void
): Promise<BulkDeleteResult> {
  if (ids.length === 0) return { deleted: 0, failed: 0, errors: [] };

  const response = await fetch('/api/transactions/bulk-delete', {
    method: 'POST',
    credentials: 'same-origin',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ ids }),
  });

  if (!response.ok || !response.body) {
    const text = await response.text();
    let message = `Request failed with status ${response.status}`;
    if (text) {
      try {
        const payload = JSON.parse(text) as { error?: string };
        message = payload.error ?? message;
      } catch {
        message = text;
      }
    }
    throw new Error(message);
  }

  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let buffer = '';
  let result: BulkDeleteResult | null = null;
  let streamError: string | null = null;

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;

    buffer += decoder.decode(value, { stream: true });
    const parts = buffer.split('\n\n');
    buffer = parts.pop() ?? '';

    for (const part of parts) {
      const dataLine = part
        .split('\n')
        .find((line) => line.startsWith('data: '));
      if (!dataLine) continue;

      try {
        const event = JSON.parse(dataLine.slice(6)) as BulkDeleteEvent;
        onEvent?.(event);

        if (event.type === 'result') {
          result = {
            deleted: event.deleted ?? 0,
            failed: event.failed ?? 0,
            errors: event.errors ?? [],
          };
        } else if (event.type === 'error') {
          streamError = event.message ?? 'Gagal menghapus transaksi';
        }
      } catch {
        // Ignore malformed SSE chunks and continue reading subsequent events.
      }
    }
  }

  if (streamError) throw new Error(streamError);
  if (!result) throw new Error('Server menutup stream sebelum bulk delete selesai');
  return result;
}

// ============================================================
// Settle transaction (full atau partial) via RPC.
// Atomic — insert settlement + update meta transaksi asli dalam satu
// DB transaction dengan FOR UPDATE lock di sisi server (lihat migration 073).
// Mencegah lost update saat partial settlement parallel.
// ============================================================
export interface SettlementInput {
  date: string;
  category: TransactionCategory;
  name: string;
  description: string;
  amount?: number;
  original_amount?: number | null;
  currency_code?: string | null;
  fx_rate?: number | null;
  fx_rate_date?: string | null;
  fx_gain_loss_amount?: number | null;
  debit_account_id?: string;
  credit_account_id?: string;
  is_double_entry?: boolean;
  account?: string;
  notes?: string;
  status?: TransactionStatus;
  meta?: Record<string, unknown> | null;
}

export interface SettlementResult {
  settlement_id: string;
  updated_meta: TransactionMeta;
}

export async function settleTransaction(input: {
  originalTransactionId: string;
  settlementData: SettlementInput;
  partialAmount?: number; // undefined/null = full settle
  outstandingAmount?: number; // cross-check vs server (deteksi stale)
}): Promise<SettlementResult> {
  return apiFetch<SettlementResult>(
    `/api/transactions/${input.originalTransactionId}/settle`,
    {
      method: 'POST',
      body: {
        settlement_data: input.settlementData,
        partial_amount: input.partialAmount ?? null,
        outstanding_amount: input.outstandingAmount ?? null,
      },
    }
  );
}

// Restore a soft-deleted transaction
export async function restoreTransaction(id: string): Promise<void> {
  await apiFetch(`/api/transactions/${id}/restore`, { method: 'POST' });
}
