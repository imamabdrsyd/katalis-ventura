import { NextRequest, NextResponse } from 'next/server';
import { badRequest, forbidden, notFound, unauthorized } from '@/lib/api/server/responses';
import {
  canDeleteBusinessTransactions,
  canManageBusiness,
  getAuthenticatedUser,
  createServerClient,
  getTransactionEditPrivileges,
} from '@/lib/supabase-server';
import { assertPeriodOpen } from '@/lib/api/server/periodLock';
import { INCOMPLETE_DRAFT_MESSAGE, satisfiesPostedJournal } from '@/lib/api/server/postableDraft';
import { updateTransactionSchema, transactionIdSchema } from '@/lib/validations';
import { normalizeCurrencyFields } from '@/lib/currency';
import type { TablesUpdate } from '@/types/database.types';

interface RouteParams {
  params: Promise<{ id: string }>;
}

/**
 * PUT /api/transactions/[id]
 * Server-side validated transaction update
 */
export async function PUT(request: NextRequest, { params }: RouteParams) {
  try {
    const user = await getAuthenticatedUser();
    if (!user) {
      return unauthorized();
    }

    const { id } = await params;

    const idParsed = transactionIdSchema.safeParse(id);
    if (!idParsed.success) {
      return badRequest('Invalid transaction ID format');
    }

    const body = await request.json();

    // Server-side validation
    const parsed = updateTransactionSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          error: 'Validation failed',
          details: parsed.error.issues.map((i) => ({
            field: i.path.join('.'),
            message: i.message,
          })),
        },
        { status: 400 }
      );
    }

    const supabase = await createServerClient();

    // Fetch the existing transaction to verify ownership and status
    const { data: existing, error: fetchError } = await supabase
      .from('transactions')
      .select(
        'id, business_id, status, date, amount, original_amount, currency_code, fx_rate, fx_rate_date, is_multi_line, is_double_entry, debit_account_id, credit_account_id'
      )
      .eq('id', idParsed.data)
      .is('deleted_at', null)
      .single();

    if (fetchError || !existing) {
      return notFound('Transaction not found');
    }

    // Privilege khusus: superadmin bisa edit walau posted & periode terkunci;
    // creator bisnis bisa edit walau posted (period lock tetap berlaku).
    const { isSuperadmin, isBusinessCreator } = await getTransactionEditPrivileges(
      supabase,
      user.id,
      existing.business_id
    );
    const canEditPosted = isSuperadmin || isBusinessCreator;

    // Block editing posted transactions (except status change draft→posted)
    // Superadmin & creator bisnis dikecualikan dari aturan ini.
    const isOnlyStatusChange = Object.keys(parsed.data).length === 1 && parsed.data.status === 'posted';
    if (existing.status === 'posted' && !isOnlyStatusChange && !canEditPosted) {
      return badRequest('Transaksi yang sudah di-posting tidak dapat diedit. Hapus dan buat ulang jika perlu.');
    }

    // Hasil edit yang posted (baru di-posting maupun posted yang diedit) wajib
    // tetap punya jurnal lengkap — termasuk untuk superadmin.
    if (!satisfiesPostedJournal({ ...existing, ...parsed.data })) {
      return badRequest(INCOMPLETE_DRAFT_MESSAGE);
    }

    // Period lock (superadmin dikecualikan). Tanggal lama DAN baru dicek, supaya
    // transaksi tidak bisa dipindah ke periode yang sudah tutup buku. Aturannya
    // sama dengan RPC multi-line & jalur sync.
    if (!isSuperadmin) {
      const locked = await assertPeriodOpen(
        supabase,
        existing.business_id,
        [existing.date, parsed.data.date ?? existing.date],
        'Transaksi tidak dapat diedit.'
      );
      if (locked) return locked;
    }

    // Verify user has write access to this business
    if (!(await canManageBusiness(supabase, user.id, existing.business_id))) {
      return forbidden('Only business owners can update transactions');
    }

    // Validate account ownership if debit/credit accounts are being updated
    const debitId = parsed.data.debit_account_id;
    const creditId = parsed.data.credit_account_id;
    const accountIdsToCheck = [debitId, creditId].filter(Boolean) as string[];

    if (accountIdsToCheck.length > 0) {
      const { data: accts, error: acctErr } = await supabase
        .from('accounts')
        .select('id, business_id')
        .in('id', accountIdsToCheck);

      if (acctErr || !accts || accts.length !== accountIdsToCheck.length) {
        return badRequest('Satu atau kedua akun tidak ditemukan');
      }

      if (!accts.every((a) => a.business_id === existing.business_id)) {
        return badRequest('Akun harus milik bisnis yang sama');
      }
    }

    // If linked to a contact, verify it belongs to this business
    if (parsed.data.contact_id) {
      const { data: contact } = await supabase
        .from('business_contacts')
        .select('id, business_id')
        .eq('id', parsed.data.contact_id)
        .maybeSingle();

      if (!contact || contact.business_id !== existing.business_id) {
        return badRequest('Contact not found in this business');
      }
    }

    // If posting, set posted_at timestamp
    const updateData: TablesUpdate<'transactions'> = { ...parsed.data, updated_by: user.id };
    const hasCurrencyUpdate = [
      'amount',
      'original_amount',
      'currency_code',
      'fx_rate',
      'fx_rate_date',
    ].some((key) => Object.prototype.hasOwnProperty.call(parsed.data, key));

    if (hasCurrencyUpdate) {
      const nextOriginalAmount =
        parsed.data.original_amount ??
        (parsed.data.amount !== undefined ? parsed.data.amount : existing.original_amount ?? existing.amount);
      const fxFields = normalizeCurrencyFields({
        amount: parsed.data.amount ?? existing.amount,
        original_amount: nextOriginalAmount,
        currency_code: parsed.data.currency_code ?? existing.currency_code,
        fx_rate: parsed.data.fx_rate ?? existing.fx_rate,
        fx_rate_date: parsed.data.fx_rate_date ?? existing.fx_rate_date ?? parsed.data.date ?? existing.date,
      });
      Object.assign(updateData, fxFields);
    }
    if (parsed.data.status === 'posted' && existing.status === 'draft') {
      updateData.posted_at = new Date().toISOString();
    }

    // Update with audit trail
    const { data: updated, error: updateError } = await supabase
      .from('transactions')
      .update(updateData)
      .eq('id', idParsed.data)
      .select()
      .single();

    if (updateError) {
      console.error('Error updating transaction:', updateError);
      return NextResponse.json({ error: updateError.message }, { status: 500 });
    }

    return NextResponse.json({ data: updated });
  } catch (error) {
    console.error('Transaction PUT error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

/**
 * DELETE /api/transactions/[id]
 * Server-side validated soft-delete
 */
export async function DELETE(_request: NextRequest, { params }: RouteParams) {
  try {
    const user = await getAuthenticatedUser();
    if (!user) {
      return unauthorized();
    }

    const { id } = await params;

    const idParsed = transactionIdSchema.safeParse(id);
    if (!idParsed.success) {
      return badRequest('Invalid transaction ID format');
    }

    const supabase = await createServerClient();

    // Fetch the existing transaction to verify ownership
    const { data: existing, error: fetchError } = await supabase
      .from('transactions')
      .select('id, business_id, date')
      .eq('id', idParsed.data)
      .is('deleted_at', null)
      .single();

    if (fetchError || !existing) {
      return notFound('Transaction not found');
    }

    // Verify user has write access to this business
    if (!(await canManageBusiness(supabase, user.id, existing.business_id))) {
      return forbidden('Only business owners can delete transactions');
    }
    if (!(await canDeleteBusinessTransactions(supabase, existing.business_id))) {
      return forbidden('Hanya pemilik bisnis yang dapat menghapus transaksi');
    }

    const locked = await assertPeriodOpen(
      supabase,
      existing.business_id,
      [existing.date],
      'Transaksi tidak dapat dihapus.'
    );
    if (locked) return locked;

    // Soft delete via stored procedure
    const { error: deleteError } = await supabase.rpc('soft_delete_transaction', {
      transaction_id: idParsed.data,
    });

    if (deleteError) {
      console.error('Error deleting transaction:', deleteError);
      return NextResponse.json({ error: deleteError.message }, { status: 500 });
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Transaction DELETE error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
