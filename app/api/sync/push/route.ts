import { NextRequest, NextResponse } from 'next/server';
import { badRequest, forbidden, unauthorized } from '@/lib/api/server/responses';
import { canDeleteBusinessTransactions, canManageBusiness, getAuthenticatedUser, createServerClient } from '@/lib/supabase-server';
import {
  businessIdSchema,
  createTransactionSchema,
  updateTransactionSchema,
  transactionIdSchema,
} from '@/lib/validations';
import { getClosedUntilDate, isDateLocked } from '@/lib/api/server/periodLock';
import { INCOMPLETE_DRAFT_MESSAGE, satisfiesPostedJournal } from '@/lib/api/server/postableDraft';

interface PushPayload {
  businessId: string;
  changes: {
    transactions: {
      created: any[];
      updated: any[];
      deleted: string[];
    };
  };
}

/**
 * POST /api/sync/push
 * Receives transaction changes from mobile app and applies them to server
 * Body: { businessId, changes: { transactions: { created, updated, deleted } } }
 * Returns: { success: boolean, conflicts: [] }
 */
export async function POST(request: NextRequest) {
  try {
    const user = await getAuthenticatedUser();
    if (!user) {
      return unauthorized();
    }

    const body: PushPayload = await request.json();
    const { businessId, changes } = body;

    if (!businessId || !changes) {
      return badRequest('businessId and changes are required');
    }

    const parsed = businessIdSchema.safeParse(businessId);
    if (!parsed.success) {
      return badRequest('Invalid business ID format');
    }

    const supabase = await createServerClient();

    // Verify user has manager access to this business.
    if (!(await canManageBusiness(supabase, user.id, parsed.data))) {
      return forbidden('Only business owners can push transactions');
    }

    const conflicts = [];

    // Period-lock: jalur sync harus menghormati tutup buku seperti jalur web
    // (audit 2026-06-11, SEC-M1)
    const closedUntil = await getClosedUntilDate(supabase, parsed.data);

    // Handle created transactions
    if (changes.transactions.created && changes.transactions.created.length > 0) {
      for (const tx of changes.transactions.created) {
        // Validate before inserting
        const validation = createTransactionSchema.safeParse({
          business_id: parsed.data,
          ...tx,
        });

        if (!validation.success) {
          conflicts.push({
            id: tx.id,
            error: 'Validation failed',
          });
          continue;
        }

        if (isDateLocked(validation.data.date, closedUntil)) {
          conflicts.push({
            id: tx.id,
            error: `Periode hingga ${closedUntil} sudah dikunci. Tidak dapat membuat transaksi di periode ini.`,
          });
          continue;
        }

        // Pertahankan id dari client (idempotensi sync) bila valid UUID;
        // field lain whitelist via schema (hindari mass-assignment)
        const clientId = transactionIdSchema.safeParse(tx.id);
        const { error: insertError } = await supabase.from('transactions').insert({
          ...validation.data,
          ...(clientId.success ? { id: clientId.data } : {}),
          business_id: parsed.data,
          created_by: user.id,
          updated_by: user.id,
        });

        if (insertError) {
          conflicts.push({
            id: tx.id,
            error: insertError.message,
          });
        }
      }
    }

    // Handle updated transactions
    if (changes.transactions.updated && changes.transactions.updated.length > 0) {
      for (const tx of changes.transactions.updated) {
        const { id, ...updateData } = tx;

        // Check for conflicts (server-side updated_at > client-side updated_at)
        // Also enforces business_id scope — only fetch if owned by this business
        const { data: existing } = await supabase
          .from('transactions')
          .select('updated_at, date, status, amount, is_multi_line, is_double_entry, debit_account_id, credit_account_id')
          .eq('id', id)
          .eq('business_id', parsed.data)
          .is('deleted_at', null)
          .single();

        if (!existing) {
          conflicts.push({ id, error: 'Transaction not found in this business' });
          continue;
        }

        if (existing.updated_at && new Date(existing.updated_at).getTime() > new Date(updateData.updated_at).getTime()) {
          conflicts.push({
            id,
            error: 'Conflict: server version is newer',
          });
          continue;
        }

        // Whitelist field via schema (hindari mass-assignment ke kolom sensitif)
        const validation = updateTransactionSchema.safeParse(updateData);
        if (!validation.success) {
          conflicts.push({ id, error: 'Validation failed' });
          continue;
        }

        // Aturan sama dengan PUT /api/transactions/[id]: hasil edit yang posted
        // wajib tetap punya jurnal lengkap
        if (!satisfiesPostedJournal({ ...existing, ...validation.data })) {
          conflicts.push({ id, error: INCOMPLETE_DRAFT_MESSAGE });
          continue;
        }

        // Period-lock: tolak edit transaksi di periode terkunci, maupun
        // memindahkan transaksi ke periode terkunci
        if (
          isDateLocked(existing.date, closedUntil) ||
          isDateLocked(validation.data.date ?? existing.date, closedUntil)
        ) {
          conflicts.push({
            id,
            error: `Periode hingga ${closedUntil} sudah dikunci. Transaksi tidak dapat diedit.`,
          });
          continue;
        }

        const { error: updateError } = await supabase
          .from('transactions')
          .update({
            ...validation.data,
            updated_by: user.id,
          })
          .eq('id', id)
          .eq('business_id', parsed.data);

        if (updateError) {
          conflicts.push({
            id,
            error: updateError.message,
          });
        }
      }
    }

    // Handle deleted transactions (soft delete)
    if (changes.transactions.deleted && changes.transactions.deleted.length > 0) {
      // Hapus hanya untuk pemilik (migr 160) — staff mendapat conflict per item.
      const canDelete = await canDeleteBusinessTransactions(supabase, parsed.data);
      for (const txId of changes.transactions.deleted) {
        if (!canDelete) {
          conflicts.push({ id: txId, error: 'Hanya pemilik bisnis yang dapat menghapus transaksi' });
          continue;
        }
        // Verify ownership before calling the SECURITY DEFINER RPC (which skips RLS)
        const { data: owned } = await supabase
          .from('transactions')
          .select('id, date')
          .eq('id', txId)
          .eq('business_id', parsed.data)
          .is('deleted_at', null)
          .maybeSingle();

        if (!owned) {
          conflicts.push({ id: txId, error: 'Transaction not found in this business' });
          continue;
        }

        // Period-lock: transaksi di periode terkunci tidak boleh dihapus
        if (isDateLocked(owned.date, closedUntil)) {
          conflicts.push({
            id: txId,
            error: `Periode hingga ${closedUntil} sudah dikunci. Transaksi tidak dapat dihapus.`,
          });
          continue;
        }

        const { error: deleteError } = await supabase.rpc('soft_delete_transaction', {
          transaction_id: txId,
        });

        if (deleteError) {
          conflicts.push({
            id: txId,
            error: deleteError.message,
          });
        }
      }
    }

    return NextResponse.json({
      success: conflicts.length === 0,
      conflicts,
    });
  } catch (error) {
    console.error('Sync push error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
