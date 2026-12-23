import { NextRequest, NextResponse } from 'next/server';
import { badRequest, forbidden, unauthorized } from '@/lib/api/server/responses';
import { z } from 'zod';
import {
  canManageBusiness,
  getAuthenticatedUser,
  getBusinessRoleForUser,
  createAdminClient,
  createServerClient,
} from '@/lib/supabase-server';
import { invalidatePublicPages } from '@/lib/api/server/publicPages';

const ruleSchema = z.object({
  date_from: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Format YYYY-MM-DD'),
  date_to: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Format YYYY-MM-DD'),
  price: z.number().nonnegative(),
  label: z.string().max(100).nullable().optional(),
}).refine((d) => d.date_from <= d.date_to, {
  message: 'date_from harus <= date_to',
  path: ['date_to'],
});

async function verifyManager(userId: string, businessId: string) {
  const supabase = await createServerClient();
  return canManageBusiness(supabase, userId, businessId);
}

async function getOmniChannelId(businessId: string): Promise<string | null> {
  const supabase = createAdminClient();
  const { data } = await supabase
    .from('business_omni_channels')
    .select('id')
    .eq('business_id', businessId)
    .maybeSingle();
  return data?.id ?? null;
}

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ businessId: string }> }
) {
  const user = await getAuthenticatedUser();
  if (!user) return unauthorized();

  const { businessId } = await params;
  // Anggota bisnis saja (investor boleh membaca); pengunjung membaca harga lewat halaman publik
  if (!(await getBusinessRoleForUser(await createServerClient(), user.id, businessId))) {
    return forbidden();
  }

  const omniChannelId = await getOmniChannelId(businessId);
  if (!omniChannelId) return NextResponse.json({ data: [] });

  const supabase = createAdminClient();
  const { data, error } = await supabase
    .from('business_pricing_rules')
    .select('*')
    .eq('omni_channel_id', omniChannelId)
    .order('date_from', { ascending: true });

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ data: data ?? [] });
}

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ businessId: string }> }
) {
  const user = await getAuthenticatedUser();
  if (!user) return unauthorized();

  const { businessId } = await params;
  if (!(await verifyManager(user.id, businessId))) {
    return forbidden();
  }

  const omniChannelId = await getOmniChannelId(businessId);
  if (!omniChannelId) {
    return badRequest('Halaman publik belum dibuat');
  }

  const body = await req.json();
  const parsed = ruleSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: 'Validation failed', details: parsed.error.issues }, { status: 400 });
  }

  const supabase = createAdminClient();
  const { data, error } = await supabase
    .from('business_pricing_rules')
    .insert({ ...parsed.data, omni_channel_id: omniChannelId })
    .select()
    .single();

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  await invalidatePublicPages(businessId);
  return NextResponse.json({ data });
}
