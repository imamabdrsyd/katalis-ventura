import { NextResponse } from 'next/server';
import { createServerClient, getAuthenticatedUser, getBusinessRoleForUser } from '@/lib/supabase-server';
import { badRequest, forbidden, unauthorized } from '@/lib/api/server/responses';

import { saveManualMemory } from '@/lib/ai/memory';

export async function POST(req: Request) {
  try {
    const user = await getAuthenticatedUser();
    if (!user) return unauthorized();

    const body = await req.json();
    const { businessId, messages } = body;

    if (!businessId || !Array.isArray(messages) || messages.length === 0) {
      return badRequest('Invalid payload');
    }

    const supabase = await createServerClient();
    if (!(await getBusinessRoleForUser(supabase, user.id, businessId))) return forbidden();

    // Rangkum pesan menjadi sebuah string teks untuk disimpan
    // Pada fase 1, kita format menjadi teks transcript. Di fase 2 bisa di-summarize oleh LLM.
    const transcript = messages
      .filter((m: any) => m.role && m.text)
      .map((m: any) => `${m.role === 'user' ? 'User' : 'Assistant'}: ${m.text}`)
      .join('\n\n');

    if (!transcript) {
      return badRequest('No valid text messages to memorize');
    }

    await saveManualMemory(businessId, user.id, transcript, {
      source: 'aichatpanel',
      message_count: messages.length
    });

    return NextResponse.json({ success: true });
  } catch (err) {
    console.error('[API] /api/ai/memorize POST error:', err);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
