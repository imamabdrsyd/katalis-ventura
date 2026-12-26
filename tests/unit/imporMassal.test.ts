/**
 * Impor banyak transaksi, dari layar sampai database (Issue #65). Tidak ada yang tersimpan dua kali
 * walau dikirim ulang, dan layar selalu tahu berapa baris pertama yang sudah masuk.
 */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { NextRequest } from 'next/server';

const state = vi.hoisted(() => ({
  tables: {} as Record<string, Record<string, unknown>[]>,
  onWrite: (_stage: 'before' | 'after'): void => {},
}));

vi.mock('@/lib/supabase-server', async () => {
  const { createFakeSupabase } = await import('./fakePostgrest');
  return {
    getAuthenticatedUser: async () => ({ id: 'user-1' }),
    canManageBusiness: async () => true,
    createServerClient: async () => createFakeSupabase(state.tables, { onWrite: (stage) => state.onWrite(stage) }).client,
  };
});

import { POST } from '@/app/api/transactions/bulk/route';
import { createTransactionsBulk, type TransactionInsert } from '@/lib/api/transactions';
import { validateRows, validateRowsSmart } from '@/lib/import/excelValidator';
import { MAX_IMPORT_ROWS, MAX_TRANSACTION_AMOUNT } from '@/lib/limits';
import { bulkCreateTransactionsSchema } from '@/lib/validations';
import { fakeUuid } from './fakePostgrest';

const BUSINESS_ID = '11111111-1111-4111-8111-111111111111';

const transactions = (count: number, extra: Partial<TransactionInsert> = {}): TransactionInsert[] =>
  Array.from({ length: count }, (_, i) => ({
    id: fakeUuid(i + 1),
    business_id: BUSINESS_ID,
    created_by: 'user-1',
    date: '2026-03-01',
    category: 'OPEX',
    name: 'Kedai Uji',
    description: `Baris ${i + 1}`,
    amount: 1000,
    account: '',
    ...extra,
  }));

type Send = () => Promise<Response>;
/** Jaringan antara layar dan server. Diganti untuk meniru koneksi yang putus. */
let network: (send: Send) => Promise<Response>;
/** Jumlah baris di tiap permintaan. */
let requests: number[];
const savedIds = () => state.tables.transactions.map(({ id }) => id);

beforeEach(() => {
  state.tables = { businesses: [{ id: BUSINESS_ID, closed_until_date: null }], transactions: [] };
  state.onWrite = () => {};
  network = (send) => send();
  requests = [];
  vi.stubGlobal('fetch', (path: string, init: RequestInit) => {
    requests.push(JSON.parse(String(init.body)).transactions.length);
    return network(() => POST(new Request(`http://localhost${path}`, init) as unknown as NextRequest));
  });
});
afterEach(() => {
  vi.unstubAllGlobals();
  vi.useRealTimers();
});

describe('hasilnya tidak pasti: boleh dikirim ulang', () => {
  it.each<[string, (send: Send) => Promise<Response>]>([
    ['koneksi putus sebelum sampai di server', () => Promise.reject(new TypeError('Failed to fetch'))],
    ['tersimpan, tapi jawabannya hilang', (send) => send().then(() => Promise.reject(new TypeError('Failed to fetch')))],
    ['server diputus karena terlalu lama', (send) => send().then(() => new Response('', { status: 504 }))],
  ])('%s', async (_case, broken) => {
    const rows = transactions(150);
    network = broken;
    expect(await createTransactionsBulk(rows)).toMatchObject({ success: false, inserted: 0, failed: 150, unconfirmed: true });

    network = (send) => send();
    expect(await createTransactionsBulk(rows)).toMatchObject({ success: true, inserted: 150, failed: 0 });
    expect(savedIds()).toEqual(rows.map(({ id }) => id));
  });
});

it('database berhenti di tengah: yang tersimpan adalah baris-baris pertama, sisanya bisa dilanjutkan', async () => {
  const rows = transactions(350);
  let writes = 0;
  state.onWrite = (stage) => {
    if (stage === 'before' && ++writes === 3) throw new Error('canceling statement due to statement timeout');
  };
  const result = await createTransactionsBulk(rows);
  expect(result).toMatchObject({ success: false, inserted: 200, failed: 150, unconfirmed: false });
  expect(result.errors.join()).toContain('statement timeout');
  expect(savedIds()).toEqual(rows.slice(0, 200).map(({ id }) => id));

  expect(await createTransactionsBulk(rows.slice(result.inserted))).toMatchObject({ success: true, inserted: 150 });
  expect(savedIds()).toEqual(rows.map(({ id }) => id));
});

it('penyimpanannya lambat: server menjawab lebih awal dan sisanya dikirim di permintaan berikutnya', async () => {
  vi.useFakeTimers({ toFake: ['Date'] });
  state.onWrite = (stage) => {
    if (stage === 'after') vi.setSystemTime(Date.now() + 8_000);
  };
  const progress: number[] = [];
  const result = await createTransactionsBulk(transactions(450), (current) => progress.push(current));
  expect(result).toEqual({ success: true, inserted: 450, failed: 0, errors: [] });
  expect(requests).toEqual([450, 150]);
  expect(progress).toEqual([300, 450]);
  expect(new Set(savedIds()).size).toBe(450);
});

it('ditolak server: alasannya sampai ke layar dan tidak ada yang tersimpan', async () => {
  state.tables.businesses[0].closed_until_date = '2026-01-31';
  const rows = [...transactions(200), ...transactions(1, { id: fakeUuid(999), date: '2026-01-15' })];
  const result = await createTransactionsBulk(rows);
  expect(result).toMatchObject({ success: false, inserted: 0, failed: 201, unconfirmed: false });
  expect(result.errors.join()).toContain('Periode hingga 2026-01-31 sudah dikunci');
  expect(savedIds()).toEqual([]);
});

describe('batas di layar sama dengan batas di server', () => {
  const accepts = (rows: TransactionInsert[]) =>
    bulkCreateTransactionsSchema.safeParse({ business_id: BUSINESS_ID, transactions: rows }).success;

  it('jumlah baris', () => {
    expect(accepts(transactions(MAX_IMPORT_ROWS))).toBe(true);
    expect(accepts(transactions(MAX_IMPORT_ROWS + 1))).toBe(false);
  });

  it.each([[MAX_TRANSACTION_AMOUNT, true], [MAX_TRANSACTION_AMOUNT + 1, false]])('nominal %d', (amount, allowed) => {
    const row = { date: '2026-03-01', category: 'OPEX', name: 'Kedai Uji', description: 'Sewa', amount, account: 'Kas' };
    expect(accepts(transactions(1, { amount }))).toBe(allowed);
    expect(validateRows([row]).isValid).toBe(allowed);
    expect(validateRowsSmart([row]).isValid).toBe(allowed);
  });
});
