import { NextRequest, NextResponse } from 'next/server';
import { forbidden, notFound, unauthorized } from '@/lib/api/server/responses';
import { canManageBusiness, getAuthenticatedUser, createAdminClient, createServerClient } from '@/lib/supabase-server';
import { isSafeLinkUrl } from '@/lib/utils/urlSafety';
import { z } from 'zod';
import { invalidatePublicPages } from '@/lib/api/server/publicPages';

const VALID_CHANNEL_TYPES = [
  'instagram', 'facebook', 'tiktok', 'twitter', 'youtube', 'linkedin',
  'shopee', 'tokopedia', 'lazada', 'bukalapak', 'blibli',
  'whatsapp', 'telegram', 'line', 'custom',
] as const;

const linkSchema = z.object({
  channel_type: z.enum(VALID_CHANNEL_TYPES),
  label: z.string().min(1).max(200),
  subtitle: z.string().max(200).nullable().optional(),
  url: z.string().min(1).max(2048)
    .refine(isSafeLinkUrl, 'URL harus memakai skema http(s), tel:, atau mailto:'),
  is_active: z.boolean().default(true),
  sort_order: z.number().int().default(0),
  lucide_icon: z.string().max(100).nullable().optional(),
  display_mode: z.enum(['default', 'icon_only']).optional(),
});

async function verifyManager(userId: string, businessId: string): Promise<boolean> {
  const supabase = await createServerClient();
  return canManageBusiness(supabase, userId, businessId);
}

// POST /api/omni-channel/[businessId]/links
export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ businessId: string }> }
) {
  const user = await getAuthenticatedUser();
  if (!user) return unauthorized();

  const { businessId } = await params;
  const body = await req.json();
  const parsed = linkSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: 'Validation failed', details: parsed.error.issues }, { status: 400 });
  }

  if (!(await verifyManager(user.id, businessId))) {
    return forbidden();
  }

  const supabase = createAdminClient();
  const { data: channel } = await supabase
    .from('business_omni_channels')
    .select('id')
    .eq('business_id', businessId)
    .single();

  if (!channel) {
    return notFound('Omni-channel tidak ditemukan untuk bisnis ini');
  }

  const { data, error } = await supabase
    .from('business_omni_channel_links')
    .insert({ ...parsed.data, omni_channel_id: channel.id })
    .select()
    .single();

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  await invalidatePublicPages(businessId);
  return NextResponse.json({ data });
}
