export const dynamic = 'force-dynamic';
import { NextResponse } from 'next/server';
import { createServerClient, getAuthenticatedUser, getBusinessRoleForUser } from '@/lib/supabase-server';
import { badRequest, forbidden, unauthorized } from '@/lib/api/server/responses';

import { loadSession, saveMessages } from '@/lib/ai/memory';

export async function GET(req: Request) {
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

    const messages = await loadSession(businessId, user.id, sessionId);
    return NextResponse.json({ messages });
  } catch (err) {
    console.error('[API] /api/ai/memory GET error:', err);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const user = await getAuthenticatedUser();
    if (!user) return unauthorized();

    const body = await req.json();
    const { businessId, sessionId, messages } = body;

    if (!businessId || !sessionId || !Array.isArray(messages)) {
      return badRequest('Invalid payload');
    }

    const supabase = await createServerClient();
    if (!(await getBusinessRoleForUser(supabase, user.id, businessId))) return forbidden();

    // Validate messages shape
    const validMessages = messages.filter(m => m.role && m.content).map(m => ({
      role: m.role as 'user' | 'assistant' | 'system',
      content: m.content as string,
      metadata: m.metadata
    }));

    await saveMessages(businessId, user.id, sessionId, validMessages);

    return NextResponse.json({ success: true });
  } catch (err) {
    console.error('[API] /api/ai/memory POST error:', err);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
