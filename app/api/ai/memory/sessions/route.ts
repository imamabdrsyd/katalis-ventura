export const dynamic = 'force-dynamic';
import { NextResponse } from 'next/server';
import { createServerClient, getAuthenticatedUser, getBusinessRoleForUser } from '@/lib/supabase-server';
import { badRequest, forbidden, unauthorized } from '@/lib/api/server/responses';

import { getSessions, deleteSession } from '@/lib/ai/memory';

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

    const sessions = await getSessions(businessId, user.id);
    return NextResponse.json({ sessions });
  } catch (err) {
    console.error('[API] /api/ai/memory/sessions GET error:', err);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}

export async function DELETE(req: Request) {
  try {
    const user = await getAuthenticatedUser();
    if (!user) return unauthorized();

    const { searchParams } = new URL(req.url);
    const businessId = searchParams.get('businessId');
    const sessionId = searchParams.get('sessionId');

    if (!businessId || !sessionId) {
      return badRequest('Missing businessId or sessionId');
    }

    const supabase = await createServerClient();
    if (!(await getBusinessRoleForUser(supabase, user.id, businessId))) return forbidden();

    const ok = await deleteSession(businessId, user.id, sessionId);
    if (!ok) return badRequest('Failed to delete session');

    return NextResponse.json({ success: true });
  } catch (err) {
    console.error('[API] /api/ai/memory/sessions DELETE error:', err);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
