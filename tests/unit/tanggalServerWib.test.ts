/**
 * Tanggal yang ditentukan server mengikuti WIB.
 * Server berjalan di UTC, jadi sebelum pukul 07.00 WIB `new Date()` di sana masih
 * menunjuk kemarin, dan di tanggal 1 masih bulan kemarin (Issue #59, Shopee di
 * Issue #60). Bagian yang dihitung di browser diuji di `tanggalLokalPencatatan.test.ts`.
 */
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import type { NextRequest } from 'next/server';
import { ACC, doubleEntryTxn } from './fixtures';
import { fakeUuid } from './fakePostgrest';

type Row = Record<string, unknown>;

const BUSINESS_ID = '11111111-1111-4111-8111-111111111111';
const CHAT_ID = 77;

const state = vi.hoisted(() => ({
  tables: {} as Record<string, Record<string, unknown>[]>,
  messages: [] as string[],
  documents: [] as { filename: string; caption: string; pdf: string }[],
}));

vi.mock('@/lib/supabase-server', async () => {
  const { createFakeSupabase } = await import('./fakePostgrest');
  const client = () => createFakeSupabase(state.tables).client;
  return {
    getAuthenticatedUser: async () => ({ id: 'user-1' }),
    getBusinessRoleForUser: async () => 'business_manager',
    canManageBusiness: async () => true,
    createServerClient: async () => client(),
    createAdminClient: client,
  };
});
vi.mock('@/lib/telegram/api', () => ({
  sendMessage: async (_chatId: number, text: string) => void state.messages.push(text),
  editMessageText: async (_chatId: number, _messageId: number, text: string) => void state.messages.push(text),
  sendDocument: async (_chatId: number, buffer: Buffer, filename: string, caption: string) =>
    void state.documents.push({ filename, caption, pdf: Buffer.from(buffer).toString('latin1') }),
  answerCallbackQuery: async () => {},
  sendChatAction: async () => {},
  getFile: async () => null,
  downloadFile: async () => null,
}));
vi.mock('@/lib/api/server/rateLimit', () => ({
  hitRateLimit: async () => null,
  enforceRateLimit: async () => null,
  rateLimitMessage: () => '',
}));
// Tanpa provider AI: teks dibaca parser aturan, yang tidak pernah mengisi tanggal
vi.mock('@/lib/ai/provider', () => ({
  generateText: async () => null,
  generateTextGeminiVertex: vi.fn(async () => null),
}));
vi.mock('@/lib/ocr', () => ({ scanReceipt: vi.fn(), OcrQuotaExceededError: class extends Error {} }));

import { handleTelegramUpdate } from '@/lib/telegram/updateHandler';
import { parseDateFromText } from '@/lib/telegram/dateParser';
import { parsePeriodFromText } from '@/lib/telegram/periodParser';
import { buildFinancialContext } from '@/lib/ai/financialContext';
import { generateTextGeminiVertex } from '@/lib/ai/provider';
import { parseAirbnbCSV } from '@/lib/agent/airbnbParser';
import { parseTikTokTokopediaCSV } from '@/lib/agent/tiktokTokopediaParser';
import { mapOrderToTransaction } from '@/lib/ecommerce/shopee/mapper';
import type { ShopeeOrderDetail } from '@/lib/ecommerce/shopee/types';
import { interpretImportInstruction } from '@/lib/agent/instructionInterpreter';
import { parseDate as parseReceiptDate } from '@/lib/ocr/parser';
import { POST as parseTransaction } from '@/app/api/ai/parse-transaction/route';
import { POST as createBusiness } from '@/app/api/businesses/route';
import { PATCH as updateBusiness } from '@/app/api/businesses/[businessId]/route';

const NEW_YEAR = '2026-12-31T23:30:00Z'; // 1 Jan 2027 pukul 06.30 WIB

/** [jam di WIB, saat yang sama dalam UTC, tanggal yang benar, tulisan di pesan bot] */
const moments = [
  ['00.05', '2026-12-24T17:05:00Z', '2026-12-25', '25/12/2026'],
  ['06.30', '2026-12-24T23:30:00Z', '2026-12-25', '25/12/2026'],
  ['06.30 tahun baru', NEW_YEAR, '2027-01-01', '01/01/2027'],
  ['14.00', '2026-12-25T07:00:00Z', '2026-12-25', '25/12/2026'],
] as const;

const accountRow = (code: string, name: string, type: string, extra: Row = {}): Row => ({
  id: `acc-${code}`,
  business_id: BUSINESS_ID,
  account_code: code,
  account_name: name,
  account_type: type,
  is_active: true,
  ...extra,
});

const chat = (text: string) =>
  handleTelegramUpdate({
    update_id: 1,
    message: { message_id: 1, date: 0, chat: { id: CHAT_ID, type: 'private' }, text },
  });

const request = (body: unknown) =>
  new Request('http://localhost/api', { method: 'POST', body: JSON.stringify(body) }) as unknown as NextRequest;

const ORIGINAL_TZ = process.env.TZ;
beforeAll(() => {
  process.env.TZ = 'UTC';
  vi.useFakeTimers({ toFake: ['Date'] });
});
afterAll(() => {
  process.env.TZ = ORIGINAL_TZ;
  vi.useRealTimers();
});
beforeEach(() => {
  state.messages = [];
  state.documents = [];
  state.tables = {
    telegram_connections: [
      {
        telegram_chat_id: CHAT_ID,
        user_id: 'user-1',
        default_business_id: BUSINESS_ID,
        default_transaction_status: 'posted',
        pending_transaction: null,
        pending_expires_at: null,
      },
    ],
    user_business_roles: [{ user_id: 'user-1', business_id: BUSINESS_ID, role: 'business_manager' }],
    businesses: [{ id: BUSINESS_ID, business_name: 'Warung Uji', created_by: 'user-1', closed_until_date: null }],
    accounts: [
      accountRow('1100', 'Kas', 'ASSET', { is_cash_equivalent: true, parent_account_id: 'acc-1000' }),
      accountRow('3100', "Owner's Capital", 'EQUITY', { is_stock: true, parent_account_id: 'acc-3000' }),
      accountRow('5100', 'Beban Operasional', 'EXPENSE', { default_category: 'OPEX', parent_account_id: 'acc-5000' }),
    ],
    transactions: [],
    active_transactions: [],
  };
});

describe.each(moments)('pukul %s WIB', (_jam, instant, today, displayed) => {
  beforeEach(() => vi.setSystemTime(new Date(instant)));

  it('bot Telegram mencatat hari itu, sama dengan tanggal di pesan konfirmasinya', async () => {
    await chat('bayar listrik 500rb');
    expect(state.messages.at(-1)).toContain(displayed);
    await chat('ya');
    expect(state.tables.transactions).toMatchObject([{ date: today, amount: 500_000, status: 'posted' }]);
  });

  it('koreksi kategori di bot menampilkan tanggal yang sama', async () => {
    await chat('bayar listrik 500rb');
    await chat('hpp');
    expect(state.messages.at(-1)).toContain('Kategori diubah');
    expect(state.messages.at(-1)).toContain(displayed);
  });

  it('struk di bot tanpa tanggal terbaca dicatat hari itu', async () => {
    Object.assign(state.tables.telegram_connections[0], {
      pending_transaction: { _type: 'ocr_draft', total: 85_000, vendor: 'Toko Uji', provider: 'ocr_space', raw_text: '' },
      pending_expires_at: new Date(Date.now() + 60_000).toISOString(),
    });
    await handleTelegramUpdate({
      update_id: 2,
      callback_query: {
        id: 'cb-1',
        from: { id: 1, is_bot: false, first_name: 'Uji' },
        chat_instance: 'x',
        data: 'ocr:save',
        message: { message_id: 9, date: 0, chat: { id: CHAT_ID, type: 'private' } },
      },
    });
    expect(state.tables.transactions).toMatchObject([{ date: today, amount: 85_000 }]);
  });

  it('"lihat transaksi hari ini" membuka hari itu', async () => {
    state.tables.active_transactions = [
      { business_id: BUSINESS_ID, date: today, name: 'Kopi susu', description: 'Kopi susu', amount: 18_000, category: 'EARN', status: 'posted' },
    ];
    await chat('lihat transaksi hari ini');
    expect(state.messages.at(-1)).toContain(displayed);
    expect(state.messages.at(-1)).toContain('Kopi susu');
  });

  it('draf AXION Agent bertanggal hari itu', async () => {
    const res = await parseTransaction(request({ business_id: BUSINESS_ID, text: 'bayar listrik 500rb' }));
    expect(await res.json()).toMatchObject({ data: { date: today, amount: 500_000 } });
  });

  it('AXION Agent menganggap hari itu sebagai hari ini', () => {
    const sale = doubleEntryTxn({ date: today, category: 'EARN', amount: 300_000, debit: ACC.kas, credit: ACC.revenue });
    const context = buildFinancialContext('Warung Uji', 'food_and_beverage', [sale], [], new Date());
    expect(context).toContain(`Tanggal hari ini: ${today}`);
    // Bulan berjalan ikut masuk ke laba rugi per bulan & transaksi terbesar
    expect(context).toMatch(/: Revenue Rp 300\.000 /);
    expect(context).toContain(`  - ${today} |`);
  });

  it('baris impor marketplace tanpa tanggal dicatat hari itu', () => {
    const airbnb = parseAirbnbCSV('Date,Type,Guest,Service fee,Gross earnings\n,Reservation,Tamu Uji,150000,1000000');
    expect(airbnb.bookings).toMatchObject([{ date: today, grossEarnings: 1_000_000 }]);

    const marketplace = parseTikTokTokopediaCSV(
      'Order ID,Order Status,SKU Subtotal After Discount,Created Time,Paid Time\n1001,Selesai,85000,,'
    );
    expect(marketplace.orders).toMatchObject([{ date: today, revenue: 85_000 }]);
  });

  it('order Shopee dicatat di hari order itu dibuat', () => {
    const order = { order_sn: 'SN1', create_time: Date.parse(instant) / 1000, total_amount: 85_000 } as ShopeeOrderDetail;
    const accounts = { cashOrBankAccountId: 'acc-1100', revenueAccountId: 'acc-4100' };
    expect(mapOrderToTransaction(order, BUSINESS_ID, accounts).date).toBe(today);
  });

  it('modal awal bisnis baru dicatat hari itu', async () => {
    // Di aplikasi, akun ini dibuat fungsi database `create_default_accounts`
    const newBusinessId = fakeUuid(1);
    state.tables.accounts = state.tables.accounts.map((row) => ({ ...row, business_id: newBusinessId }));

    const res = await createBusiness(
      request({ business_name: 'Bisnis Baru', business_sector: 'food_and_beverage', capital_investment: 10_000_000 })
    );
    expect(res.status).toBe(201);
    expect(state.tables.transactions).toMatchObject([
      { business_id: newBusinessId, name: 'Modal Investasi Awal', date: today, amount: 10_000_000 },
    ]);
  });

  it('modal awal yang baru diisi lewat ubah bisnis dicatat hari itu', async () => {
    const res = await updateBusiness(request({ capital_investment: 5_000_000 }), {
      params: Promise.resolve({ businessId: BUSINESS_ID }),
    });
    expect(res.status).toBe(200);
    expect(state.tables.transactions).toMatchObject([{ name: 'Modal Investasi Awal', date: today, amount: 5_000_000 }]);
  });
});

describe('1 Januari pukul 06.30 WIB', () => {
  beforeEach(() => vi.setSystemTime(new Date(NEW_YEAR)));

  it('tutup buku tahun lalu tidak menolak transaksi tahun baru', async () => {
    state.tables.businesses[0].closed_until_date = '2026-12-31';
    await chat('bayar listrik 500rb');
    await chat('ya');
    expect(state.tables.transactions).toMatchObject([{ date: '2027-01-01' }]);
  });

  it('laporan "bulan ini" di bot memuat Januari, dengan tanggal cetak 1 Januari', async () => {
    await chat('laba rugi bulan ini');
    expect(state.documents).toHaveLength(1);
    const [report] = state.documents;
    expect(report.filename).toBe('laba-rugi-2027-01-01-2027-01-31.pdf');
    expect(report.caption).toContain('Januari 2027');
    expect(report.pdf).toContain('1 Januari 2027');
  });

  it('kata waktu di bot dihitung dari hari itu', () => {
    expect(parseDateFromText('lihat transaksi kemarin')?.date).toBe('2026-12-31');
    expect(parseDateFromText('lihat transaksi 3 hari lalu')?.date).toBe('2026-12-29');
    expect(parseDateFromText('lihat transaksi 5 januari')?.date).toBe('2027-01-05');
    expect(parsePeriodFromText('laba rugi bulan lalu')).toMatchObject({ startDate: '2026-12-01', endDate: '2026-12-31' });
    expect(parsePeriodFromText('laba rugi tahun ini')).toMatchObject({ startDate: '2027-01-01', endDate: '2027-12-31' });
    expect(parsePeriodFromText('neraca q1')).toMatchObject({ startDate: '2027-01-01', endDate: '2027-03-31' });
  });

  it('instruksi impor AXION Agent memakai tahun baru', async () => {
    await interpretImportInstruction('impor bulan Januari saja');
    expect(vi.mocked(generateTextGeminiVertex).mock.lastCall?.[0]).toContain('Tahun konteks: 2027.');
  });

  it('struk tanpa tahun memakai tahun baru', () => {
    expect(parseReceiptDate('1 Januari')).toBe('2027-01-01');
  });
});
