import { NextRequest, NextResponse } from 'next/server';
import { getAuthenticatedUser, createServerClient, getBusinessRoleForUser } from '@/lib/supabase-server';
import { fetchAllRows } from '@/lib/api/fetchAllRows';
import { badRequest, forbidden, unauthorized } from '@/lib/api/server/responses';
import { businessIdSchema } from '@/lib/validations';

/**
 * GET /api/sync/pull?businessId=<uuid>&lastSyncAt=<ISO8601>
 * Returns transactions that changed since lastSyncAt (for WatermelonDB sync)
 * Format: { transactions: { created, updated, deleted } }
 */
export async function GET(request: NextRequest) {
  try {
    const user = await getAuthenticatedUser();
    if (!user) return unauthorized();

    const businessId = request.nextUrl.searchParams.get('businessId');
    const lastSyncAt = request.nextUrl.searchParams.get('lastSyncAt');

    if (!businessId || !lastSyncAt) {
      return badRequest('businessId and lastSyncAt are required');
    }

    const parsed = businessIdSchema.safeParse(businessId);
    if (!parsed.success) {
      return badRequest('Invalid business ID format');
    }

    // Parse lastSyncAt as timestamp (milliseconds)
    const lastSyncTimestamp = parseInt(lastSyncAt, 10);
    if (isNaN(lastSyncTimestamp)) {
      return badRequest('Invalid lastSyncAt timestamp');
    }
    const lastSyncDate = new Date(lastSyncTimestamp).toISOString();

    const supabase = await createServerClient();

    if (!(await getBusinessRoleForUser(supabase, user.id, parsed.data))) {
      return forbidden('You do not have access to this business');
    }

    // Pull created transactions (created after lastSyncAt and not deleted)
    const created = await fetchAllRows((afterId) =>
      supabase
        .from('transactions')
        .select(
          `*,
          debit_account:accounts!transactions_debit_account_id_fkey(*),
          credit_account:accounts!transactions_credit_account_id_fkey(*)`,
          { count: 'exact' }
        )
        .eq('business_id', parsed.data)
        .gt('created_at', lastSyncDate)
        .is('deleted_at', null)
        .gt('id', afterId)
        .order('id')
    );

    // Pull updated transactions (updated after lastSyncAt, but not created after)
    const updated = await fetchAllRows((afterId) =>
      supabase
        .from('transactions')
        .select(
          `*,
          debit_account:accounts!transactions_debit_account_id_fkey(*),
          credit_account:accounts!transactions_credit_account_id_fkey(*)`,
          { count: 'exact' }
        )
        .eq('business_id', parsed.data)
        .gt('updated_at', lastSyncDate)
        .lte('created_at', lastSyncDate)
        .is('deleted_at', null)
        .gt('id', afterId)
        .order('id')
    );

    // Pull deleted transactions (soft-deleted after lastSyncAt)
    const deletedRows = await fetchAllRows((afterId) =>
      supabase
        .from('transactions')
        .select('id', { count: 'exact' })
        .eq('business_id', parsed.data)
        .gt('deleted_at', lastSyncDate)
        .not('deleted_at', 'is', null)
        .gt('id', afterId)
        .order('id')
    );

    return NextResponse.json({
      transactions: {
        created,
        updated,
        deleted: deletedRows.map((tx) => tx.id),
      },
    });
  } catch (error) {
    console.error('Sync pull error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
