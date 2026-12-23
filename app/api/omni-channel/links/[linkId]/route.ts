import { NextRequest, NextResponse } from 'next/server';
import { forbidden, unauthorized } from '@/lib/api/server/responses';
import { canManageBusiness, getAuthenticatedUser, createAdminClient, createServerClient } from '@/lib/supabase-server';
import { isSafeLinkUrl } from '@/lib/utils/urlSafety';
import { z } from 'zod';
import { invalidatePublicPages } from '@/lib/api/server/publicPages';

const VALID_CHANNEL_TYPES = [
  'instagram', 'facebook', 'tiktok', 'twitter', 'youtube', 'linkedin',
  'shopee', 'tokopedia', 'lazada', 'bukalapak', 'blibli',
  'whatsapp', 'telegram', 'line', 'custom',
] as const;

const patchSchema = z.object({
  channel_type: z.enum(VALID_CHANNEL_TYPES).optional(),
  label: z.string().min(1).max(200).optional(),
  subtitle: z.string().max(200).nullable().optional(),
  url: z.string().min(1).max(2048)
    .refine(isSafeLinkUrl, 'URL harus memakai skema http(s), tel:, atau mailto:')
    .optional(),
  is_active: z.boolean().optional(),
  is_primary: z.boolean().optional(),
  sort_order: z.number().int().optional(),
  custom_icon_url: z.preprocess(
    (val) => (typeof val === 'string' && val.trim() === '' ? null : val),
    z.string().url().nullable().optional()
  ),
  lucide_icon: z.string().max(100).nullable().optional(),
  display_mode: z.enum(['default', 'icon_only']).optional(),
});

/** business_id pemilik link bila user boleh mengelolanya, selain itu null. */
async function verifyManagerOwnsLink(userId: string, linkId: string): Promise<string | null> {
  const supabase = createAdminClient();

  const { data: link } = await supabase
    .from('business_omni_channel_links')
    .select('omni_channel_id, business_omni_channels!inner(business_id, created_by)')
    .eq('id', linkId)
    .single();

  if (!link) return null;
  const ch = (link as any).business_omni_channels;
  const businessId: string | undefined = ch?.business_id;
  if (!businessId) return null;

  const server = await createServerClient();
  return (await canManageBusiness(server, userId, businessId)) ? businessId : null;
}

// PATCH /api/omni-channel/links/[linkId]
export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ linkId: string }> }
) {
  const user = await getAuthenticatedUser();
  if (!user) return unauthorized();

  const { linkId } = await params;
  const body = await req.json();
  const parsed = patchSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: 'Validation failed', details: parsed.error.issues }, { status: 400 });
  }

  const businessId = await verifyManagerOwnsLink(user.id, linkId);
  if (!businessId) {
    return forbidden();
  }

  const supabase = createAdminClient();
  const { data, error } = await supabase
    .from('business_omni_channel_links')
    .update(parsed.data)
    .eq('id', linkId)
    .select()
    .single();

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  await invalidatePublicPages(businessId);
  return NextResponse.json({ data });
}

// DELETE /api/omni-channel/links/[linkId]
export async function DELETE(
  _req: NextRequest,
  { params }: { params: Promise<{ linkId: string }> }
) {
  const user = await getAuthenticatedUser();
  if (!user) return unauthorized();

  const { linkId } = await params;

  const businessId = await verifyManagerOwnsLink(user.id, linkId);
  if (!businessId) {
    return forbidden();
  }

  const supabase = createAdminClient();
  const { error } = await supabase
    .from('business_omni_channel_links')
    .delete()
    .eq('id', linkId);

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  await invalidatePublicPages(businessId);
  return NextResponse.json({ success: true });
}
