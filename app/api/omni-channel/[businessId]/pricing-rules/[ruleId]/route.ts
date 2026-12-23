import { NextRequest, NextResponse } from 'next/server';
import { forbidden, notFound, unauthorized } from '@/lib/api/server/responses';
import { z } from 'zod';
import { canManageBusiness, getAuthenticatedUser, createAdminClient, createServerClient } from '@/lib/supabase-server';
import { invalidatePublicPages } from '@/lib/api/server/publicPages';

const patchSchema = z.object({
  date_from: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
  date_to: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
  price: z.number().nonnegative().optional(),
  label: z.string().max(100).nullable().optional(),
});

async function verifyManager(userId: string, businessId: string) {
  const supabase = await createServerClient();
  return canManageBusiness(supabase, userId, businessId);
}

/**
 * Halaman publik bisnis ini. Aturan harga WAJIB dicari lewat ini, bukan lewat
 * `ruleId` saja: id aturan tampil di halaman publik, dan siapa pun bisa menjadi
 * manager bisnisnya sendiri — tanpa filter ini ia bisa mengubah harga bisnis lain.
 */
async function getOmniChannelId(businessId: string): Promise<string | null> {
  const { data } = await createAdminClient()
    .from('business_omni_channels')
    .select('id')
    .eq('business_id', businessId)
    .maybeSingle();
  return data?.id ?? null;
}

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ businessId: string; ruleId: string }> }
) {
  const user = await getAuthenticatedUser();
  if (!user) return unauthorized();

  const { businessId, ruleId } = await params;
  if (!(await verifyManager(user.id, businessId))) {
    return forbidden();
  }

  const body = await req.json();
  const parsed = patchSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: 'Validation failed', details: parsed.error.issues }, { status: 400 });
  }

  const omniChannelId = await getOmniChannelId(businessId);
  if (!omniChannelId) return notFound('Aturan harga tidak ditemukan');

  const supabase = createAdminClient();
  const { data, error } = await supabase
    .from('business_pricing_rules')
    .update(parsed.data)
    .eq('id', ruleId)
    .eq('omni_channel_id', omniChannelId)
    .select()
    .maybeSingle();

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  if (!data) return notFound('Aturan harga tidak ditemukan');
  await invalidatePublicPages(businessId);
  return NextResponse.json({ data });
}

export async function DELETE(
  _req: NextRequest,
  { params }: { params: Promise<{ businessId: string; ruleId: string }> }
) {
  const user = await getAuthenticatedUser();
  if (!user) return unauthorized();

  const { businessId, ruleId } = await params;
  if (!(await verifyManager(user.id, businessId))) {
    return forbidden();
  }

  const omniChannelId = await getOmniChannelId(businessId);
  if (!omniChannelId) return notFound('Aturan harga tidak ditemukan');

  const supabase = createAdminClient();
  const { data, error } = await supabase
    .from('business_pricing_rules')
    .delete()
    .eq('id', ruleId)
    .eq('omni_channel_id', omniChannelId)
    .select('id');

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  if (!data?.length) return notFound('Aturan harga tidak ditemukan');
  await invalidatePublicPages(businessId);
  return NextResponse.json({ ok: true });
}
