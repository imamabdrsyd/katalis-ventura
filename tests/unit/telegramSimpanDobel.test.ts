/** Satu pesan Telegram paling banyak menjadi satu transaksi (Issue #64). */
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { TelegramMessage, TelegramUpdate } from '@/lib/telegram/types';

const BUSINESS_ID = '11111111-1111-4111-8111-111111111111';
const CHAT_ID = 77;

type Row = Record<string, unknown>;
type Button = { text: string; callback_data: string };

const state = vi.hoisted(() => ({
  tables: {} as Record<string, Record<string, unknown>[]>,
  /** Pesan bot sebagaimana terlihat user, setelah semua suntingan. */
  botMessages: [] as { text: string; buttons: { text: string; callback_data: string }[] }[],
  toasts: [] as string[],
  /** Balasan yang cocok tertahan di sini; tanpa `until` server dianggap berhenti selamanya. */
  hold: null as { at: RegExp; until?: Promise<void> } | null,
  /** Koneksi database putus sebelum atau sesudah transaksi berikutnya ditulis. */
  dropAt: null as 'before' | 'after' | null,
  /** Pembacaan AI berikutnya menunggu ini dulu. */
  slowAi: null as Promise<void> | null,
}));

vi.mock('@/lib/supabase-server', async () => {
  const { createFakeSupabase } = await import('./fakePostgrest');
  const onWrite = (stage: 'before' | 'after', table: string) => {
    if (table !== 'transactions' || state.dropAt !== stage) return;
    state.dropAt = null;
    throw new TypeError('fetch failed');
  };
  return { createAdminClient: () => createFakeSupabase(state.tables, { onWrite }).client };
});
vi.mock('@/lib/telegram/api', () => {
  const deliver = async (text: string) => {
    if (!state.hold?.at.test(text)) return;
    const { until } = state.hold;
    state.hold = null;
    await (until ?? new Promise(() => {}));
  };
  return {
    sendMessage: async (_chatId: number, text: string, options?: { reply_markup?: { inline_keyboard: Button[][] } }) => {
      await deliver(text);
      state.botMessages.push({ text, buttons: options?.reply_markup?.inline_keyboard.flat() ?? [] });
    },
    editMessageText: async (_chatId: number, messageId: number, text: string) => {
      await deliver(text);
      state.botMessages[messageId - 1] = { text, buttons: [] };
    },
    answerCallbackQuery: async (_id: string, text = '') => void state.toasts.push(text),
    sendChatAction: async () => {},
    getFile: async (fileId: string) => fileId,
    downloadFile: async (path: string) => Buffer.from(path),
  };
});
vi.mock('@/lib/api/server/rateLimit', () => ({ hitRateLimit: async () => null, rateLimitMessage: () => '' }));
// Tanpa provider AI: teks dibaca parser aturan
vi.mock('@/lib/ai/provider', () => ({
  generateText: async () => null,
  generateTextGeminiVertex: async () => {
    const wait = state.slowAi;
    state.slowAi = null;
    await wait;
    return null;
  },
}));
// Isi "foto" = "<toko>|<total>"
vi.mock('@/lib/ocr', () => ({
  scanReceipt: async (photo: Buffer) => {
    const [vendor, total] = photo.toString().split('|');
    return { provider: 'gemini', raw_text: '', cached: false, parsed: { vendor, total: Number(total), date: '2026-12-26' } };
  },
  OcrQuotaExceededError: class extends Error {},
}));

import { handleTelegramUpdate as send } from '@/lib/telegram/updateHandler';

let lastId = 0;
const message = (content: Partial<TelegramMessage>): TelegramUpdate & { message: TelegramMessage } => {
  lastId += 1;
  return {
    update_id: lastId,
    message: { message_id: lastId, date: 0, chat: { id: CHAT_ID, type: 'private' }, ...content },
  };
};
const say = (text: string) => message({ text });
const photo = (receipt: string) => message({ photo: [{ file_id: receipt, file_unique_id: receipt, width: 1, height: 1 }] });
const edit = (original: { message: TelegramMessage }, text: string): TelegramUpdate => ({
  update_id: ++lastId,
  edited_message: { ...original.message, text },
});

/** Tombol ditekan pada pesan bot ke-n. Tombolnya diingat, karena ketukan kedua terjadi sebelum tombol hilang. */
const buttonsOf = (nth: number) => {
  const { buttons } = state.botMessages[nth - 1];
  return (label: string): TelegramUpdate => ({
    update_id: ++lastId,
    callback_query: {
      id: `cb-${lastId}`,
      from: { id: 1, is_bot: false, first_name: 'Uji' },
      message: { message_id: nth, date: 0, chat: { id: CHAT_ID, type: 'private' } },
      chat_instance: 'x',
      data: buttons.find((button) => button.text.includes(label))!.callback_data,
    },
  });
};

const amounts = () => state.tables.transactions.map((row: Row) => row.amount);
const lastReply = () => state.botMessages.at(-1)!.text;

/** Server tertahan saat mengirim balasan `at`; transaksinya sendiri sudah tersimpan. */
async function sendAndHold(update: TelegramUpdate, at: RegExp, until?: Promise<void>) {
  const before = amounts().length;
  state.hold = { at, until };
  const running = send(update);
  await vi.waitFor(() => {
    expect(state.hold).toBeNull();
    expect(amounts()).toHaveLength(before + 1);
  });
  return { running };
}
/** Janji yang diselesaikan dari luar. */
function gate() {
  let open = () => {};
  const until = new Promise<void>((resolve) => { open = resolve; });
  return { until, open };
}

beforeEach(() => {
  const account = (code: string, account_type: string, extra: Row) => ({
    id: `acc-${code}`, business_id: BUSINESS_ID, account_code: code, account_name: code, account_type,
    parent_account_id: `acc-${code[0]}000`, is_active: true, ...extra,
  });
  Object.assign(state, { botMessages: [], toasts: [], hold: null, dropAt: null, slowAi: null });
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
    ],
    transactions: [],
  };
});

describe('pesan teks', () => {
  it('dua pembelian yang sama, ditulis dan dikonfirmasi dua kali, tetap dua transaksi', async () => {
    for (const text of ['beli lakban 25000', 'ya', 'beli lakban 25000', 'ya']) await send(say(text));
    expect(amounts()).toEqual([25000, 25000]);
  });

  it('"ya" dikirim ulang Telegram karena server berhenti sebelum selesai', async () => {
    await send(say('beli lakban 25000'));
    const yes = say('ya');
    await sendAndHold(yes, /tersimpan/);
    await send(yes);
    expect(amounts()).toEqual([25000]);
    expect(lastReply()).toMatch(/tersimpan/);
  });

  it('"ya" yang sama diproses dua kali bersamaan', async () => {
    await send(say('beli lakban 25000'));
    const yes = say('ya');
    await Promise.all([send(yes), send(yes)]);
    expect(amounts()).toEqual([25000]);
  });

  it('proses pertama baru selesai setelah pesannya dikirim ulang dan dikonfirmasi', async () => {
    const purchase = say('beli lakban 25000');
    const ai = gate();
    state.slowAi = ai.until;
    const first = send(purchase);
    await vi.waitFor(() => expect(state.slowAi).toBeNull());
    await send(purchase);
    await send(say('ya'));
    ai.open();
    await first;
    await send(say('ya'));
    expect(amounts()).toEqual([25000]);
  });

  it('proses lama yang selesai belakangan tidak menghapus transaksi baru yang menunggu', async () => {
    await send(say('beli lakban 25000'));
    const yes = say('ya');
    const reply = gate();
    const { running } = await sendAndHold(yes, /tersimpan/, reply.until);
    await send(yes);
    await new Promise((resolve) => setTimeout(resolve, 5));
    await send(say('beli kardus 50000'));
    reply.open();
    await running;
    await send(say('ya'));
    expect(amounts()).toEqual([25000, 50000]);
  });

  it('"ya" kedua kali tidak disuruh menulis ulang transaksinya', async () => {
    for (const text of ['beli lakban 25000', 'ya', 'ya']) await send(say(text));
    expect(amounts()).toEqual([25000]);
    expect(lastReply()).not.toMatch(/Tidak bisa membaca/);
    expect(lastReply()).toMatch(/lihat transaksi hari ini/);
  });

  it('pesan yang diedit setelah tersimpan tidak menjadi transaksi kedua', async () => {
    const purchase = say('beli lakban 25000');
    await send(purchase);
    await send(say('ya'));
    await send(edit(purchase, 'beli lakban besar 25000'));
    expect(lastReply()).toMatch(/sudah tersimpan/);
    await send(say('ya'));
    expect(amounts()).toEqual([25000]);
  });

  it('pesan yang diedit sebelum dikonfirmasi: yang tersimpan versi barunya', async () => {
    const purchase = say('beli lakban 25000');
    await send(purchase);
    await send(edit(purchase, 'beli lakban 26000'));
    await send(say('ya'));
    expect(amounts()).toEqual([26000]);
  });

  it('tersimpan tapi jawaban database hilang: tidak dilaporkan gagal', async () => {
    await send(say('beli lakban 25000'));
    state.dropAt = 'after';
    await send(say('ya'));
    expect(amounts()).toEqual([25000]);
    expect(lastReply()).toMatch(/tersimpan/);
  });

  it('gagal tersimpan: cukup "ya" lagi, tanpa menulis ulang', async () => {
    await send(say('beli lakban 25000'));
    state.dropAt = 'before';
    await send(say('ya'));
    expect(amounts()).toEqual([]);
    expect(lastReply()).toMatch(/Gagal/);
    await send(say('ya'));
    expect(amounts()).toEqual([25000]);
  });
});

describe('foto struk', () => {
  it('tombol Simpan dikirim ulang Telegram karena server berhenti sebelum selesai', async () => {
    await send(photo('Toko Plastik|25000'));
    const save = buttonsOf(1)('Simpan');
    await sendAndHold(save, /di-posting/);
    await send(save);
    expect(amounts()).toEqual([25000]);
    expect(state.botMessages[0].text).toMatch(/✅/);
  });

  it('tombol Simpan diketuk dua kali: pesannya tetap "tersimpan"', async () => {
    await send(photo('Toko Plastik|25000'));
    const press = buttonsOf(1);
    await send(press('Simpan'));
    await send(press('Simpan'));
    expect(amounts()).toEqual([25000]);
    expect(state.botMessages[0].text).toMatch(/✅/);
    expect(state.toasts.at(-1)).toMatch(/Sudah tersimpan/);
  });

  it('foto dikirim ulang Telegram: dua draft, tetap satu transaksi', async () => {
    const receipt = photo('Toko Plastik|25000');
    await send(receipt);
    await send(receipt);
    await send(buttonsOf(1)('Simpan'));
    await send(buttonsOf(2)('Simpan'));
    expect(amounts()).toEqual([25000]);
    expect(state.toasts.at(-1)).toMatch(/Sudah tersimpan/);
  });

  it('dua struk berturut-turut: Batal di struk pertama tidak membatalkan yang kedua', async () => {
    await send(photo('Toko Plastik|25000'));
    await send(photo('Toko Kardus|50000'));
    await send(buttonsOf(1)('Batal'));
    await send(buttonsOf(2)('Simpan'));
    expect(amounts()).toEqual([50000]);
  });

  it('dua struk berturut-turut: tombol hanya menyimpan struknya sendiri', async () => {
    await send(photo('Toko Plastik|25000'));
    await send(photo('Toko Kardus|50000'));
    await send(buttonsOf(1)('Simpan'));
    expect(amounts()).toEqual([]);
    expect(state.botMessages[0].text).toMatch(/Kirim ulang/);
    await send(buttonsOf(2)('Simpan'));
    expect(amounts()).toEqual([50000]);
    expect(state.botMessages[1].text).toMatch(/✅/);
  });

  it('gagal tersimpan: tombolnya masih ada dan bisa ditekan lagi', async () => {
    await send(photo('Toko Plastik|25000'));
    state.dropAt = 'before';
    await send(buttonsOf(1)('Simpan'));
    expect(amounts()).toEqual([]);
    expect(lastReply()).toMatch(/Gagal/);
    await send(buttonsOf(1)('Simpan'));
    expect(amounts()).toEqual([25000]);
  });
});
