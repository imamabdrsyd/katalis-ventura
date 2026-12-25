/** Kategori yang dikoreksi di bot Telegram ikut tersimpan, akunnya juga (Issue #62). */
import { beforeEach, expect, it, vi } from 'vitest';

const BUSINESS_ID = '11111111-1111-4111-8111-111111111111';
const CHAT_ID = 77;
const state = vi.hoisted(() => ({ tables: {} as Record<string, Record<string, unknown>[]>, messages: [] as string[] }));

vi.mock('@/lib/supabase-server', async () => {
  const { createFakeSupabase } = await import('./fakePostgrest');
  return { createAdminClient: () => createFakeSupabase(state.tables).client };
});
vi.mock('@/lib/telegram/api', () => ({
  sendMessage: async (_chatId: number, text: string) => void state.messages.push(text),
}));
vi.mock('@/lib/api/server/rateLimit', () => ({ hitRateLimit: async () => null, rateLimitMessage: () => '' }));
// Tanpa provider AI: teks dibaca parser aturan
vi.mock('@/lib/ai/provider', () => ({ generateText: async () => null, generateTextGeminiVertex: async () => null }));
vi.mock('@/lib/ocr', () => ({ scanReceipt: vi.fn(), OcrQuotaExceededError: class extends Error {} }));

import { handleTelegramUpdate } from '@/lib/telegram/updateHandler';

const chat = (text: string) =>
  handleTelegramUpdate({
    update_id: 1,
    message: { message_id: 1, date: 0, chat: { id: CHAT_ID, type: 'private' }, text },
  });

const account = (code: string, account_type: string, extra: Record<string, unknown>) => ({
  id: `acc-${code}`, business_id: BUSINESS_ID, account_code: code, account_name: code, account_type,
  parent_account_id: `acc-${code[0]}000`, is_active: true, ...extra,
});

beforeEach(() => {
  state.messages = [];
  state.tables = {
    telegram_connections: [{
      telegram_chat_id: CHAT_ID, user_id: 'user-1', default_business_id: BUSINESS_ID,
      default_transaction_status: 'posted', pending_transaction: null, pending_expires_at: null,
    }],
    user_business_roles: [{ user_id: 'user-1', business_id: BUSINESS_ID, role: 'business_manager' }],
    businesses: [{ id: BUSINESS_ID, business_name: 'Warung Uji', created_by: 'user-1', closed_until_date: null }],
    accounts: [
      account('1100', 'ASSET', { is_cash_equivalent: true }),
      account('5100', 'EXPENSE', { default_category: 'OPEX' }),
      account('5200', 'EXPENSE', { default_category: 'VAR' }),
    ],
    transactions: [],
  };
});

it.each([
  ['bayar listrik 500rb', null, 'OPEX', 'acc-5100'],
  ['bayar listrik 500rb', 'hpp', 'VAR', 'acc-5200'],
  ['beli bahan baku 50rb', 'opex', 'OPEX', 'acc-5100'],
])('%s, dikoreksi %s → %s', async (text, correction, category, debit_account_id) => {
  await chat(text);
  if (correction) {
    await chat(correction);
    expect(state.messages.at(-1)).toContain(`Kategori diubah ke *${category}*`);
  }
  await chat('ya');
  expect(state.tables.transactions).toMatchObject([
    { category, debit_account_id, credit_account_id: 'acc-1100', is_double_entry: true, status: 'posted' },
  ]);
});
