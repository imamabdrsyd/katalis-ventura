import { NextRequest, NextResponse } from 'next/server';
import { canManageBusiness, createServerClient, getAuthenticatedUser } from '@/lib/supabase-server';
import { settleTransactionSchema, transactionIdSchema } from '@/lib/validations';
import { badRequest, forbidden, notFound, serverError, unauthorized, validationError } from '@/lib/api/server/responses';
import { assertPeriodOpen } from '@/lib/api/server/periodLock';

interface RouteParams {
  params: Promise<{ id: string }>;
}

/**
 * POST /api/transactions/[id]/settle
 * Settle a payable/receivable (full or partial) atomically via RPC.
 */
export async function POST(request: NextRequest, { params }: RouteParams) {
  try {
    const user = await getAuthenticatedUser();
    if (!user) return unauthorized();

    const { id } = await params;
    const parsedId = transactionIdSchema.safeParse(id);
    if (!parsedId.success) return badRequest('Format ID transaksi tidak valid');

    const body = await request.json();
    const parsed = settleTransactionSchema.safeParse(body);
    if (!parsed.success) return validationError(parsed.error);

    const supabase = await createServerClient();

    const { data: original, error: fetchErr } = await supabase
      .from('transactions')
      .select('id, business_id, date')
      .eq('id', parsedId.data)
      .is('deleted_at', null)
      .maybeSingle();

    if (fetchErr || !original) return notFound('Transaksi tidak ditemukan');
    if (!(await canManageBusiness(supabase, user.id, original.business_id))) {
      return forbidden('Hanya manager bisnis yang dapat melunasi transaksi');
    }

    // Period lock dicek terhadap tanggal pelunasan (entri jurnal baru). Transaksi
    // asal hanya diperbarui meta-nya oleh RPC, jadi boleh di periode terkunci.
    const locked = await assertPeriodOpen(supabase, original.business_id, [
      parsed.data.settlement_data.date,
    ]);
    if (locked) return locked;

    const { data, error } = await supabase.rpc('settle_transaction', {
      p_original_transaction_id: parsedId.data,
      p_settlement_data: parsed.data.settlement_data,
      p_partial_amount: parsed.data.partial_amount ?? undefined,
      p_outstanding_amount: parsed.data.outstanding_amount ?? undefined,
    });

    if (error) return serverError(error);
    const row = Array.isArray(data) ? data[0] : data;
    if (!row) return serverError(new Error('Gagal melunasi transaksi'));
    return NextResponse.json({ data: row });
  } catch (err) {
    return serverError(err);
  }
}
