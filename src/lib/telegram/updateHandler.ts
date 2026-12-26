import { createHash } from 'crypto';
import { createAdminClient } from '@/lib/supabase-server';
import {
  sendMessage,
  sendDocument,
  sendChatAction,
  getFile,
  downloadFile,
  answerCallbackQuery,
  editMessageText,
} from './api';
import {
  handleStartCommand,
  handleLinkWithToken,
  handleSaldoCommand,
  handleBisnisCommand,
  handleHelpCommand,
  handleSettingCommand,
  handleTanyaCommand,
} from './commands';
import { hitRateLimit, rateLimitMessage } from '@/lib/api/server/rateLimit';
import { extractTransactionFromText } from '@/lib/ai/parseTransaction';
import { isTransactionCancellation } from './parser';
import { canReadBusiness, NO_LONGER_MEMBER_MESSAGE } from './access';
import { parseDateFromText, isListTransactionIntent } from './dateParser';
import { parsePeriodFromText, detectReportType, ReportType } from './periodParser';
import { resolveForCategory, smartResolveTransaction } from '@/lib/import/smartResolver';
import {
  generateIncomeStatementPDF,
  generateBalanceSheetPDF,
  generateCashFlowPDF,
} from './reportGenerator';
import {
  formatTransactionConfirmation,
  formatTransactionSaved,
  formatTransactionList,
  formatOcrDraft,
  formatOcrSaved,
  TransactionListItem,
} from './formatter';
import {
  TelegramUpdate,
  TelegramMessage,
  TelegramCallbackQuery,
  ParsedTransaction,
  PendingTransaction,
} from './types';
import { scanReceipt, OcrQuotaExceededError } from '@/lib/ocr';
import type { OcrProvider } from '@/lib/ocr/types';
import { startOfTodayWib, todayWib } from '@/lib/utils/date';
import type { Account } from '@/types';

const CONFIRMATION_WORDS = ['ya', 'y', 'yes', 'iya', 'ok', 'oke'];

/**
 * Id transaksi dihitung dari pesan asalnya, jadi satu pesan paling banyak menjadi satu
 * transaksi. Pesan yang dikirim ulang Telegram, tombol yang diketuk dua kali, dan pesan
 * yang diedit menghasilkan id yang sama, yang ditolak kunci utama tabel `transactions`.
 * Waktu kirim ikut dihitung karena nomor pesan terulang dari awal bila bot diganti.
 */
function transactionIdFor({ chat, message_id, date }: TelegramMessage): string {
  const hash = createHash('sha256').update(`telegram:${chat.id}:${message_id}:${date}`).digest('hex');
  // UUID versi 8: isinya bebas selain digit versi dan varian
  return [hash.slice(0, 8), hash.slice(8, 12), `8${hash.slice(12, 15)}`, `8${hash.slice(15, 18)}`, hash.slice(18, 30)].join('-');
}

async function isAlreadySaved(transactionId: string): Promise<boolean> {
  const { data } = await createAdminClient()
    .from('transactions')
    .select('id')
    .eq('id', transactionId)
    .maybeSingle();
  return !!data;
}

/** Kosongkan pending yang sudah selesai, kecuali sudah diganti transaksi yang lebih baru. */
async function clearPending(chatId: number, expiresAt: string): Promise<void> {
  await createAdminClient()
    .from('telegram_connections')
    .update({ pending_transaction: null, pending_expires_at: null })
    .eq('telegram_chat_id', chatId)
    .eq('pending_expires_at', expiresAt);
}

export async function handleTelegramUpdate(update: TelegramUpdate): Promise<void> {
  // Branch 1: callback dari inline keyboard (klik tombol)
  if (update.callback_query) {
    await handleCallbackQuery(update.callback_query);
    return;
  }

  const message = update.message ?? update.edited_message;
  if (!message) return;

  if (update.edited_message && (await isAlreadySaved(transactionIdFor(message)))) {
    await sendMessage(
      message.chat.id,
      '✏️ Transaksi dari pesan ini sudah tersimpan, jadi editannya tidak ikut tercatat. Ubah transaksinya di aplikasi, atau kirim pesan baru kalau ini transaksi lain.'
    );
    return;
  }

  // Branch 2: foto struk → OCR flow
  if (message.photo && message.photo.length > 0) {
    await handlePhotoMessage(message);
    return;
  }

  if (!message.text) return;

  const chatId = message.chat.id;
  const text = message.text.trim();
  const from = message.from;

  if (text.startsWith('/')) {
    const [cmd, ...args] = text.split(/\s+/);
    const cmdName = cmd.toLowerCase().split('@')[0]; // hapus @botname jika ada

    switch (cmdName) {
      case '/start': await handleStartCommand(chatId, args.join(' '), from); break;
      case '/link':  await handleLinkWithToken(chatId, args[0] ?? '', from); break;
      case '/saldo': await handleSaldoCommand(chatId); break;
      case '/bisnis':await handleBisnisCommand(chatId); break;
      case '/tanya':
      case '/ask':   await handleTanyaCommand(chatId, args.join(' ')); break;
      case '/help':    await handleHelpCommand(chatId); break;
      case '/setting':
      case '/settings': await handleSettingCommand(chatId); break;
      default:
        await sendMessage(chatId, `Perintah tidak dikenal. Ketik /help untuk panduan.`);
    }
    return;
  }

  await handleTransactionMessage(chatId, text, transactionIdFor(message));
}

async function handleTransactionMessage(chatId: number, text: string, transactionId: string): Promise<void> {
  const admin = createAdminClient();

  const { data: conn } = await admin
    .from('telegram_connections')
    .select('user_id, default_business_id, default_transaction_status, pending_transaction, pending_expires_at')
    .eq('telegram_chat_id', chatId)
    .single();

  if (!conn) {
    await sendMessage(chatId, 'Akun belum terhubung. Ketik /start untuk instruksi.');
    return;
  }

  // Handle pemilihan bisnis
  const pending = conn.pending_transaction as (PendingTransaction & { _type?: string; businesses?: { id: string; business_name: string }[] }) | null;
  const pendingValid = conn.pending_expires_at && new Date(conn.pending_expires_at) > new Date();
  const lower = text.toLowerCase().trim();

  if (pendingValid && pending?._type === 'bisnis_selection') {
    const idx = parseInt(text.trim()) - 1;
    const businesses = pending.businesses ?? [];
    if (idx >= 0 && idx < businesses.length) {
      await admin
        .from('telegram_connections')
        .update({
          default_business_id: businesses[idx].id,
          pending_transaction: null,
          pending_expires_at: null,
        })
        .eq('telegram_chat_id', chatId);
      await sendMessage(
        chatId,
        `✅ Bisnis aktif diubah ke *${businesses[idx].business_name}*`,
        { parse_mode: 'Markdown' }
      );
      return;
    }
  }

  if (
    pendingValid &&
    pending?._type === 'needs_amount' &&
    isTransactionCancellation(lower)
  ) {
    await admin
      .from('telegram_connections')
      .update({ pending_transaction: null, pending_expires_at: null })
      .eq('telegram_chat_id', chatId);
    await sendMessage(chatId, '❌ Transaksi dibatalkan.');
    return;
  }

  // Handle konfirmasi transaksi pending
  if (pendingValid && pending && !pending._type) {
    // Koreksi kategori OPEX <-> VAR
    const CATEGORY_CORRECTIONS: Record<string, 'OPEX' | 'VAR'> = {
      'opex': 'OPEX', 'operasional': 'OPEX', 'beban operasional': 'OPEX',
      'var': 'VAR', 'hpp': 'VAR', 'cogs': 'VAR', 'variabel': 'VAR', 'variable': 'VAR', 'variable cost': 'VAR', 'harga pokok': 'VAR',
    };
    const correctedCategory = CATEGORY_CORRECTIONS[lower];
    if (correctedCategory && correctedCategory !== pending.category) {
      const updatedPending = { ...pending, category: correctedCategory, confidence: 'high' as const };
      await admin
        .from('telegram_connections')
        .update({
          pending_transaction: updatedPending,
          pending_expires_at: new Date(Date.now() + 5 * 60 * 1000).toISOString(),
        })
        .eq('telegram_chat_id', chatId);
      const today = startOfTodayWib().toLocaleDateString('id-ID', { day: '2-digit', month: '2-digit', year: 'numeric' });
      await sendMessage(
        chatId,
        `✏️ Kategori diubah ke *${correctedCategory}*\n\n${formatTransactionConfirmation(updatedPending, today)}`,
        { parse_mode: 'Markdown' }
      );
      return;
    }

    if (CONFIRMATION_WORDS.includes(lower)) {
      const status: 'draft' | 'posted' =
        conn.default_transaction_status === 'posted' ? 'posted' : 'draft';
      const settled = await saveTransaction(chatId, conn.user_id, conn.default_business_id, pending, status);
      if (settled) await clearPending(chatId, conn.pending_expires_at!);
      return;
    }
    if (isTransactionCancellation(lower)) {
      await admin
        .from('telegram_connections')
        .update({ pending_transaction: null, pending_expires_at: null })
        .eq('telegram_chat_id', chatId);
      await sendMessage(chatId, '❌ Transaksi dibatalkan.');
      return;
    }
    // Jika bukan ya/tidak/koreksi, proses sebagai transaksi baru (fall through)
  }

  // "ya" yang diulang: transaksinya biasanya sudah tersimpan, jadi jangan diminta menulis ulang
  if (!pendingValid && CONFIRMATION_WORDS.includes(lower)) {
    await sendMessage(
      chatId,
      'Tidak ada transaksi yang menunggu konfirmasi. Mungkin sudah tersimpan, atau sudah lewat 5 menit. Cek dengan `lihat transaksi hari ini` sebelum mencatat ulang.',
      { parse_mode: 'Markdown' }
    );
    return;
  }

  if (!conn.default_business_id) {
    await sendMessage(chatId, 'Belum ada bisnis aktif. Ketik /bisnis untuk memilih bisnis.');
    return;
  }

  // Semua langkah di bawah membaca data bisnis lewat admin client (laporan, daftar, akun)
  if (!(await canReadBusiness(admin, conn.user_id, conn.default_business_id))) {
    await sendMessage(chatId, NO_LONGER_MEMBER_MESSAGE);
    return;
  }

  // Deteksi intent laporan PDF: "[jenis report] [periode]"
  const reportType = detectReportType(text);
  if (reportType) {
    const period = parsePeriodFromText(text);
    if (!period) {
      await sendMessage(
        chatId,
        `Periode tidak dikenal. Contoh:\n\`laba rugi bulan ini\`\n\`neraca bulan lalu\`\n\`arus kas tahun ini\`\n\`laba rugi januari 2026\`\n\`neraca Q1 2026\``,
        { parse_mode: 'Markdown' }
      );
      return;
    }
    await handleReportRequest(chatId, conn.default_business_id, reportType, period);
    return;
  }

  // Deteksi intent "lihat transaksi [tanggal]"
  if (isListTransactionIntent(text)) {
    const parsedDate = parseDateFromText(text);
    if (!parsedDate) {
      await sendMessage(
        chatId,
        `Tanggal tidak dikenal. Coba:\n\`lihat transaksi kemarin\`\n\`lihat transaksi hari ini\`\n\`lihat transaksi 10 april\`\n\`lihat transaksi 10/04/2026\``,
        { parse_mode: 'Markdown' }
      );
      return;
    }
    await showTransactionsByDate(chatId, conn.default_business_id, parsedDate.date, parsedDate.label);
    return;
  }

  // Kalau ada konteks "nominal belum disebut" dari pesan sebelumnya, gabungkan
  // jawaban user sekarang dgn deskripsi yang sudah dikenali (mirip flow web).
  let textForParse = text;
  let carriedHint: string | undefined;
  if (pendingValid && pending?._type === 'needs_amount') {
    textForParse = `${pending.name} ${text}`;
    carriedHint = pending.category ?? undefined;
  }

  const retryAfter = await hitRateLimit('ai-parse', conn.user_id);
  if (retryAfter !== null) {
    await sendMessage(chatId, rateLimitMessage(retryAfter));
    return;
  }

  // Ekstrak via AI: Gemini Vertex dulu (lebih cerdas, billing GCP), fallback ke
  // chain gratisan (Gemini AI Studio→Groq) lalu regex. Reuse extractTransactionFromText.
  const extractResult = await extractTransactionFromText(textForParse, { preferVertex: true });
  if (!extractResult) {
    await sendMessage(
      chatId,
      `Tidak bisa membaca transaksi. Pastikan format:\n_deskripsi jumlah_\n\nContoh: \`jual kopi 150000\`\n\nKetik /help untuk panduan.`,
      { parse_mode: 'Markdown' }
    );
    return;
  }

  // AI kenal transaksinya tapi user lupa nominal → simpan konteks & tanya balik.
  if (extractResult.status === 'needs_amount') {
    const needsAmount = {
      _type: 'needs_amount',
      name: extractResult.extracted.name,
      category: extractResult.extracted.category_hint ?? carriedHint ?? null,
    };
    await admin
      .from('telegram_connections')
      .update({
        pending_transaction: needsAmount as unknown as ParsedTransaction,
        pending_expires_at: new Date(Date.now() + 5 * 60 * 1000).toISOString(),
      })
      .eq('telegram_chat_id', chatId);
    await sendMessage(
      chatId,
      `Oke, *${extractResult.extracted.name}*. Berapa nominalnya?`,
      { parse_mode: 'Markdown' }
    );
    return;
  }

  // Adaptasi ke ParsedTransaction. Kategori akhir di-resolve via smartResolveTransaction
  // (lebih akurat dari category_hint mentah), konsisten dgn alur web.
  const { extracted } = extractResult;
  const { data: accountsForCat } = await admin
    .from('accounts')
    .select('*')
    .eq('business_id', conn.default_business_id)
    .eq('is_active', true);
  const resolvedCat = smartResolveTransaction(
    extracted.name,
    (accountsForCat ?? []) as never,
    extracted.category_hint ?? carriedHint ?? undefined
  );
  const parsed: PendingTransaction = {
    name: extracted.name,
    amount: extracted.amount,
    category: resolvedCat.category,
    confidence: resolvedCat.confidence,
    raw: text,
    transaction_id: transactionId,
  };

  const today = startOfTodayWib().toLocaleDateString('id-ID', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  });

  // Simpan pending dan minta konfirmasi
  await admin
    .from('telegram_connections')
    .update({
      pending_transaction: parsed,
      pending_expires_at: new Date(Date.now() + 5 * 60 * 1000).toISOString(),
    })
    .eq('telegram_chat_id', chatId);

  await sendMessage(
    chatId,
    formatTransactionConfirmation(parsed, today),
    { parse_mode: 'Markdown' }
  );
}

/**
 * Status final transaksi dari bot. Transaksi posted wajib punya jurnal lengkap
 * (lihat isPostableDraft), jadi bila akun debit/kredit gagal dideteksi transaksi
 * disimpan sebagai draft walau default bot 'posted' — dilengkapi di aplikasi.
 */
function resolveBotStatus(requested: 'draft' | 'posted', isDoubleEntry: boolean): 'draft' | 'posted' {
  return isDoubleEntry ? requested : 'draft';
}

const DRAFT_DOWNGRADE_NOTE =
  '\n\n⚠️ Akun debit & kredit belum terdeteksi, jadi transaksi disimpan sebagai draft. Lengkapi akunnya di aplikasi lalu posting.';

/** @returns false bila gagal tersimpan dan pending perlu dibiarkan supaya bisa dicoba lagi. */
async function saveTransaction(
  chatId: number,
  userId: string,
  businessId: string | null,
  parsed: PendingTransaction,
  status: 'draft' | 'posted' = 'draft'
): Promise<boolean> {
  const admin = createAdminClient();

  if (!businessId) {
    await sendMessage(chatId, '❌ Tidak ada bisnis aktif. Ketik /bisnis untuk memilih.');
    return true;
  }

  // Verifikasi role (business_manager atau superadmin)
  const { data: role } = await admin
    .from('user_business_roles')
    .select('role')
    .eq('user_id', userId)
    .eq('business_id', businessId)
    .single();

  if (!role || !['business_manager', 'superadmin'].includes(role.role)) {
    await sendMessage(chatId, '❌ Kamu tidak memiliki akses untuk mencatat transaksi di bisnis ini.');
    return true;
  }

  // Cek period lock
  const today = todayWib();
  const { data: biz } = await admin
    .from('businesses')
    .select('business_name, closed_until_date')
    .eq('id', businessId)
    .single();

  if (biz?.closed_until_date && today <= biz.closed_until_date) {
    await sendMessage(
      chatId,
      `❌ Periode hingga ${biz.closed_until_date} sudah dikunci. Transaksi tidak bisa dicatat.`
    );
    return true;
  }

  // Auto-resolve double-entry accounts
  const { data: accounts } = await admin
    .from('accounts')
    .select('*')
    .eq('business_id', businessId)
    .eq('is_active', true)
    .overrideTypes<Account[], { merge: false }>();

  // Kategorinya sudah dikonfirmasi user, termasuk kalau tadi dikoreksi jadi OPEX/VAR
  const resolved = resolveForCategory(parsed.name, accounts ?? [], parsed.category);
  const isDoubleEntry = !!(resolved.debit_account_id && resolved.credit_account_id);
  const finalStatus = resolveBotStatus(status, isDoubleEntry);

  const { error } = await admin.from('transactions').insert({
    id: parsed.transaction_id,
    business_id: businessId,
    date: today,
    category: resolved.category,
    name: 'Via AxionBot',
    amount: parsed.amount,
    description: parsed.name,
    account: '',
    status: finalStatus,
    created_by: userId,
    debit_account_id: resolved.debit_account_id || null,
    credit_account_id: resolved.credit_account_id || null,
    is_double_entry: isDoubleEntry,
  });

  // Galat belum tentu gagal: transaksinya bisa sudah masuk lewat konfirmasi yang sama, atau
  // masuk tapi jawaban database hilang. Dicek ke datanya, bukan ke kode galat 23505, karena
  // kode itu juga muncul saat nomor transaksi bentrok dengan transaksi lain.
  const alreadySaved = !!error && (await isAlreadySaved(parsed.transaction_id));
  if (error && !alreadySaved) {
    console.error('[telegram] insert transaction error:', error);
    await sendMessage(chatId, '❌ Gagal menyimpan transaksi. Ketik *YA* untuk mencoba lagi.', { parse_mode: 'Markdown' });
    return false;
  }

  await sendMessage(
    chatId,
    formatTransactionSaved(parsed.name, parsed.amount, parsed.category, biz?.business_name ?? 'Bisnis', finalStatus) +
      (finalStatus !== status ? DRAFT_DOWNGRADE_NOTE : '') +
      (alreadySaved ? '\n\nℹ️ Kalau balasan ini muncul dua kali, transaksinya tetap tercatat satu.' : ''),
    { parse_mode: 'Markdown' }
  );
  return true;
}

async function handleReportRequest(
  chatId: number,
  businessId: string,
  reportType: ReportType,
  period: { startDate: string; endDate: string; label: string }
): Promise<void> {
  await sendChatAction(chatId, 'upload_document');

  try {
    let pdfBuffer: Buffer;
    let filename: string;
    let caption: string;

    if (reportType === 'income_statement') {
      pdfBuffer = await generateIncomeStatementPDF(businessId, period.startDate, period.endDate, period.label);
      filename = `laba-rugi-${period.startDate}-${period.endDate}.pdf`;
      caption = `📊 *Laporan Laba Rugi*\nPeriode: ${period.label}`;
    } else if (reportType === 'balance_sheet') {
      pdfBuffer = await generateBalanceSheetPDF(businessId, period.endDate, period.label);
      filename = `neraca-${period.endDate}.pdf`;
      caption = `📋 *Neraca*\nPer ${period.label}`;
    } else {
      pdfBuffer = await generateCashFlowPDF(businessId, period.startDate, period.endDate, period.label);
      filename = `arus-kas-${period.startDate}-${period.endDate}.pdf`;
      caption = `💰 *Laporan Arus Kas*\nPeriode: ${period.label}`;
    }

    await sendDocument(chatId, pdfBuffer, filename, caption);
  } catch (err) {
    console.error('[telegram] report generation error:', err);
    await sendMessage(chatId, '❌ Gagal membuat laporan. Coba lagi nanti.');
  }
}

async function showTransactionsByDate(
  chatId: number,
  businessId: string,
  dateStr: string,
  dateLabel: string
): Promise<void> {
  const admin = createAdminClient();

  const { data: biz } = await admin
    .from('businesses')
    .select('business_name')
    .eq('id', businessId)
    .single();

  const { data: txs, error } = await admin
    .from('active_transactions')
    .select('name, description, amount, category, status')
    .eq('business_id', businessId)
    .eq('date', dateStr)
    .order('created_at', { ascending: true })
    // Kolom view selalu nullable di tipe hasil generate; di tabel asalnya NOT NULL.
    .overrideTypes<TransactionListItem[], { merge: false }>();

  if (error) {
    console.error('[telegram] fetch transactions error:', error);
    await sendMessage(chatId, '❌ Gagal mengambil data transaksi.');
    return;
  }

  const items = txs ?? [];

  // Format tanggal jadi DD/MM/YYYY untuk display
  const [y, m, d] = dateStr.split('-');
  const displayDate = `${d}/${m}/${y}`;

  await sendMessage(
    chatId,
    formatTransactionList(items, dateLabel, displayDate, biz?.business_name ?? 'Bisnis'),
    { parse_mode: 'Markdown' }
  );
}

// ============================================================================
// OCR PHOTO HANDLING
// ============================================================================

/**
 * Pending OCR draft yang disimpan di telegram_connections.pending_transaction.
 * Pakai discriminator _type biar gak konflik dengan ParsedTransaction reguler.
 */
type PendingOcrDraft = {
  _type: 'ocr_draft';
  /** Sama dengan id di tombolnya, supaya tombol hanya menyimpan struknya sendiri. */
  transaction_id: string;
  date?: string;
  total?: number;
  vendor?: string;
  provider: OcrProvider;
  raw_text: string;
};

async function handlePhotoMessage(message: TelegramMessage): Promise<void> {
  const chatId = message.chat.id;
  const admin = createAdminClient();

  // Lookup koneksi user
  const { data: conn } = await admin
    .from('telegram_connections')
    .select('user_id, default_business_id, default_transaction_status')
    .eq('telegram_chat_id', chatId)
    .single();

  if (!conn) {
    await sendMessage(chatId, 'Akun belum terhubung. Ketik /start untuk instruksi.');
    return;
  }

  if (!conn.default_business_id) {
    await sendMessage(chatId, 'Belum ada bisnis aktif. Ketik /bisnis untuk memilih bisnis.');
    return;
  }
  if (!(await canReadBusiness(admin, conn.user_id, conn.default_business_id))) {
    await sendMessage(chatId, NO_LONGER_MEMBER_MESSAGE);
    return;
  }

  // Ambil foto resolusi tertinggi
  const photos = message.photo ?? [];
  const largest = photos[photos.length - 1];
  if (!largest) return;

  const retryAfter = await hitRateLimit('ocr', conn.user_id);
  if (retryAfter !== null) {
    await sendMessage(chatId, rateLimitMessage(retryAfter));
    return;
  }

  await sendChatAction(chatId, 'typing');

  // Download foto dari Telegram
  const filePath = await getFile(largest.file_id);
  if (!filePath) {
    await sendMessage(chatId, '❌ Gagal mengambil foto dari Telegram. Coba kirim ulang.');
    return;
  }
  const buffer = await downloadFile(filePath);
  if (!buffer) {
    await sendMessage(chatId, '❌ Gagal mengunduh foto. Coba kirim ulang.');
    return;
  }

  // OCR scan
  let parsed;
  let provider: OcrProvider;
  let rawText: string;
  try {
    const result = await scanReceipt(buffer);
    parsed = result.parsed;
    provider = result.provider;
    rawText = result.raw_text;
  } catch (err) {
    if (err instanceof OcrQuotaExceededError) {
      await sendMessage(chatId, `❌ ${err.message}`);
      return;
    }
    console.error('[telegram] OCR error:', err);
    await sendMessage(chatId, '❌ Gagal memproses foto struk. Coba foto yang lebih jelas.');
    return;
  }

  if (!parsed.total && !parsed.vendor && !parsed.date) {
    await sendMessage(
      chatId,
      '⚠️ Tidak ada data yang berhasil dibaca dari struk. Pastikan foto tajam dan terang.'
    );
    return;
  }

  // Simpan pending draft
  const draft: PendingOcrDraft = {
    _type: 'ocr_draft',
    transaction_id: transactionIdFor(message),
    date: parsed.date,
    total: parsed.total,
    vendor: parsed.vendor,
    provider,
    raw_text: rawText,
  };
  await admin
    .from('telegram_connections')
    .update({
      pending_transaction: draft as unknown as ParsedTransaction,
      pending_expires_at: new Date(Date.now() + 5 * 60 * 1000).toISOString(),
    })
    .eq('telegram_chat_id', chatId);

  await sendMessage(
    chatId,
    formatOcrDraft({ date: draft.date, total: draft.total, vendor: draft.vendor, provider }),
    {
      parse_mode: 'Markdown',
      reply_markup: {
        inline_keyboard: [
          [
            { text: '✅ Simpan', callback_data: `ocr:save:${draft.transaction_id}` },
            { text: '❌ Batal', callback_data: `ocr:cancel:${draft.transaction_id}` },
          ],
        ],
      },
    }
  );
}

// ============================================================================
// CALLBACK QUERY (INLINE KEYBOARD BUTTONS)
// ============================================================================

async function handleCallbackQuery(cb: TelegramCallbackQuery): Promise<void> {
  const data = cb.data ?? '';
  const chatId = cb.message?.chat.id;
  const messageId = cb.message?.message_id;

  if (!chatId || !messageId) {
    await answerCallbackQuery(cb.id);
    return;
  }

  if (data.startsWith('ocr:')) {
    const [action, transactionId] = data.slice(4).split(':');
    await handleOcrCallback(cb.id, chatId, messageId, action, transactionId);
    return;
  }

  // Unknown callback — acknowledge supaya tombol gak loading
  await answerCallbackQuery(cb.id);
}

async function handleOcrCallback(
  cbId: string,
  chatId: number,
  messageId: number,
  action: string,
  transactionId: string
): Promise<void> {
  const admin = createAdminClient();

  const { data: conn } = await admin
    .from('telegram_connections')
    .select('user_id, default_business_id, default_transaction_status, pending_transaction, pending_expires_at')
    .eq('telegram_chat_id', chatId)
    .single();

  if (!conn) {
    await answerCallbackQuery(cbId, 'Akun belum terhubung');
    return;
  }

  const pending = conn.pending_transaction as unknown as PendingOcrDraft | null;
  const expired = !conn.pending_expires_at || new Date(conn.pending_expires_at) <= new Date();

  if (pending?._type !== 'ocr_draft' || pending.transaction_id !== transactionId || expired) {
    if (await isAlreadySaved(transactionId)) {
      await answerCallbackQuery(cbId, 'Sudah tersimpan');
      return;
    }
    await answerCallbackQuery(cbId, 'Draft sudah tidak berlaku');
    await editMessageText(
      chatId,
      messageId,
      '⌛ Draft ini sudah tidak berlaku: lewat 5 menit, atau ada transaksi lain yang dikirim sesudahnya. Kirim ulang foto struknya.'
    );
    return;
  }

  if (action === 'cancel') {
    await admin
      .from('telegram_connections')
      .update({ pending_transaction: null, pending_expires_at: null })
      .eq('telegram_chat_id', chatId);
    await answerCallbackQuery(cbId, 'Dibatalkan');
    await editMessageText(chatId, messageId, '❌ Draft transaksi dibatalkan.');
    return;
  }

  if (action === 'save') {
    if (!pending.total) {
      await answerCallbackQuery(cbId, 'Tidak ada nominal');
      await editMessageText(
        chatId,
        messageId,
        '❌ Tidak ada nominal yang berhasil dibaca. Kirim foto lebih jelas atau input manual.'
      );
      return;
    }
    if (!conn.default_business_id) {
      await answerCallbackQuery(cbId, 'Pilih bisnis dulu');
      return;
    }

    const status: 'draft' | 'posted' =
      conn.default_transaction_status === 'posted' ? 'posted' : 'draft';

    await answerCallbackQuery(cbId, 'Menyimpan...');
    const settled = await saveOcrTransaction(
      chatId,
      messageId,
      conn.user_id,
      conn.default_business_id,
      pending,
      status
    );
    if (settled) await clearPending(chatId, conn.pending_expires_at!);
    return;
  }

  await answerCallbackQuery(cbId);
}

/** @returns false bila gagal tersimpan dan pending perlu dibiarkan supaya bisa dicoba lagi. */
async function saveOcrTransaction(
  chatId: number,
  messageId: number,
  userId: string,
  businessId: string,
  draft: PendingOcrDraft,
  status: 'draft' | 'posted'
): Promise<boolean> {
  const admin = createAdminClient();

  // Verifikasi role
  const { data: role } = await admin
    .from('user_business_roles')
    .select('role')
    .eq('user_id', userId)
    .eq('business_id', businessId)
    .single();

  if (!role || !['business_manager', 'superadmin'].includes(role.role)) {
    await editMessageText(chatId, messageId, '❌ Kamu tidak punya akses mencatat transaksi di bisnis ini.');
    return true;
  }

  // Cek period lock
  const today = todayWib();
  const { data: biz } = await admin
    .from('businesses')
    .select('business_name, closed_until_date')
    .eq('id', businessId)
    .single();

  if (biz?.closed_until_date && today <= biz.closed_until_date) {
    await editMessageText(
      chatId,
      messageId,
      `❌ Periode hingga ${biz.closed_until_date} sudah dikunci.`
    );
    return true;
  }

  // Resolve double-entry pakai vendor + assume OPEX default kalau gak ada hint
  const { data: accounts } = await admin
    .from('accounts')
    .select('*')
    .eq('business_id', businessId)
    .eq('is_active', true)
    .overrideTypes<Account[], { merge: false }>();

  const vendorName = draft.vendor ?? 'Pembelian struk';
  const resolved = smartResolveTransaction(vendorName, accounts ?? [], 'OPEX');
  const isDoubleEntry = !!(resolved.debit_account_id && resolved.credit_account_id);
  const finalStatus = resolveBotStatus(status, isDoubleEntry);

  const { error } = await admin.from('transactions').insert({
    id: draft.transaction_id,
    business_id: businessId,
    date: draft.date ?? today,
    category: resolved.category,
    name: 'Via AxionBot (OCR)',
    amount: draft.total!,
    description: vendorName,
    account: '',
    status: finalStatus,
    created_by: userId,
    debit_account_id: resolved.debit_account_id || null,
    credit_account_id: resolved.credit_account_id || null,
    is_double_entry: isDoubleEntry,
    meta: {
      source: 'telegram_ocr',
      ocr: {
        provider: draft.provider,
        raw_text: draft.raw_text,
      },
    },
  });

  // Galat belum tentu gagal, lihat saveTransaction()
  if (error && !(await isAlreadySaved(draft.transaction_id))) {
    console.error('[telegram] insert OCR transaction error:', error);
    // Pesan terpisah, supaya draft dan tombolnya tetap ada
    await sendMessage(chatId, '❌ Gagal menyimpan transaksi. Tekan *Simpan* sekali lagi untuk mencoba ulang.', { parse_mode: 'Markdown' });
    return false;
  }

  await editMessageText(
    chatId,
    messageId,
    formatOcrSaved(draft.total!, draft.vendor, finalStatus) +
      (finalStatus !== status ? DRAFT_DOWNGRADE_NOTE : ''),
    { parse_mode: 'Markdown' }
  );
  return true;
}
