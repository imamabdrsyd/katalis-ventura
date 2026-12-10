export const dynamic = 'force-dynamic';
import { NextResponse } from 'next/server';
import { createServerClient, getAuthenticatedUser, getBusinessRoleForUser } from '@/lib/supabase-server';
import { badRequest, forbidden, unauthorized } from '@/lib/api/server/responses';

import { getMemoryVault } from '@/lib/ai/memory';

export async function GET(req: Request) {
  try {
    const user = await getAuthenticatedUser();
    if (!user) return unauthorized();

    const { searchParams } = new URL(req.url);
    const businessId = searchParams.get('businessId');

    if (!businessId) {
      return badRequest('Missing businessId');
    }

    const supabase = await createServerClient();
    if (!(await getBusinessRoleForUser(supabase, user.id, businessId))) return forbidden();

    const memories = await getMemoryVault(businessId, user.id);
    return NextResponse.json({ memories });
  } catch (err) {
    console.error('[API] /api/ai/memory/vault GET error:', err);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
