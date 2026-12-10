import { NextRequest, NextResponse } from 'next/server';
import { badRequest, forbidden, unauthorized } from '@/lib/api/server/responses';
import { canManageBusiness, getAuthenticatedUser, createAdminClient, createServerClient } from '@/lib/supabase-server';

const MAX_SIZE = 2 * 1024 * 1024; // 2MB
const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ businessId: string }> }
) {
  const user = await getAuthenticatedUser();
  if (!user) return unauthorized();

  const { businessId } = await params;
  const supabase = createAdminClient();
  const server = await createServerClient();

  // Verify user is a manager/superadmin member of this business.
  if (!(await canManageBusiness(server, user.id, businessId))) {
    return forbidden();
  }

  // Parse multipart form data
  const formData = await req.formData();
  const file = (formData as any).get('file') as File | null;
  if (!file) {
    return badRequest('File tidak ditemukan');
  }

  if (!ALLOWED_TYPES.includes(file.type)) {
    return badRequest('Format file tidak didukung. Gunakan JPG, PNG, WebP, atau GIF.');
  }

  if (file.size > MAX_SIZE) {
    return badRequest('Ukuran file maksimal 2MB');
  }

  const ext = file.name.split('.').pop() ?? 'jpg';
  const filePath = `business-logos/${businessId}/${Date.now()}.${ext}`;
  const buffer = Buffer.from(await file.arrayBuffer());

  const { error: uploadError } = await supabase.storage
    .from('profiles')
    .upload(filePath, buffer, {
      contentType: file.type,
      cacheControl: '3600',
      upsert: true,
    });

  if (uploadError) {
    return NextResponse.json({ error: uploadError.message }, { status: 500 });
  }

  const { data } = supabase.storage.from('profiles').getPublicUrl(filePath);

  // Save logo_url to business record
  const { error: updateError } = await supabase
    .from('businesses')
    .update({ logo_url: data.publicUrl })
    .eq('id', businessId);

  if (updateError) {
    return NextResponse.json({ error: updateError.message }, { status: 500 });
  }

  return NextResponse.json({ url: data.publicUrl });
}
