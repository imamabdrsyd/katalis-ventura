/**
 * Impor CSV channel di `/agent`: hasilnya harus sampai ke layar.
 *
 * Aliran progresnya dulu ditutup dua kali di sebagian jalur. Penutupan kedua membuang
 * pesan yang belum terkirim, jadi impor TikTok yang berhasil tampil sebagai "network
 * error" (Issue #60).
 */
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { NextRequest } from 'next/server';

type Row = Record<string, unknown>;
interface AgentEvent {
  type: string;
  message?: string;
  data?: Row;
}

const BUSINESS_ID = '11111111-1111-4111-8111-111111111111';

const state = vi.hoisted(() => ({
  tables: {} as Record<string, Record<string, unknown>[]>,
  rpc: vi.fn(async (_name: string, _args: { p_header: Record<string, unknown> }) => ({ data: null, error: null })),
}));

vi.mock('@/lib/supabase-server', async () => {
  const { createFakeSupabase } = await import('./fakePostgrest');
  return {
    getAuthenticatedUser: async () => ({ id: 'user-1' }),
    getBusinessRoleForUser: async () => 'business_manager',
    createServerClient: async () => Object.assign(createFakeSupabase(state.tables).client, { rpc: state.rpc }),
  };
});
vi.mock('@/lib/api/server/rateLimit', () => ({ enforceRateLimit: async () => null }));
vi.mock('@/lib/ai/provider', () => ({ generateTextGeminiVertex: async () => null }));

import { POST } from '@/app/api/agent/import-csv/route';

const CSV = {
  tiktok_tokopedia: [
    'Order ID,Order Status,SKU Subtotal After Discount,Purchase Channel,Paid Time',
    '1001,Selesai,85000,TikTok,05/01/2026 08:30:00',
    '1002,Selesai,120000,Tokopedia,06/01/2026 09:00:00',
  ].join('\n'),
  airbnb: [
    'Date,Type,Start date,End date,Nights,Guest,Service fee,Gross earnings',
    '01/05/2026,Reservation,01/03/2026,01/05/2026,2,Tamu Uji,150000,1000000',
  ].join('\n'),
};

async function runImport(channel: string, csv: string | Uint8Array<ArrayBuffer>): Promise<AgentEvent[]> {
  const body = new FormData();
  body.append('file', new File([csv], 'impor.csv', { type: 'text/csv' }));
  body.append('businessId', BUSINESS_ID);
  body.append('channel', channel);
  const response = await POST(
    new Request('http://localhost/api/agent/import-csv', { method: 'POST', body }) as unknown as NextRequest
  );
  // Jaringan lebih lambat dari server: pesan terakhir masih antre saat aliran ditutup
  await new Promise((resolve) => setTimeout(resolve, 20));
  const text = await response.text();
  return text.split('\n\n').filter(Boolean).map((event) => JSON.parse(event.replace(/^data: /, '')));
}

const account = (code: string, name: string, type: string, extra: Row = {}): Row => ({
  id: `acc-${code}`,
  business_id: BUSINESS_ID,
  account_code: code,
  account_name: name,
  account_type: type,
  is_active: true,
  ...extra,
});

beforeEach(() => {
  state.rpc.mockClear();
  state.tables = {
    accounts: [
      account('1200', 'Bank', 'ASSET', { is_cash_equivalent: true }),
      account('4100', 'Pendapatan Penjualan', 'REVENUE', { default_category: 'EARN' }),
      account('5900', 'Komisi Platform', 'EXPENSE'),
    ],
    transactions: [],
  };
});

it.each([
  ['tiktok_tokopedia', 'Selesai! 2 pesanan diimpor.', ['2026-01-05', '2026-01-06']],
  ['airbnb', 'Selesai! 1 transaksi berhasil diimpor.', ['2026-01-05']],
] as const)('%s: ringkasan hasil sampai ke layar', async (channel, message, dates) => {
  const events = await runImport(channel, CSV[channel]);

  expect(events.slice(-2)).toEqual([
    { type: 'result', message, data: expect.objectContaining({ inserted: dates.length, failed: 0 }) },
    { type: 'done' },
  ]);
  expect(events.some((event) => event.type === 'error')).toBe(false);
  expect(state.rpc.mock.calls.map(([, args]) => args.p_header.date)).toEqual(dates);
});

it('nama produk dan pembeli dari file yang disimpan ulang di Excel terbaca benar (Issue #67)', async () => {
  const csv = [
    'Order ID,Order Status,SKU Subtotal After Discount,Purchase Channel,Paid Time,Product Name,Recipient',
    '1001,Selesai,85000,TikTok,05/01/2026 08:30:00,Crème 30ml,José',
  ].join('\n');
  await runImport('tiktok_tokopedia', new Uint8Array(Buffer.from(csv, 'latin1')));

  expect(state.rpc.mock.calls[0][1].p_header).toMatchObject({ description: 'Crème 30ml', name: 'José' });
});

it('file Airbnb yang disimpan ulang di Excel di Mac: baris dan nama tamunya terbaca (Issue #67)', async () => {
  // Mac Roman: "é" = 0x8E, dan barisnya dipisah CR saja
  const csv = CSV.airbnb.replace('Tamu Uji', 'Jos\x8e').replaceAll('\n', '\r');
  await runImport('airbnb', new Uint8Array(Buffer.from(csv, 'latin1')));

  expect(state.rpc.mock.calls.map(([, args]) => args.p_header.name)).toEqual(['José']);
});

describe('yang gagal berakhir dengan pesan error, bukan "selesai"', () => {
  it.each([
    ['tiktok_tokopedia', 'akun Pendapatan Penjualan (Revenue) dan akun Kas/Bank (Asset)'],
    ['airbnb', 'akun Pendapatan Sewa (Revenue) dan akun Bank/Kas (Asset)'],
  ] as const)('%s: akun yang dibutuhkan belum ada', async (channel, missing) => {
    state.tables.accounts = [account('5900', 'Komisi Platform', 'EXPENSE')];
    const events = await runImport(channel, CSV[channel]);

    expect(events.slice(-2)).toEqual([
      {
        type: 'error',
        message: `Belum ada yang diimpor: bisnis ini belum punya ${missing}. Tambahkan dulu di Bagan Akun, lalu impor lagi.`,
      },
      { type: 'done' },
    ]);
    expect(events.some((event) => event.type === 'result')).toBe(false);
    expect(state.rpc).not.toHaveBeenCalled();
  });

  it.each([
    ['channel belum didukung', 'shopee', 'a,b\n1,2', 'belum didukung'],
    ['file TikTok kosong', 'tiktok_tokopedia', '', 'File CSV kosong'],
    ['file Airbnb kosong', 'airbnb', '', 'File CSV kosong'],
  ])('%s', async (_label, channel, csv, message) => {
    const events = await runImport(channel, csv);
    expect(events.slice(-2)).toEqual([{ type: 'error', message: expect.stringContaining(message) }, { type: 'done' }]);
  });

  it.each(['tiktok_tokopedia', 'airbnb'] as const)('%s: koneksi putus di tengah impor', async (channel) => {
    state.rpc.mockRejectedValueOnce(new Error('koneksi putus'));
    const events = await runImport(channel, CSV[channel]);
    expect(events.slice(-2)).toEqual([{ type: 'error', message: 'koneksi putus' }, { type: 'done' }]);
  });
});
