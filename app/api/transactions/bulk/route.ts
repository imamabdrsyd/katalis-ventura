import { NextRequest, NextResponse } from 'next/server';
import { canManageBusiness, createServerClient, getAuthenticatedUser } from '@/lib/supabase-server';
import { assertPeriodOpen } from '@/lib/api/server/periodLock';
import { bulkCreateTransactionsSchema } from '@/lib/validations';
import { badRequest, forbidden, serverError, unauthorized, validationError } from '@/lib/api/server/responses';
import { normalizeCurrencyFields } from '@/lib/currency';

const BATCH_SIZE = 100;
/** Vercel memutus di detik ke-60. Kalau penyimpanannya lambat, jawab lebih awal dan sisanya dikirim lagi. */
const TIME_BUDGET_MS = 20_000;

/**
 * POST /api/transactions/bulk
 * Body: { business_id: string, transactions: TransactionInsert[] }
 * Bulk-insert transactions from import (excel/csv). Manager-only.
 *
 * Disimpan berurutan dan berhenti di kegagalan pertama, jadi `inserted: 300` selalu berarti
 * 300 baris pertama. `failed` tanpa `errors` berarti waktunya habis: kirim lagi sisanya.
 */
export async function POST(request: NextRequest) {
  try {
    const user = await getAuthenticatedUser();
    if (!user) return unauthorized();

    const body = await request.json();
    const parsed = bulkCreateTransactionsSchema.safeParse(body);
    if (!parsed.success) return validationError(parsed.error);

    const { business_id, transactions } = parsed.data;
    const supabase = await createServerClient();

    if (!(await canManageBusiness(supabase, user.id, business_id))) {
      return forbidden('Hanya manager bisnis yang dapat mengimpor transaksi');
    }

    // Tolak seluruh batch bila ADA transaksi di periode terkunci.
    const locked = await assertPeriodOpen(
      supabase,
      business_id,
      transactions.map((t) => t.date),
      'Beberapa transaksi tidak dapat diimpor.'
    );
    if (locked) return locked;

    // Verify all referenced account IDs belong to this business
    const accountIds = new Set<string>();
    for (const t of transactions) {
      if (t.debit_account_id) accountIds.add(t.debit_account_id);
      if (t.credit_account_id) accountIds.add(t.credit_account_id);
    }
    if (accountIds.size > 0) {
      const { data: accts, error: acctErr } = await supabase
        .from('accounts')
        .select('id, business_id')
        .in('id', [...accountIds]);

      if (acctErr) return serverError(acctErr);
      if (!accts || accts.length !== accountIds.size) {
        return badRequest('Satu atau lebih akun tidak ditemukan');
      }
      if (!accts.every((a) => a.business_id === business_id)) {
        return badRequest('Semua akun harus dalam bisnis yang sama');
      }
    }

    const stamped = transactions.map((t) => {
      const fxFields = normalizeCurrencyFields({
        amount: t.amount,
        original_amount: t.original_amount ?? t.amount,
        currency_code: t.currency_code,
        fx_rate: t.fx_rate,
        fx_rate_date: t.fx_rate_date ?? t.date,
      });

      return {
        ...t,
        ...fxFields,
        fx_gain_loss_amount: t.fx_gain_loss_amount ?? 0,
        business_id,
        created_by: user.id,
      };
    });

    const startedAt = Date.now();
    let inserted = 0;
    const errors: string[] = [];

    while (inserted < stamped.length && (inserted === 0 || Date.now() - startedAt < TIME_BUDGET_MS)) {
      const batch = stamped.slice(inserted, inserted + BATCH_SIZE);
      // Id-nya dibuat browser: baris yang sudah masuk dilewati, jadi aman dikirim ulang
      const { error } = await supabase
        .from('transactions')
        .upsert(batch, { onConflict: 'id', ignoreDuplicates: true });

      if (error) {
        errors.push(error.message);
        break;
      }
      inserted += batch.length;
    }

    const failed = stamped.length - inserted;
    return NextResponse.json({ data: { success: failed === 0, inserted, failed, errors } });
  } catch (err) {
    return serverError(err);
  }
}
