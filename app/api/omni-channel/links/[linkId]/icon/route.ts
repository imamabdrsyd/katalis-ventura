import { NextRequest, NextResponse } from 'next/server';
import { badRequest, forbidden, unauthorized } from '@/lib/api/server/responses';
import { canManageBusiness, getAuthenticatedUser, createAdminClient, createServerClient } from '@/lib/supabase-server';

const MAX_SIZE = 2 * 1024 * 1024; // 2MB
const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];

async function verifyManagerOwnsLink(userId: string, linkId: string): Promise<boolean> {
  const supabase = createAdminClient();

  const { data: link } = await supabase
    .from('business_omni_channel_links')
    .select('omni_channel_id, business_omni_channels!inner(business_id, created_by)')
    .eq('id', linkId)
    .single();

  if (!link) return false;
  const ch = (link as any).business_omni_channels;
  const businessId = ch?.business_id;
  if (!businessId) return false;

  const server = await createServerClient();
  return canManageBusiness(server, userId, businessId);
}

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ linkId: string }> }
) {
  const user = await getAuthenticatedUser();
  if (!user) return unauthorized();

  const { linkId } = await params;
  if (!(await verifyManagerOwnsLink(user.id, linkId))) {
    return forbidden();
  }

  const formData = await req.formData();
  const file = (formData as any).get('file') as File | null;
  if (!file) return badRequest('File tidak ditemukan');

  if (!ALLOWED_TYPES.includes(file.type)) {
    return badRequest('Format file tidak didukung. Gunakan JPG, PNG, WebP, atau GIF.');
  }
  if (file.size > MAX_SIZE) {
    return badRequest('Ukuran file maksimal 2MB');
  }

  const supabase = createAdminClient();
  const ext = file.name.split('.').pop() ?? 'png';
  const filePath = `link-icons/${linkId}/${Date.now()}.${ext}`;
  const buffer = Buffer.from(await file.arrayBuffer());

  const { error: uploadError } = await supabase.storage
    .from('profiles')
    .upload(filePath, buffer, { contentType: file.type, cacheControl: '3600', upsert: true });

  if (uploadError) return NextResponse.json({ error: uploadError.message }, { status: 500 });

  const { data } = supabase.storage.from('profiles').getPublicUrl(filePath);
  return NextResponse.json({ url: data.publicUrl });
}
