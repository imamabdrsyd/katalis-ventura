import { describe, it, expect, vi, beforeEach } from 'vitest';
import { createFakeSupabase, fakeUuid } from './fakePostgrest';

/**
 * Laporan keuangan menjumlahkan SELURUH transaksi. Supabase memotong response di
 * 1000 baris tanpa error, jadi query tanpa paginasi menghasilkan neraca yang rapi
 * tapi salah begitu satu bisnis melewati batas itu.
 */

let supabase: ReturnType<typeof createFakeSupabase>['client'];
vi.mock('@/lib/supabase', () => ({ createClient: () => supabase }));

import { fetchAllRows } from '@/lib/api/fetchAllRows';
import { fetchPostedTransactions } from '@/lib/api/server/postedTransactions';
import { getTransactions, getTransactionsForExport } from '@/lib/api/transactions';

const BUSINESS = 'biz-1';

/** `n` transaksi harian; yang pertama (tertua) adalah setoran modal awal. */
function ledger(n: number) {
  return Array.from({ length: n }, (_, i) => {
    const day = new Date(Date.UTC(2020, 0, 1 + i)).toISOString();
    return {
      id: fakeUuid(i + 1),
      business_id: BUSINESS,
      date: day.slice(0, 10),
      created_at: day,
      name: i === 0 ? 'Setoran modal awal' : `Transaksi ${i}`,
      amount: i === 0 ? 500_000_000 : 10_000,
      status: 'posted',
      deleted_at: null as string | null,
    };
  });
}

const sum = (rows: Array<{ amount: number }>) => rows.reduce((total, row) => total + row.amount, 0);

describe('transaksi lebih banyak dari batas baris Supabase', () => {
  let rows: ReturnType<typeof ledger>;

  beforeEach(() => {
    rows = ledger(2500);
    supabase = createFakeSupabase({ transactions: rows }).client;
  });

  it('getTransactions mengembalikan semuanya, termasuk modal awal yang tertua', async () => {
    const result = await getTransactions(BUSINESS);

    expect(result).toHaveLength(2500);
    expect(sum(result)).toBe(sum(rows));
    expect(result.at(-1)?.name).toBe('Setoran modal awal');
  });

  it('getTransactions tetap urut dari yang terbaru', async () => {
    const dates = (await getTransactions(BUSINESS)).map((t) => t.date);

    expect(dates).toEqual([...dates].sort().reverse());
  });

  it('getTransactionsForExport lengkap dan urut dari yang tertua', async () => {
    const result = await getTransactionsForExport(BUSINESS);
    const dates = result.map((t) => t.date);

    expect(result).toHaveLength(2500);
    expect(dates).toEqual([...dates].sort());
  });
});

describe('fetchPostedTransactions (AXION Agent & bot Telegram)', () => {
  it('lengkap, tanpa draft dan transaksi terhapus', async () => {
    const rows = ledger(2500);
    rows[10].status = 'draft';
    rows[20].deleted_at = '2026-01-01T00:00:00Z';
    const { client } = createFakeSupabase({ transactions: rows });

    const ids = (await fetchPostedTransactions(client, BUSINESS)).map((t) => t.id);

    expect(ids).toHaveLength(2498);
    expect(ids).not.toContain(rows[10].id);
    expect(ids).not.toContain(rows[20].id);
  });

  it('membatasi rentang tanggal secara inklusif', async () => {
    const rows = ledger(2500);
    const { client } = createFakeSupabase({ transactions: rows });

    const result = await fetchPostedTransactions(client, BUSINESS, {
      from: rows[100].date,
      to: rows[1299].date,
    });

    expect(result).toHaveLength(1200);
  });
});

describe('fetchAllRows', () => {
  const load = (client: ReturnType<typeof createFakeSupabase>['client']) =>
    fetchAllRows<ReturnType<typeof ledger>[number]>((afterId) =>
      client.from('transactions').select('*', { count: 'exact' }).gt('id', afterId).order('id')
    );

  it('cukup satu request selama datanya muat di satu halaman', async () => {
    const { client, requests } = createFakeSupabase({ transactions: ledger(1000) });

    expect(await load(client)).toHaveLength(1000);
    expect(requests).toHaveLength(1);
  });

  it('tetap lengkap kalau "Max rows" di Supabase diturunkan', async () => {
    const { client } = createFakeSupabase({ transactions: ledger(2500) }, { maxRows: 300 });

    expect(await load(client)).toHaveLength(2500);
  });

  it('tidak melewatkan atau menggandakan baris saat data berubah di tengah pemuatan', async () => {
    const original = ledger(2500);
    const table = original.map((row) => ({ ...row }));
    const { client } = createFakeSupabase(
      { transactions: table },
      {
        afterRequest: (n) => {
          if (n !== 1) return;
          table.push({ ...table[0], id: fakeUuid(9001), name: 'Baru masuk' });
          table.splice(5, 1);
          table[2000].date = '2099-12-31';
        },
      }
    );

    const ids = (await load(client)).map((row) => row.id);
    const stillThere = original.filter((_, i) => i !== 5).map((row) => row.id);

    expect(new Set(ids).size).toBe(ids.length);
    expect(ids).toEqual(expect.arrayContaining(stillThere));
  });

  it('melempar error, bukan mengembalikan data separuh, saat halaman berikutnya gagal', async () => {
    const pages = [
      { data: [{ id: 'a' }], error: null, count: 2 },
      { data: null, error: { message: 'koneksi putus' }, count: null },
    ];

    await expect(fetchAllRows(() => Promise.resolve(pages.shift()!))).rejects.toThrow('koneksi putus');
  });

  it('menolak query yang lupa count atau urutan id, supaya tidak terpotong diam-diam', async () => {
    const { client } = createFakeSupabase({ transactions: ledger(1500) });

    await expect(
      fetchAllRows((afterId) => client.from('transactions').select('id').gt('id', afterId).order('id'))
    ).rejects.toThrow("count: 'exact'");
    await expect(
      fetchAllRows((afterId) =>
        client.from('transactions').select('id', { count: 'exact' }).gt('id', afterId)
      )
    ).rejects.toThrow("order('id')");
    await expect(
      fetchAllRows(() => client.from('transactions').select('id', { count: 'exact' }).order('id'))
    ).rejects.toThrow("gt('id'");
  });
});
