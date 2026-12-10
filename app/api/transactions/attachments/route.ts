import { NextRequest, NextResponse } from 'next/server';
import { canManageBusiness, getAuthenticatedUser, createServerClient } from '@/lib/supabase-server';
import { destroyCloudinaryAsset, type CloudinaryResourceType } from '@/lib/api/server/cloudinary';
import { badRequest, forbidden, unauthorized } from '@/lib/api/server/responses';

/**
 * DELETE /api/transactions/attachments?public_id=<cloudinary_public_id>&businessId=<id>
 * Hapus file lampiran dari Cloudinary. Lampiran di-upload sebagai `authenticated`
 * (privat), jadi destroy juga harus bertipe itu (lihat destroyCloudinaryAsset).
 */
export async function DELETE(req: NextRequest) {
  const user = await getAuthenticatedUser();
  if (!user) return unauthorized();

  const url = new URL(req.url);
  const publicId = url.searchParams.get('public_id');
  const businessId = url.searchParams.get('businessId');
  const resourceTypeParam = url.searchParams.get('resource_type');
  const resourceType: CloudinaryResourceType =
    resourceTypeParam === 'raw' || resourceTypeParam === 'video' ? resourceTypeParam : 'image';

  if (!publicId || !businessId) return badRequest('public_id dan businessId wajib disertakan');

  // Verifikasi user punya akses ke bisnis ini
  const supabase = await createServerClient();
  if (!(await canManageBusiness(supabase, user.id, businessId))) return forbidden();

  // Pastikan public_id berada di folder axion/attachments/<businessId> (proteksi tambahan)
  if (!publicId.startsWith(`axion/attachments/${businessId}/`)) {
    return badRequest('public_id tidak valid untuk bisnis ini');
  }

  // Best-effort: gagal hanya dicatat. File bisa saja sudah terhapus sebelumnya.
  await destroyCloudinaryAsset(publicId, { type: 'authenticated', resourceType });

  return NextResponse.json({ ok: true });
}
