import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';

/** Penghitung tiruan dengan kontrak yang sama seperti RPC `hit_rate_limit` (migr 157). */
const hits = new Map<string, number>();
let rpcError: { message: string } | null = null;

vi.mock('@/lib/supabase-server', () => ({
  createAdminClient: () => ({
    rpc: (_name: string, args: { p_key: string; p_window_seconds: number }) => ({
      single: async () => {
        if (rpcError) return { data: null, error: rpcError };
        const hit_count = (hits.get(args.p_key) ?? 0) + 1;
        hits.set(args.p_key, hit_count);
        return { data: { hit_count, retry_after: args.p_window_seconds }, error: null };
      },
    }),
  }),
}));

import {
  clientIp,
  enforceRateLimit,
  hitRateLimit,
  rateLimitMessage,
} from '@/lib/api/server/rateLimit';

async function hitTimes(n: number, name: Parameters<typeof hitRateLimit>[0], subject: string) {
  for (let i = 0; i < n; i++) await hitRateLimit(name, subject);
}

beforeEach(() => {
  hits.clear();
  rpcError = null;
});

describe('hitRateLimit', () => {
  it('meloloskan tepat sebanyak batasnya, lalu menahan yang berikutnya', async () => {
    await hitTimes(9, 'booking-ip', '1.2.3.4');

    expect(await hitRateLimit('booking-ip', '1.2.3.4')).toBeNull();
    expect(await hitRateLimit('booking-ip', '1.2.3.4')).toBe(600);
  });

  it('menghitung tiap pengirim dan tiap jalur terpisah', async () => {
    await hitTimes(11, 'booking-ip', '1.2.3.4');

    expect(await hitRateLimit('booking-ip', '5.6.7.8')).toBeNull();
    expect(await hitRateLimit('event-ip', '1.2.3.4')).toBeNull();
  });

  it('permintaan yang ditahan batas per menit tidak ikut menghabiskan jatah harian', async () => {
    await hitTimes(100, 'ai-chat', 'user-1');

    expect(hits.get('ai-chat:60:user-1')).toBe(100);
    expect(hits.get('ai-chat:86400:user-1')).toBe(15);
  });
});

describe('saat penghitungnya sendiri gagal', () => {
  beforeEach(() => {
    rpcError = { message: 'db down' };
    vi.spyOn(console, 'error').mockImplementation(() => {});
  });
  afterEach(() => vi.restoreAllMocks());

  it('meloloskan permintaan, tapi tercatat di log', async () => {
    expect(await hitRateLimit('ai-chat', 'user-1')).toBeNull();
    expect(console.error).toHaveBeenCalled();
  });
});

describe('enforceRateLimit', () => {
  it('null selama dalam batas, lalu 429 dengan Retry-After dan pesan untuk user', async () => {
    expect(await enforceRateLimit('booking-ip', '1.2.3.4')).toBeNull();
    await hitTimes(9, 'booking-ip', '1.2.3.4');

    const response = await enforceRateLimit('booking-ip', '1.2.3.4');

    expect(response?.status).toBe(429);
    expect(response?.headers.get('Retry-After')).toBe('600');
    expect(await response?.json()).toEqual({
      error: 'Terlalu banyak permintaan. Coba lagi dalam 10 menit.',
    });
  });
});

describe('rateLimitMessage', () => {
  it.each([
    [45, '45 detik'],
    [61, '2 menit'],
    [7200, '2 jam'],
  ])('%i detik → "%s"', (retryAfter, wait) => {
    expect(rateLimitMessage(retryAfter)).toContain(wait);
  });
});

describe('clientIp', () => {
  const ipFrom = (headers: Record<string, string>) =>
    clientIp(new Request('http://localhost', { headers }));

  it('memakai IP yang dihitung proxy Vercel, bukan klaim pengirim', () => {
    expect(ipFrom({ 'x-real-ip': '1.2.3.4', 'x-forwarded-for': '6.6.6.6' })).toBe('1.2.3.4');
  });

  it('tanpa x-real-ip, mengabaikan IP yang disisipkan pengirim di depan', () => {
    expect(ipFrom({ 'x-forwarded-for': '6.6.6.6, 1.2.3.4' })).toBe('1.2.3.4');
  });

  it('tetap mengembalikan kunci saat header tidak ada', () => {
    expect(ipFrom({})).toBe('unknown');
  });
});
