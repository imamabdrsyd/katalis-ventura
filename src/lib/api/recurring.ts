import { createClient } from '@/lib/supabase';
import type {
  RecurringTransaction,
  RecurringFrequency,
  RecurringStatus,
  TransactionCategory,
} from '@/types';
import type { Json } from '@/types/database.types';
import { createTransaction } from './transactions';

// ============================================
// Types
// ============================================

export type RecurringTransactionInsert = {
  business_id: string;
  name: string;
  description: string;
  amount: number;
  category: TransactionCategory;
  account: string;
  debit_account_id?: string;
  credit_account_id?: string;
  is_double_entry?: boolean;
  notes?: string;
  meta?: Json | null;
  frequency: RecurringFrequency;
  interval_value: number;
  next_due_date: string;
  end_date?: string | null;
  created_by: string;
};

export type RecurringTransactionUpdate = {
  name?: string;
  description?: string;
  amount?: number;
  category?: TransactionCategory;
  debit_account_id?: string;
  credit_account_id?: string;
  notes?: string;
  frequency?: RecurringFrequency;
  interval_value?: number;
  next_due_date?: string;
  end_date?: string | null;
  status?: RecurringStatus;
};

// ============================================
// Date helpers
// ============================================

/**
 * Compute the next due date after `current` based on frequency and interval.
 */
export function computeNextDueDate(
  current: string,
  frequency: RecurringFrequency,
  intervalValue: number
): string {
  const date = new Date(current);

  switch (frequency) {
    case 'weekly':
      date.setDate(date.getDate() + 7 * intervalValue);
      break;
    case 'monthly':
      date.setMonth(date.getMonth() + intervalValue);
      break;
    case 'yearly':
      date.setFullYear(date.getFullYear() + intervalValue);
      break;
  }

  return date.toISOString().split('T')[0];
}

// ============================================
// CRUD Operations
// ============================================

const RECURRING_SELECT = `
  *,
  debit_account:accounts!recurring_transactions_debit_account_id_fkey(*),
  credit_account:accounts!recurring_transactions_credit_account_id_fkey(*)
`;

/**
 * Get all recurring transactions for a business.
 */
export async function getRecurringTransactions(
  businessId: string
): Promise<RecurringTransaction[]> {
  const supabase = createClient();
  const { data, error } = await supabase
    .from('recurring_transactions')
    .select(RECURRING_SELECT)
    .eq('business_id', businessId)
    .order('next_due_date', { ascending: true })
    .overrideTypes<RecurringTransaction[], { merge: false }>();

  if (error) throw new Error(error.message);
  return data;
}

/**
 * Create a new recurring transaction template.
 */
export async function createRecurringTransaction(
  data: RecurringTransactionInsert
): Promise<RecurringTransaction> {
  const supabase = createClient();
  const { data: result, error } = await supabase
    .from('recurring_transactions')
    .insert(data)
    .select()
    .single()
    .overrideTypes<RecurringTransaction, { merge: false }>();

  if (error) throw new Error(error.message);
  return result;
}

/**
 * Update a recurring transaction template.
 */
/**
 * Returns true if the row was found and updated, false if not found.
 */
export async function updateRecurringTransaction(
  id: string,
  updates: RecurringTransactionUpdate
): Promise<boolean> {
  const supabase = createClient();
  const { data, error } = await supabase
    .from('recurring_transactions')
    .update(updates)
    .eq('id', id)
    .select('id');

  if (error) throw new Error(error.message);
  return Array.isArray(data) && data.length > 0;
}

/**
 * Delete a recurring transaction template (hard delete).
 */
export async function deleteRecurringTransaction(id: string): Promise<void> {
  const supabase = createClient();
  const { error } = await supabase
    .from('recurring_transactions')
    .delete()
    .eq('id', id);

  if (error) throw new Error(error.message);
}

// ============================================
// Auto-generation logic
// ============================================

/**
 * Putaran generator yang sedang berjalan, per bisnis. Dashboard dan halaman
 * Transaksi sama-sama memanggil generator saat dibuka; tanpa ini keduanya bisa
 * berjalan bersamaan di satu tab (lihat Issue #54 di docs/ACCOUNTING_LOGIC.md).
 */
const inFlightRuns = new Map<string, Promise<number>>();

/**
 * Apakah transaksi aktif dari template ini untuk tanggal jatuh tempo itu sudah ada.
 * Dipakai setelah insert gagal: bila sudah ada, kegagalan itu berasal dari index unik
 * `uq_transactions_recurring_template_date` (putaran lain sudah membuatnya), bukan error sungguhan.
 */
async function generatedTransactionExists(templateId: string, dueDate: string): Promise<boolean> {
  const supabase = createClient();
  const { data, error } = await supabase
    .from('transactions')
    .select('id')
    .contains('meta', { recurring_template_id: templateId })
    .eq('date', dueDate)
    .is('deleted_at', null)
    .limit(1);

  if (error) throw new Error(error.message);
  return Array.isArray(data) && data.length > 0;
}

/**
 * Generate draft transactions for all active recurring templates that are due.
 *
 * Design decisions:
 * - Only generates ONE draft per template (the most recent due date), not backfill.
 *   This avoids flooding users who haven't logged in for a while.
 * - Satu template hanya boleh punya satu transaksi aktif per tanggal jatuh tempo.
 *   Penjaga utamanya index unik `uq_transactions_recurring_template_date` (migr 158):
 *   bila dua putaran tetap berjalan bersamaan (dua tab, dua perangkat), insert
 *   kedua ditolak database. Pemajuan `next_due_date` memakai optimistic concurrency.
 * - Bila transaksinya ternyata sudah ada (insert ditolak, atau putaran sebelumnya
 *   terhenti sebelum memajukan template), template tetap dimajukan supaya tidak
 *   macet di tanggal yang sama.
 * - Advances `next_due_date` after generation; if past `end_date`, sets status to 'stopped'.
 * - Pemanggilan bersamaan untuk bisnis yang sama di satu tab memakai putaran yang sama.
 *
 * @returns Number of drafts created.
 */
export function generateDueRecurringTransactions(
  businessId: string,
  userId: string
): Promise<number> {
  const running = inFlightRuns.get(businessId);
  if (running) return running;

  const run = runGeneration(businessId, userId).finally(() => {
    inFlightRuns.delete(businessId);
  });
  inFlightRuns.set(businessId, run);
  return run;
}

async function runGeneration(businessId: string, userId: string): Promise<number> {
  const supabase = createClient();
  const today = new Date().toISOString().split('T')[0];

  // Fetch all active templates that are due
  const { data: dueTemplates, error } = await supabase
    .from('recurring_transactions')
    .select('*')
    .eq('business_id', businessId)
    .eq('status', 'active')
    .lte('next_due_date', today)
    .overrideTypes<RecurringTransaction[], { merge: false }>();

  if (error) throw new Error(error.message);
  if (!dueTemplates || dueTemplates.length === 0) return 0;

  let generated = 0;

  for (const template of dueTemplates) {
    // Guard: skip if already generated for this due date
    if (template.last_generated_date && template.last_generated_date >= template.next_due_date) {
      continue;
    }

    try {
      let created = false;
      try {
        // Create draft transaction from template
        await createTransaction({
          business_id: template.business_id,
          date: template.next_due_date,
          category: template.category,
          name: template.name,
          description: template.description,
          amount: template.amount,
          account: template.account || '',
          debit_account_id: template.debit_account_id,
          credit_account_id: template.credit_account_id,
          is_double_entry: template.is_double_entry ?? false,
          notes: template.notes,
          meta: {
            ...(template.meta as Record<string, unknown> || {}),
            recurring_template_id: template.id,
          },
          created_by: userId,
          status: 'draft',
        });
        created = true;
      } catch (createErr) {
        // Insert ditolak karena transaksinya sudah ada → lanjut memajukan template.
        // Error lain → biarkan template di tanggal ini supaya dicoba lagi nanti.
        if (!(await generatedTransactionExists(template.id, template.next_due_date))) {
          throw createErr;
        }
      }

      // Compute next due date
      const nextDue = computeNextDueDate(
        template.next_due_date,
        template.frequency,
        template.interval_value
      );

      // Check if next due date exceeds end_date
      const shouldStop = template.end_date && nextDue > template.end_date;

      // Update template: advance next_due_date, update counters.
      // Optimistic concurrency: hanya berlaku bila belum dimajukan putaran lain.
      const { error: updateError } = await supabase
        .from('recurring_transactions')
        .update({
          next_due_date: nextDue,
          last_generated_date: template.next_due_date,
          total_generated: (template.total_generated || 0) + 1,
          ...(shouldStop ? { status: 'stopped' } : {}),
        })
        .eq('id', template.id)
        .eq('next_due_date', template.next_due_date);

      if (updateError) throw new Error(updateError.message);

      if (created) generated++;
    } catch (err) {
      console.error(`[Recurring] Failed to generate for template ${template.id}:`, err);
    }
  }

  return generated;
}
