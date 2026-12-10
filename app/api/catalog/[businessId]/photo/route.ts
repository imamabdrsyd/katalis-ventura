import { NextRequest, NextResponse } from 'next/server';
import { badRequest, forbidden, unauthorized } from '@/lib/api/server/responses';
import { canManageBusiness, getAuthenticatedUser, createAdminClient, createServerClient } from '@/lib/supabase-server';

const MAX_SIZE = 5 * 1024 * 1024; // 5MB
const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/webp'];

// Upload foto item katalog (dipakai saat item difitur sbg "Produk Unggulan").
// Pola identik dgn /api/omni-channel/[businessId]/banner: admin client + role check.
export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ businessId: string }> }
) {
  const user = await getAuthenticatedUser();
  if (!user) return unauthorized();

  const { businessId } = await params;
  const supabase = createAdminClient();
  const server = await createServerClient();

  if (!(await canManageBusiness(server, user.id, businessId))) {
    return forbidden();
  }

  const formData = await req.formData();
  const file = (formData as any).get('file') as File | null;
  if (!file) return badRequest('File tidak ditemukan');

  if (!ALLOWED_TYPES.includes(file.type)) {
    return badRequest('Format file tidak didukung. Gunakan JPG, PNG, atau WebP.');
  }
  if (file.size > MAX_SIZE) {
    return badRequest('Ukuran file maksimal 5MB');
  }

  const ext = file.name.split('.').pop() ?? 'jpg';
  const filePath = `catalog-items/${businessId}/${Date.now()}.${ext}`;
  const buffer = Buffer.from(await file.arrayBuffer());

  const { error: uploadError } = await supabase.storage
    .from('profiles')
    .upload(filePath, buffer, { contentType: file.type, cacheControl: '3600', upsert: true });

  if (uploadError) return NextResponse.json({ error: uploadError.message }, { status: 500 });

  const { data } = supabase.storage.from('profiles').getPublicUrl(filePath);
  return NextResponse.json({ url: data.publicUrl });
}
