import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { NextRequest } from 'next/server';

// Invariant "posted ⇒ jurnal lengkap" di jalur tulis (Batch 5: jalur legacy dihapus
// dari kalkulasi, jadi transaksi posted tanpa jurnal tidak boleh bisa tercipta).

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

import { PUT } from '@/app/api/transactions/[id]/route';
import { INCOMPLETE_DRAFT_MESSAGE } from '@/lib/api/server/postableDraft';
import { bulkCreateTransactionsSchema, createTransactionSchema } from '@/lib/validations';

const BIZ = '22222222-2222-4222-8222-222222222222';
const DEBIT = '33333333-3333-4333-8333-333333333333';
const CREDIT = '44444444-4444-4444-8444-444444444444';

const put = (body: unknown) =>
  PUT(
    new Request('http://localhost/api/transactions/x', { method: 'PUT', body: JSON.stringify(body) }) as unknown as NextRequest,
    { params: Promise.resolve({ id: '11111111-1111-4111-8111-111111111111' }) }
  );

const existing = (overrides: Record<string, unknown>) => {
  db.results.transactions = {
    data: {
      id: 't1', business_id: BIZ, status: 'draft', date: '2026-03-01', amount: 1000,
      original_amount: 1000, currency_code: 'IDR', fx_rate: 1, fx_rate_date: '2026-03-01',
      is_multi_line: false, is_double_entry: true, debit_account_id: DEBIT, credit_account_id: CREDIT,
      ...overrides,
    },
    error: null,
  };
};

beforeEach(() => {
  db.results = { businesses: { data: { closed_until_date: null }, error: null } };
  db.updates = [];
  db.privileges = { isSuperadmin: false, isBusinessCreator: false };
});

describe('PUT /api/transactions/[id] — posted wajib jurnal lengkap', () => {
  it('menolak mem-posting draft tanpa akun (dulu lolos, melewati guard /post)', async () => {
    existing({ is_double_entry: false, debit_account_id: null, credit_account_id: null });
    const res = await put({ status: 'posted' });
    expect(res.status).toBe(400);
    expect(await res.json()).toEqual({ error: INCOMPLETE_DRAFT_MESSAGE });
    expect(db.updates).toHaveLength(0);
  });

  it('mem-posting draft double-entry lengkap tetap jalan', async () => {
    existing({});
    const res = await put({ status: 'posted' });
    expect(res.status).toBe(200);
    expect(db.updates[0]).toMatchObject({ status: 'posted' });
  });

  it('superadmin pun tidak bisa mengubah transaksi posted jadi tanpa jurnal', async () => {
    db.privileges = { isSuperadmin: true, isBusinessCreator: false };
    existing({ status: 'posted' });
    const res = await put({ is_double_entry: false });
    expect(res.status).toBe(400);
    expect(db.updates).toHaveLength(0);
  });
});

describe('skema create & bulk — posted wajib jurnal lengkap', () => {
  const base = {
    business_id: BIZ, date: '2026-03-01', category: 'OPEX', name: 'Listrik', amount: 150_000,
  };

  it('draft tanpa akun boleh (fitur Simpan Draft); status default = draft', () => {
    const parsed = createTransactionSchema.safeParse(base);
    expect(parsed.success).toBe(true);
    expect(parsed.data?.status).toBe('draft');
  });

  it('posted tanpa akun ditolak di field status', () => {
    const parsed = createTransactionSchema.safeParse({ ...base, status: 'posted' });
    expect(parsed.success).toBe(false);
    expect(parsed.error?.issues[0]).toMatchObject({ path: ['status'], message: INCOMPLETE_DRAFT_MESSAGE });
  });

  it('posted double-entry lengkap diterima', () => {
    const parsed = createTransactionSchema.safeParse({
      ...base, status: 'posted', is_double_entry: true, debit_account_id: DEBIT, credit_account_id: CREDIT,
    });
    expect(parsed.success).toBe(true);
  });

  it('bulk: satu baris posted tanpa akun menggagalkan validasi', () => {
    const { business_id, ...row } = base;
    const parsed = bulkCreateTransactionsSchema.safeParse({
      business_id,
      transactions: [row, { ...row, status: 'posted' }],
    });
    expect(parsed.success).toBe(false);
    expect(parsed.error?.issues[0].path).toEqual(['transactions', 1, 'status']);
  });
});
