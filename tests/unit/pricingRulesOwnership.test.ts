import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { NextRequest } from 'next/server';

// Dua bisnis, masing-masing satu aturan harga. Penyerang = manager bisnis B
// (siapa pun bisa membuat bisnis sendiri) yang tahu id aturan bisnis A — id itu
// tampil di halaman publik /[slug].
const state = vi.hoisted(() => ({
  user: { id: 'penyerang' } as { id: string } | null,
  managerOf: ['biz-b'] as string[],
  memberOf: ['biz-b'] as string[],
  tables: {} as Record<string, Record<string, unknown>[]>,
}));

vi.mock('@/lib/supabase-server', async () => {
  const { createFakeSupabase: fake } = await import('./fakePostgrest');
  return {
    getAuthenticatedUser: async () => state.user,
    createServerClient: async () => ({}),
    canManageBusiness: async (_s: unknown, _u: string, businessId: string) => state.managerOf.includes(businessId),
    getBusinessRoleForUser: async (_s: unknown, _u: string, businessId: string) =>
      state.memberOf.includes(businessId) ? 'investor' : null,
    createAdminClient: () => fake(state.tables).client,
  };
});

import { DELETE, PATCH } from '@/app/api/omni-channel/[businessId]/pricing-rules/[ruleId]/route';
import { GET } from '@/app/api/omni-channel/[businessId]/pricing-rules/route';

const ruleCtx = (businessId: string, ruleId: string) => ({ params: Promise.resolve({ businessId, ruleId }) });
const listCtx = (businessId: string) => ({ params: Promise.resolve({ businessId }) });
const req = (method: string, body?: unknown) =>
  new Request('http://localhost/api', {
    method,
    headers: { 'Content-Type': 'application/json' },
    body: body === undefined ? undefined : JSON.stringify(body),
  }) as unknown as NextRequest;
const rule = (id: string) => state.tables.business_pricing_rules.find((r) => r.id === id);

beforeEach(() => {
  state.user = { id: 'penyerang' };
  state.managerOf = ['biz-b'];
  state.memberOf = ['biz-b'];
  state.tables = {
    business_omni_channels: [
      { id: 'oc-a', business_id: 'biz-a' },
      { id: 'oc-b', business_id: 'biz-b' },
    ],
    business_pricing_rules: [
      { id: 'rule-a', omni_channel_id: 'oc-a', date_from: '2026-12-24', date_to: '2026-12-31', price: 900000, label: 'Natal' },
      { id: 'rule-b', omni_channel_id: 'oc-b', date_from: '2026-12-24', date_to: '2026-12-31', price: 500000, label: null },
    ],
  };
});

describe('aturan harga hanya bisa diubah lewat bisnis pemiliknya', () => {
  it('manager bisnis B tidak bisa mengubah harga bisnis A lewat URL bisnis B', async () => {
    const res = await PATCH(req('PATCH', { price: 0 }), ruleCtx('biz-b', 'rule-a'));
    expect(res.status).toBe(404);
    expect(rule('rule-a')?.price).toBe(900000);
  });

  it('manager bisnis B tidak bisa menghapus aturan bisnis A', async () => {
    const res = await DELETE(req('DELETE'), ruleCtx('biz-b', 'rule-a'));
    expect(res.status).toBe(404);
    expect(rule('rule-a')).toBeDefined();
  });

  it('lewat URL bisnis A ditolak karena bukan managernya', async () => {
    expect((await PATCH(req('PATCH', { price: 0 }), ruleCtx('biz-a', 'rule-a'))).status).toBe(403);
    expect((await DELETE(req('DELETE'), ruleCtx('biz-a', 'rule-a'))).status).toBe(403);
    expect(rule('rule-a')?.price).toBe(900000);
  });

  it('aturan milik sendiri tetap bisa diubah dan dihapus', async () => {
    const patched = await PATCH(req('PATCH', { price: 450000 }), ruleCtx('biz-b', 'rule-b'));
    expect(patched.status).toBe(200);
    expect(rule('rule-b')?.price).toBe(450000);

    expect((await DELETE(req('DELETE'), ruleCtx('biz-b', 'rule-b'))).status).toBe(200);
    expect(rule('rule-b')).toBeUndefined();
    expect(rule('rule-a')).toBeDefined();
  });
});

describe('daftar aturan harga hanya untuk anggota bisnis', () => {
  it('bukan anggota → 403, anggota (investor pun) → daftar milik bisnisnya saja', async () => {
    expect((await GET(req('GET'), listCtx('biz-a'))).status).toBe(403);

    const own = await GET(req('GET'), listCtx('biz-b'));
    expect(own.status).toBe(200);
    expect((await own.json()).data.map((r: { id: string }) => r.id)).toEqual(['rule-b']);
  });

  it('tanpa login → 401', async () => {
    state.user = null;
    expect((await GET(req('GET'), listCtx('biz-a'))).status).toBe(401);
  });
});
