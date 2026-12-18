import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { NextRequest } from 'next/server';

// GET /api/omni-channel/[businessId] memakai admin client (tanpa RLS), jadi route
// sendiri yang wajib membatasi pembaca ke anggota bisnis — termasuk draft yang
// belum dipublikasikan.
const state = vi.hoisted(() => ({
  user: { id: 'user-luar' } as { id: string } | null,
  memberOf: [] as string[],
  tables: {} as Record<string, Record<string, unknown>[]>,
}));

vi.mock('@/lib/supabase-server', async () => {
  const { createFakeSupabase } = await import('./fakePostgrest');
  return {
    getAuthenticatedUser: async () => state.user,
    createServerClient: async () => ({}),
    canManageBusiness: async () => false,
    getBusinessRoleForUser: async (_s: unknown, _u: string, businessId: string) =>
      state.memberOf.includes(businessId) ? 'investor' : null,
    createAdminClient: () => createFakeSupabase(state.tables).client,
  };
});

import { GET } from '@/app/api/omni-channel/[businessId]/route';

const ctx = (businessId: string) => ({ params: Promise.resolve({ businessId }) });
const req = () => new Request('http://localhost/api') as unknown as NextRequest;

beforeEach(() => {
  state.user = { id: 'user-luar' };
  state.memberOf = [];
  state.tables = {
    business_omni_channels: [{ id: 'oc-a', business_id: 'biz-a', slug: 'draft-a', is_published: false, title: 'Draft rahasia' }],
  };
});

describe('GET /api/omni-channel/[businessId]', () => {
  it('tanpa login → 401', async () => {
    state.user = null;
    expect((await GET(req(), ctx('biz-a'))).status).toBe(401);
  });

  it('user login yang bukan anggota tidak bisa membaca draft bisnis lain', async () => {
    const res = await GET(req(), ctx('biz-a'));
    expect(res.status).toBe(403);
    expect(JSON.stringify(await res.json())).not.toContain('Draft rahasia');
  });

  it('anggota bisnis (investor pun) tetap bisa membaca', async () => {
    state.memberOf = ['biz-a'];
    const res = await GET(req(), ctx('biz-a'));
    expect(res.status).toBe(200);
    expect((await res.json()).data.title).toBe('Draft rahasia');
  });
});
