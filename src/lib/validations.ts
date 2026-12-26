import { z } from 'zod';
import type { Json } from '@/types/database.types';
import { SUPPORTED_CURRENCIES } from '@/lib/currency';
import { MAX_IMPORT_ROWS, MAX_TRANSACTION_AMOUNT } from '@/lib/limits';
import {
  INCOMPLETE_DRAFT_MESSAGE,
  satisfiesPostedJournal,
  type PostableDraftFields,
} from '@/lib/api/server/postableDraft';

// ============================================
// Shared validation constants
// ============================================

const VALID_CATEGORIES = ['EARN', 'OPEX', 'VAR', 'CAPEX', 'TAX', 'FIN'] as const;
const VALID_STATUSES = ['draft', 'posted'] as const;
const VALID_SALES_CHANNELS = [
  'tiktok', 'tokopedia', 'shopee', 'lazada', 'blibli',
  'airbnb', 'booking_com', 'traveloka',
  'instagram', 'whatsapp', 'sinarmas', 'binance', 'website',
  'offline', 'other',
] as const;
// Leads Hub — mirror CHECK constraints di migration 101_leads_hub.sql
const VALID_LEAD_CHANNELS = [
  'whatsapp', 'airbnb', 'booking_com', 'instagram',
  'shopee', 'tokopedia', 'tiktok_shop',
] as const;
const VALID_LEAD_STATUSES = ['new', 'contacted', 'qualified', 'converted', 'lost'] as const;
const VALID_AI_MODES = ['auto', 'draft'] as const;
const MAX_FX_RATE = 1_000_000;

/**
 * Objek JSON bebas (meta, config). Body request berasal dari `request.json()`,
 * jadi isinya memang `Json` — tipe ini membuatnya bisa langsung ditulis ke
 * kolom jsonb tanpa cast di setiap route.
 */
type JsonObject = { [key: string]: Json | undefined };
const jsonObjectSchema = z.record(z.string(), z.unknown()) as unknown as z.ZodType<JsonObject>;

/**
 * `fx_rate` & `fx_gain_loss_amount` NOT NULL di DB (default 1 / 0). Klien
 * yang mengirim `null` dianggap "tidak diisi": insert memakai default DB,
 * update membiarkan nilai lama — bukan ditolak DB dengan error 23502.
 */
const nullToUndefined = <T>(value: T | null | undefined): T | undefined => value ?? undefined;
const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

const currencyFields = {
  currency_code: z.enum(SUPPORTED_CURRENCIES).optional().default('IDR'),
  original_amount: z
    .number()
    .positive('Original amount must be greater than 0')
    .max(MAX_TRANSACTION_AMOUNT, `Original amount cannot exceed ${MAX_TRANSACTION_AMOUNT.toLocaleString()}`)
    .optional()
    .nullable(),
  fx_rate: z
    .number()
    .positive('FX rate must be greater than 0')
    .max(MAX_FX_RATE, `FX rate cannot exceed ${MAX_FX_RATE.toLocaleString()}`)
    .nullish()
    .transform(nullToUndefined),
  fx_rate_date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'FX rate date must be YYYY-MM-DD format').optional().nullable(),
  fx_gain_loss_amount: z.number().max(MAX_TRANSACTION_AMOUNT).min(-MAX_TRANSACTION_AMOUNT).nullish().transform(nullToUndefined),
};

const optionalCurrencyFields = {
  currency_code: z.enum(SUPPORTED_CURRENCIES).optional(),
  original_amount: z
    .number()
    .positive('Original amount must be greater than 0')
    .max(MAX_TRANSACTION_AMOUNT, `Original amount cannot exceed ${MAX_TRANSACTION_AMOUNT.toLocaleString()}`)
    .optional()
    .nullable(),
  fx_rate: z
    .number()
    .positive('FX rate must be greater than 0')
    .max(MAX_FX_RATE, `FX rate cannot exceed ${MAX_FX_RATE.toLocaleString()}`)
    .nullish()
    .transform(nullToUndefined),
  fx_rate_date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'FX rate date must be YYYY-MM-DD format').optional().nullable(),
  fx_gain_loss_amount: z.number().max(MAX_TRANSACTION_AMOUNT).min(-MAX_TRANSACTION_AMOUNT).nullish().transform(nullToUndefined),
};

// ============================================
// Transaction Schemas
// ============================================

// Aturan jurnal transaksi single-line (create & bulk), cermin constraint DB:
//   - double-entry ⇒ akun debit & kredit ada dan berbeda (transactions_account_rules)
//   - posted ⇒ jurnal lengkap; draft boleh belum lengkap (fitur "Simpan Draft")
const hasDistinctAccountPair = (
  d: Pick<PostableDraftFields, 'is_double_entry' | 'debit_account_id' | 'credit_account_id'>
) =>
  !d.is_double_entry ||
  (!!d.debit_account_id && !!d.credit_account_id && d.debit_account_id !== d.credit_account_id);

const DISTINCT_ACCOUNT_PAIR = {
  message: 'Double-entry transactions require different debit and credit accounts',
};
const POSTED_NEEDS_JOURNAL = { message: INCOMPLETE_DRAFT_MESSAGE, path: ['status'] };

export const createTransactionSchema = z.object({
  business_id: z.string().regex(UUID_REGEX, 'Invalid business ID format'),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Date must be YYYY-MM-DD format'),
  category: z.enum(VALID_CATEGORIES, {
    error: `Category must be one of: ${VALID_CATEGORIES.join(', ')}`,
  }),
  name: z.string().min(1, 'Name is required').max(500, 'Name too long'),
  description: z.string().max(2000, 'Description too long').default(''),
  amount: z
    .number()
    .positive('Amount must be greater than 0')
    .max(MAX_TRANSACTION_AMOUNT, `Amount cannot exceed ${MAX_TRANSACTION_AMOUNT.toLocaleString()}`),
  ...currencyFields,
  account: z.string().max(500).default(''),

  // Optional double-entry fields
  debit_account_id: z.string().regex(UUID_REGEX, 'Invalid debit account ID').optional().nullable(),
  credit_account_id: z.string().regex(UUID_REGEX, 'Invalid credit account ID').optional().nullable(),
  is_double_entry: z.boolean().optional().default(false),
  contact_id: z.string().regex(UUID_REGEX, 'Invalid contact ID').optional().nullable(),
  notes: z.string().max(2000).optional().nullable(),
  status: z.enum(VALID_STATUSES).optional().default('draft'),
  meta: jsonObjectSchema.optional().nullable(),
  sales_channel: z.enum(VALID_SALES_CHANNELS).optional().nullable(),
})
  .refine(hasDistinctAccountPair, DISTINCT_ACCOUNT_PAIR)
  .refine(satisfiesPostedJournal, POSTED_NEEDS_JOURNAL);

export const updateTransactionSchema = z.object({
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Date must be YYYY-MM-DD format').optional(),
  category: z.enum(VALID_CATEGORIES).optional(),
  name: z.string().min(1).max(500).optional(),
  description: z.string().max(2000).optional(),
  amount: z
    .number()
    .positive('Amount must be greater than 0')
    .max(MAX_TRANSACTION_AMOUNT, `Amount cannot exceed ${MAX_TRANSACTION_AMOUNT.toLocaleString()}`)
    .optional(),
  ...optionalCurrencyFields,
  account: z.string().max(500).optional(),

  debit_account_id: z.string().regex(UUID_REGEX).optional().nullable(),
  credit_account_id: z.string().regex(UUID_REGEX).optional().nullable(),
  is_double_entry: z.boolean().optional(),
  contact_id: z.string().regex(UUID_REGEX).optional().nullable(),
  notes: z.string().max(2000).optional().nullable(),
  status: z.enum(VALID_STATUSES).optional(),
  meta: jsonObjectSchema.optional().nullable(),
  sales_channel: z.enum(VALID_SALES_CHANNELS).optional().nullable(),
});

export const transactionIdSchema = z.string().regex(UUID_REGEX, 'Invalid transaction ID format');
export const businessIdSchema = z.string().regex(UUID_REGEX, 'Invalid business ID format');

/**
 * Label jabatan anggota (Staff/Admin/Akuntan, dll) — Migration 159.
 * String kosong / spasi saja = hapus label (null → tampil sebagai "Pemilik").
 */
export const memberTitleSchema = z
  .string()
  .max(40, 'Label maksimal 40 karakter')
  .nullable()
  .optional()
  .transform((v) => {
    const trimmed = v?.trim();
    return trimmed ? trimmed : null;
  });

// ============================================
// Multi-line Journal Entry Schemas
// ============================================

export const journalLineSchema = z.object({
  account_id: z.string().regex(UUID_REGEX, 'Invalid account ID format'),
  debit_amount: z.number().min(0, 'Debit amount must be >= 0'),
  credit_amount: z.number().min(0, 'Credit amount must be >= 0'),
  currency_code: z.enum(SUPPORTED_CURRENCIES).optional().default('IDR'),
  original_debit_amount: z.number().min(0).optional().nullable(),
  original_credit_amount: z.number().min(0).optional().nullable(),
  fx_rate: z.number().positive().max(MAX_FX_RATE).optional().nullable(),
  description: z.string().max(500).optional().nullable(),
  sort_order: z.number().int().min(0).default(0),
}).refine(
  (line) => {
    const hasDebit = line.debit_amount > 0;
    const hasCredit = line.credit_amount > 0;
    // Exactly one side must be non-zero
    return (hasDebit && !hasCredit) || (!hasDebit && hasCredit);
  },
  { message: 'Each line must have either a debit or credit amount, not both' }
);

export const createMultiLineTransactionSchema = z.object({
  business_id: z.string().regex(UUID_REGEX, 'Invalid business ID format'),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Date must be YYYY-MM-DD format'),
  category: z.enum(VALID_CATEGORIES, {
    error: `Category must be one of: ${VALID_CATEGORIES.join(', ')}`,
  }),
  name: z.string().min(1, 'Name is required').max(500, 'Name too long'),
  description: z.string().max(2000, 'Description too long').default(''),
  notes: z.string().max(2000).optional().nullable(),
  status: z.enum(VALID_STATUSES).optional().default('draft'),
  meta: jsonObjectSchema.optional().nullable(),
  sales_channel: z.enum(VALID_SALES_CHANNELS).optional().nullable(),
  ...currencyFields,
  journal_lines: z.array(journalLineSchema).min(2, 'Multi-line transaction requires at least 2 lines'),
}).refine(
  (data) => {
    const totalDebit = data.journal_lines.reduce((s, l) => s + l.debit_amount, 0);
    const totalCredit = data.journal_lines.reduce((s, l) => s + l.credit_amount, 0);
    return Math.abs(totalDebit - totalCredit) < 0.01;
  },
  { message: 'Total debit must equal total credit (balanced journal entry)' }
).refine(
  (data) => {
    const totalDebit = data.journal_lines.reduce((s, l) => s + l.debit_amount, 0);
    return totalDebit > 0;
  },
  { message: 'Transaction amount must be greater than 0' }
).refine(
  (data) => {
    const accountIds = data.journal_lines.map((l) => l.account_id);
    return accountIds.length === new Set(accountIds).size || true; // Allow same account on both sides
  },
  { message: 'Journal lines validation failed' }
);

// Bulk post (draft → posted)
export const bulkPostTransactionsSchema = z.object({
  ids: z.array(z.string().regex(UUID_REGEX)).min(1).max(500),
});

// Bulk soft-delete with SSE progress
export const bulkDeleteTransactionsSchema = z.object({
  ids: z.array(z.string().regex(UUID_REGEX)).min(1).max(500),
});

// Bulk create (import excel/csv)
export const bulkCreateTransactionsSchema = z.object({
  business_id: z.string().regex(UUID_REGEX, 'Invalid business ID format'),
  transactions: z
    .array(
      z.object({
        id: z.string().regex(UUID_REGEX).optional(),
        date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
        category: z.enum(VALID_CATEGORIES),
        name: z.string().min(1).max(500),
        description: z.string().max(2000).default(''),
        amount: z.number().positive().max(MAX_TRANSACTION_AMOUNT),
        ...currencyFields,
        account: z.string().max(500).default(''),
        debit_account_id: z.string().regex(UUID_REGEX).optional().nullable(),
        credit_account_id: z.string().regex(UUID_REGEX).optional().nullable(),
        is_double_entry: z.boolean().optional().default(false),
        notes: z.string().max(2000).optional().nullable(),
        status: z.enum(VALID_STATUSES).optional().default('draft'),
        import_batch_id: z.string().regex(UUID_REGEX).optional().nullable(),
        meta: jsonObjectSchema.optional().nullable(),
      })
        .refine(hasDistinctAccountPair, DISTINCT_ACCOUNT_PAIR)
        .refine(satisfiesPostedJournal, POSTED_NEEDS_JOURNAL)
    )
    .min(1)
    .max(MAX_IMPORT_ROWS),
});

// Update multi-line transaction
export const updateMultiLineTransactionSchema = z.object({
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
  category: z.enum(VALID_CATEGORIES).optional(),
  name: z.string().min(1).max(500).optional(),
  description: z.string().max(2000).optional(),
  notes: z.string().max(2000).optional().nullable(),
  status: z.enum(VALID_STATUSES).optional(),
  meta: jsonObjectSchema.optional().nullable(),
  sales_channel: z.enum(VALID_SALES_CHANNELS).optional().nullable(),
  ...optionalCurrencyFields,
  journal_lines: z.array(journalLineSchema).min(2).optional(),
}).refine(
  (data) => {
    if (!data.journal_lines) return true;
    const totalDebit = data.journal_lines.reduce((s, l) => s + l.debit_amount, 0);
    const totalCredit = data.journal_lines.reduce((s, l) => s + l.credit_amount, 0);
    return Math.abs(totalDebit - totalCredit) < 0.01;
  },
  { message: 'Total debit must equal total credit (balanced journal entry)' }
);

// Settle transaction (full or partial)
export const settleTransactionSchema = z.object({
  settlement_data: z.object({
    date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
    category: z.enum(VALID_CATEGORIES),
    name: z.string().min(1).max(500),
    description: z.string().max(2000),
    ...optionalCurrencyFields,
    debit_account_id: z.string().regex(UUID_REGEX).optional().nullable(),
    credit_account_id: z.string().regex(UUID_REGEX).optional().nullable(),
    is_double_entry: z.boolean().optional(),
    account: z.string().max(500).optional(),
    notes: z.string().max(2000).optional().nullable(),
    status: z.enum(VALID_STATUSES).optional(),
    meta: jsonObjectSchema.optional().nullable(),
  }),
  partial_amount: z.number().positive().max(MAX_TRANSACTION_AMOUNT).optional().nullable(),
  outstanding_amount: z.number().min(0).max(MAX_TRANSACTION_AMOUNT).optional().nullable(),
});

// ============================================
// Account Schemas
// ============================================

const ACCOUNT_TYPES = ['ASSET', 'LIABILITY', 'EQUITY', 'REVENUE', 'EXPENSE'] as const;
const NORMAL_BALANCES = ['DEBIT', 'CREDIT'] as const;
const INCOME_STATEMENT_SECTIONS = ['cost_of_revenue', 'operating_expense'] as const;

export const createAccountSchema = z.object({
  business_id: z.string().regex(UUID_REGEX, 'Invalid business ID format'),
  account_code: z.string().min(1).max(20),
  account_name: z.string().min(1).max(200),
  account_type: z.enum(ACCOUNT_TYPES),
  parent_account_id: z.string().regex(UUID_REGEX).optional().nullable(),
  normal_balance: z.enum(NORMAL_BALANCES),
  is_active: z.boolean().optional().default(true),
  is_system: z.boolean().optional().default(false),
  is_stock: z.boolean().optional(),
  is_retained_earnings: z.boolean().optional(),
  is_dividend: z.boolean().optional(),
  is_dividend_payable: z.boolean().optional(),
  is_cash_equivalent: z.boolean().optional(),
  is_trade_receivable: z.boolean().optional(),
  is_operating_payable: z.boolean().optional(),
  profit_share_pct: z.number().min(0).max(100).optional().nullable(),
  owner_stock_account_id: z.string().regex(UUID_REGEX).optional().nullable(),
  contact_id: z.string().regex(UUID_REGEX).optional().nullable(),
  currency_code: z.enum(SUPPORTED_CURRENCIES).optional().default('IDR'),
  sort_order: z.number().int().optional().default(0),
  description: z.string().max(1000).optional().nullable(),
  default_category: z.string().max(20).optional().nullable(),
  income_statement_section: z.enum(INCOME_STATEMENT_SECTIONS).optional().nullable(),
});

export const updateAccountSchema = z.object({
  account_code: z.string().min(1).max(20).optional(),
  account_name: z.string().min(1).max(200).optional(),
  account_type: z.enum(ACCOUNT_TYPES).optional(),
  parent_account_id: z.string().regex(UUID_REGEX).optional().nullable(),
  normal_balance: z.enum(NORMAL_BALANCES).optional(),
  is_active: z.boolean().optional(),
  is_stock: z.boolean().optional(),
  is_retained_earnings: z.boolean().optional(),
  is_dividend: z.boolean().optional(),
  is_dividend_payable: z.boolean().optional(),
  is_cash_equivalent: z.boolean().optional(),
  is_trade_receivable: z.boolean().optional(),
  is_operating_payable: z.boolean().optional(),
  profit_share_pct: z.number().min(0).max(100).optional().nullable(),
  owner_stock_account_id: z.string().regex(UUID_REGEX).optional().nullable(),
  contact_id: z.string().regex(UUID_REGEX).optional().nullable(),
  currency_code: z.enum(SUPPORTED_CURRENCIES).optional(),
  sort_order: z.number().int().optional(),
  description: z.string().max(1000).optional().nullable(),
  default_category: z.string().max(20).optional().nullable(),
  income_statement_section: z.enum(INCOME_STATEMENT_SECTIONS).optional().nullable(),
});

export const accountIdSchema = z.string().regex(UUID_REGEX, 'Invalid account ID format');

export const bulkUpdateIncomeStatementSectionSchema = z.object({
  business_id: z.string().regex(UUID_REGEX, 'Invalid business ID format'),
  updates: z.array(
    z.object({
      id: z.string().regex(UUID_REGEX, 'Invalid account ID format'),
      section: z.enum(INCOME_STATEMENT_SECTIONS).nullable(),
    })
  ).min(1),
});

// ============================================
// Business Schemas
// ============================================

export const createBusinessSchema = z.object({
  business_name: z.string().min(1, 'Nama bisnis wajib diisi').max(200),
  business_sector: z.string().min(1).max(100),
  business_type: z.string().max(100).optional(),
  capital_investment: z.number().min(0).max(MAX_TRANSACTION_AMOUNT).optional().default(0),
  base_currency_code: z.enum(SUPPORTED_CURRENCIES).optional().default('IDR'),
  property_address: z.string().max(500).optional(),
  logo_url: z.string().url().optional().or(z.literal('')),
  logo_fit: z.enum(['cover', 'contain']).optional(),
  city: z.string().max(100).optional(),
  whatsapp_number: z.string().max(30).optional(),
  widget_action_label: z.string().max(100).optional(),
  is_public: z.boolean().optional(),
});

export const updateBusinessSchema = z.object({
  business_name: z.string().min(1).max(200).optional(),
  business_sector: z.string().min(1).max(100).optional(),
  business_type: z.string().max(100).optional(),
  capital_investment: z.number().min(0).max(MAX_TRANSACTION_AMOUNT).optional(),
  base_currency_code: z.enum(SUPPORTED_CURRENCIES).optional(),
  property_address: z.string().max(500).optional().nullable(),
  logo_url: z.string().optional().nullable(),
  logo_fit: z.enum(['cover', 'contain']).optional().nullable(),
  qris_image_url: z.string().optional().nullable(),
  city: z.string().max(100).optional().nullable(),
  whatsapp_number: z.string().max(30).optional().nullable(),
  widget_action_label: z.string().max(100).optional().nullable(),
  is_public: z.boolean().optional(),
  show_in_logo_slide: z.boolean().optional(),
  is_archived: z.boolean().optional(),
  operations_start_date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).nullable().optional(),
  legal_name: z.string().max(200).nullable().optional(),
  legal_entity_type: z.string().max(50).nullable().optional(),
  registered_address: z.string().max(500).nullable().optional(),
});

// ============================================
// Invite Code Schemas
// ============================================

// HIGH-01 fix: role 'superadmin' & legacy 'both' tidak boleh di-issue lewat
// invite code. Superadmin di-grant manual lewat member management agar
// jalur promosi auditable dan tidak bisa di-share via link.
export const createInviteCodeSchema = z.object({
  business_id: z.string().regex(UUID_REGEX, 'Invalid business ID format'),
  role: z.enum(['business_manager', 'investor']),
  expires_at: z.string().datetime().optional().nullable(),
  max_uses: z.number().int().positive().optional().nullable(),
});

// ============================================
// Leads Hub Schemas
// ============================================

export const createChannelIntegrationSchema = z.object({
  business_id: z.string().regex(UUID_REGEX, 'Invalid business ID format'),
  channel: z.enum(VALID_LEAD_CHANNELS, {
    error: `Channel must be one of: ${VALID_LEAD_CHANNELS.join(', ')}`,
  }),
  is_active: z.boolean().optional().default(true),
  external_account_id: z.string().max(200).optional().nullable(),
  config: jsonObjectSchema.optional().nullable(),
  ai_enabled: z.boolean().optional().default(false),
  ai_mode: z.enum(VALID_AI_MODES).optional().default('draft'),
  ai_persona: z.string().max(2000).optional().nullable(),
});

export const updateChannelIntegrationSchema = z.object({
  is_active: z.boolean().optional(),
  external_account_id: z.string().max(200).optional().nullable(),
  config: jsonObjectSchema.optional().nullable(),
  ai_enabled: z.boolean().optional(),
  ai_mode: z.enum(VALID_AI_MODES).optional(),
  ai_persona: z.string().max(2000).optional().nullable(),
  /** Tier Concierge AI — disimpan (di-merge) ke kolom config JSONB oleh route. */
  ai_tier: z.enum(['free', 'pro']).optional(),
});

// Kredensial WhatsApp per-bisnis (form manual di tab Integrasi)
export const connectWhatsAppSchema = z.object({
  business_id: z.string().regex(UUID_REGEX, 'Invalid business ID format'),
  phone_number_id: z
    .string()
    .min(1, 'Phone Number ID wajib diisi')
    .max(50)
    .regex(/^\d+$/, 'Phone Number ID harus berupa angka'),
  access_token: z.string().min(10, 'Access token tidak valid').max(1000),
});

export const createLeadSchema = z.object({
  business_id: z.string().regex(UUID_REGEX, 'Invalid business ID format'),
  channel: z.enum(VALID_LEAD_CHANNELS),
  external_id: z.string().min(1, 'External ID is required').max(500),
  name: z.string().max(200).optional().nullable(),
  phone: z.string().max(30).optional().nullable(),
  email: z.string().email().max(200).optional().nullable(),
  status: z.enum(VALID_LEAD_STATUSES).optional().default('new'),
  assigned_to: z.string().regex(UUID_REGEX).optional().nullable(),
  meta: jsonObjectSchema.optional().nullable(),
});

export const updateLeadSchema = z.object({
  name: z.string().max(200).optional().nullable(),
  phone: z.string().max(30).optional().nullable(),
  email: z.string().email().max(200).optional().nullable(),
  status: z.enum(VALID_LEAD_STATUSES).optional(),
  assigned_to: z.string().regex(UUID_REGEX).optional().nullable(),
  meta: jsonObjectSchema.optional().nullable(),
});

export const createLeadMessageSchema = z.object({
  lead_id: z.string().regex(UUID_REGEX, 'Invalid lead ID format'),
  business_id: z.string().regex(UUID_REGEX, 'Invalid business ID format'),
  direction: z.enum(['inbound', 'outbound']),
  sender: z.enum(['customer', 'ai', 'human']),
  content: z.string().min(1, 'Content is required').max(10000),
  external_message_id: z.string().max(500).optional().nullable(),
  meta: jsonObjectSchema.optional().nullable(),
});

// Payload ternormalisasi dari Zapier/Make → POST /api/webhooks/inbound (Fase 3)
export const inboundWebhookSchema = z.object({
  business_id: z.string().regex(UUID_REGEX, 'Invalid business ID format'),
  channel: z.enum(VALID_LEAD_CHANNELS),
  external_id: z.string().min(1, 'External ID is required').max(500),
  name: z.string().max(200).optional().nullable(),
  message: z.string().min(1, 'Message is required').max(10000),
  contact: z.object({
    phone: z.string().max(30).optional().nullable(),
    email: z.string().email().max(200).optional().nullable(),
  }).optional().nullable(),
});

// Balasan manual WhatsApp dari inbox — POST /api/leads/reply
export const sendLeadReplySchema = z.object({
  lead_id: z.string().regex(UUID_REGEX, 'Invalid lead ID format'),
  message: z.string().min(1, 'Message is required').max(4096),
});

// ============================================
// Google Sheets (playground)
// ============================================

/**
 * Export laporan ke spreadsheet baru.
 *
 * `rows` dibatasi 5000 baris dan tiap sel 2000 karakter supaya payload tidak
 * bisa dipakai membanjiri Sheets API.
 */
export const googleSheetsExportSchema = z.object({
  title: z.string().min(1).max(200),
  sheet_title: z.string().min(1).max(100),
  rows: z
    .array(z.array(z.union([z.string().max(2000), z.number()])))
    .min(1)
    .max(5000),
  business_id: z.string().uuid().optional(),
});

// ============================================
// Type exports
// ============================================

export type JournalLineInput = z.infer<typeof journalLineSchema>;
