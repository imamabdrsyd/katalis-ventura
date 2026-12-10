import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { NextRequest } from 'next/server';

// ─── Supabase palsu: setiap query ke tabel mengembalikan hasil yang disiapkan ──
const db = vi.hoisted(() => ({
  results: {} as Record<string, { data: unknown; error: unknown }>,
  updates: [] as unknown[],
  privileges: { isSuperadmin: false, isBusinessCreator: false },
}));

function fakeClient() {
  return {
    from(table: string) {
      const chain: Record<string, unknown> = {};
      const result = () => Promise.resolve(db.results[table] ?? { data: null, error: null });
      for (const m of ['select', 'eq', 'is', 'in']) chain[m] = () => chain;
      chain.update = (values: unknown) => {
        db.updates.push(values);
        return chain;
      };
      chain.single = result;
      chain.maybeSingle = result;
      return chain;
    },
  };
}

vi.mock('@/lib/supabase-server', () => ({
  getAuthenticatedUser: async () => ({ id: 'user-1' }),
  createServerClient: async () => fakeClient(),
  canManageBusiness: async () => true,
  getTransactionEditPrivileges: async () => db.privileges,
}));

import { assertPeriodOpen, getClosedUntilDate, isDateLocked } from '@/lib/api/server/periodLock';
import { PUT } from '@/app/api/transactions/[id]/route';

const client = () => fakeClient() as never;
const LOCK = '2026-01-31';

beforeEach(() => {
  db.results = { businesses: { data: { closed_until_date: LOCK }, error: null } };
  db.updates = [];
  db.privileges = { isSuperadmin: false, isBusinessCreator: false };
});

describe('isDateLocked', () => {
  it('terkunci bila tanggal <= tanggal tutup buku', () => {
    expect(isDateLocked('2026-01-31', LOCK)).toBe(true);
    expect(isDateLocked('2025-12-01', LOCK)).toBe(true);
    expect(isDateLocked('2026-02-01', LOCK)).toBe(false);
    expect(isDateLocked('2020-01-01', null)).toBe(false);
  });
});

describe('assertPeriodOpen', () => {
  it('null bila semua tanggal di periode terbuka', async () => {
    expect(await assertPeriodOpen(client(), 'biz', ['2026-02-01', '2026-03-15'])).toBeNull();
  });

  it('423 bila salah satu tanggal terkunci, pesan dilengkapi action', async () => {
    const res = await assertPeriodOpen(client(), 'biz', ['2026-03-01', '2026-01-10'], 'Transaksi tidak dapat dihapus.');
    expect(res?.status).toBe(423);
    expect(await res?.json()).toEqual({
      error: 'Periode hingga 2026-01-31 sudah dikunci. Transaksi tidak dapat dihapus.',
    });
  });

  it('tanpa kunci periode semua tanggal lolos', async () => {
    db.results.businesses = { data: { closed_until_date: null }, error: null };
    expect(await getClosedUntilDate(client(), 'biz')).toBeNull();
    expect(await assertPeriodOpen(client(), 'biz', ['1999-01-01'])).toBeNull();
  });

  it('fail-closed: gagal membaca tanggal kunci = tolak (500), bukan loloskan', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    db.results.businesses = { data: null, error: { message: 'db down' } };
    const res = await assertPeriodOpen(client(), 'biz', ['2026-03-01']);
    expect(res?.status).toBe(500);
  });
});

describe('PUT /api/transactions/[id] — period lock', () => {
  const put = (body: unknown) =>
    PUT(
      new Request('http://localhost/api/transactions/x', { method: 'PUT', body: JSON.stringify(body) }) as unknown as NextRequest,
      { params: Promise.resolve({ id: '11111111-1111-4111-8111-111111111111' }) }
    );
  const existingOn = (date: string) => {
    db.results.transactions = {
      data: { id: 't1', business_id: 'biz', status: 'draft', date, amount: 1000, original_amount: 1000, currency_code: 'IDR', fx_rate: 1, fx_rate_date: date },
      error: null,
    };
  };

  it('menolak memindahkan transaksi dari periode terbuka ke periode terkunci', async () => {
    existingOn('2026-03-10');
    const res = await put({ date: '2026-01-15' });

    expect(res.status).toBe(423);
    expect((await res.json()).error).toBe('Periode hingga 2026-01-31 sudah dikunci. Transaksi tidak dapat diedit.');
    expect(db.updates).toHaveLength(0);
  });

  it('menolak mengedit transaksi yang sudah berada di periode terkunci', async () => {
    existingOn('2026-01-20');
    expect((await put({ description: 'koreksi' })).status).toBe(423);
    expect(db.updates).toHaveLength(0);
  });

  it('mengizinkan edit di periode terbuka', async () => {
    existingOn('2026-03-10');
    const res = await put({ date: '2026-02-15' });
    expect(res.status).toBe(200);
    expect(db.updates).toHaveLength(1);
  });

  it('superadmin dikecualikan dari period lock', async () => {
    db.privileges = { isSuperadmin: true, isBusinessCreator: false };
    existingOn('2026-03-10');
    expect((await put({ date: '2026-01-15' })).status).toBe(200);
  });
});
