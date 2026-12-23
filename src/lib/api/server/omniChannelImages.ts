import { NextResponse, type NextRequest } from 'next/server';
import {
  canManageBusiness,
  createAdminClient,
  createServerClient,
  getAuthenticatedUser,
} from '@/lib/supabase-server';
import type { OmniChannelGalleryImage } from '@/types';
import { destroyCloudinaryAsset } from './cloudinary';
import { invalidatePublicPages } from './publicPages';
import { badRequest, forbidden, notFound, serverError, unauthorized } from './responses';

/**
 * Handler route untuk koleksi gambar halaman publik /[slug]: `gallery` dan
 * `showcase`. Keduanya berperilaku identik. Nama koleksi sekaligus menentukan
 * segmen URL, kolom `<koleksi>_images` di `business_omni_channels`, folder
 * Cloudinary `axion/<koleksi>/<businessId>/`, dan key array di body respons
 * (dibaca oleh src/lib/api/omniChannel.ts).
 *
 *   POST   { url, public_id }  daftarkan gambar yang sudah di-upload client ke Cloudinary
 *   DELETE ?path=<public_id>   hapus dari Cloudinary + DB
 *   PATCH  { paths: string[] } susun ulang mengikuti urutan public_id
 */

export type OmniChannelImageCollection = 'gallery' | 'showcase';

type StoredImage = OmniChannelGalleryImage; // { path: public_id, url, sort_order }
type RouteContext = { params: Promise<{ businessId: string }> };

const MAX_IMAGES = 12;

export function createOmniChannelImageHandlers(collection: OmniChannelImageCollection) {
  const column = `${collection}_images` as const;

  /**
   * public_id harus berada di folder bisnis ini. DELETE menghapus aset
   * Cloudinary berdasarkan path, jadi tanpa cek ini seorang manager bisa
   * menghapus gambar bisnis lain, karena public_id terlihat di URL halaman publik.
   */
  const isOwnPublicId = (publicId: unknown, businessId: string): publicId is string =>
    typeof publicId === 'string' && publicId.startsWith(`axion/${collection}/${businessId}/`);

  /** Hanya manager bisnis. Mengembalikan user + businessId, atau respons 401/403. */
  async function authorizeManager(ctx: RouteContext) {
    const user = await getAuthenticatedUser();
    if (!user) return unauthorized();
    const { businessId } = await ctx.params;
    const supabase = await createServerClient();
    if (!(await canManageBusiness(supabase, user.id, businessId))) return forbidden();
    return { userId: user.id, businessId };
  }

  /** Baris omni-channel bisnis + koleksinya; null kalau halaman publik belum disimpan. */
  async function loadImages(businessId: string) {
    const { data } = await createAdminClient()
      .from('business_omni_channels')
      .select(`id, ${column}`)
      .eq('business_id', businessId)
      .maybeSingle();
    const row = data as { id: string; [column: string]: unknown } | null;
    if (!row) return null;
    const stored = row[column];
    return { rowId: row.id, images: (Array.isArray(stored) ? stored : []) as StoredImage[] };
  }

  /** Simpan koleksi, buang cache halaman publik, lalu balas dengan isi barunya, atau respons 500. */
  async function saveImages(
    businessId: string,
    rowId: string,
    userId: string,
    next: StoredImage[],
    extra?: object
  ) {
    const { error } = await createAdminClient()
      .from('business_omni_channels')
      .update({
        ...(collection === 'gallery' ? { gallery_images: next } : { showcase_images: next }),
        updated_by: userId,
      })
      .eq('id', rowId);
    if (error) return serverError(error);
    await invalidatePublicPages(businessId);
    return NextResponse.json({ ...extra, [collection]: next });
  }

  async function POST(req: NextRequest, ctx: RouteContext) {
    const auth = await authorizeManager(ctx);
    if (auth instanceof Response) return auth;

    const body = await req.json().catch(() => null);
    const { url, public_id } = body ?? {};
    if (!url || !public_id) return badRequest('url dan public_id wajib diisi');
    if (!isOwnPublicId(public_id, auth.businessId)) {
      return badRequest('public_id tidak valid untuk bisnis ini');
    }

    const row = await loadImages(auth.businessId);
    if (!row) return badRequest(`Simpan halaman publik terlebih dahulu sebelum upload ${collection}`);
    if (row.images.length >= MAX_IMAGES) return badRequest(`Maksimal ${MAX_IMAGES} gambar per bisnis`);

    const image: StoredImage = { path: public_id, url, sort_order: row.images.length };
    return saveImages(auth.businessId, row.rowId, auth.userId, [...row.images, image], { image });
  }

  async function DELETE(req: NextRequest, ctx: RouteContext) {
    const auth = await authorizeManager(ctx);
    if (auth instanceof Response) return auth;

    const publicId = new URL(req.url).searchParams.get('path');
    if (!publicId) return badRequest('path (public_id) wajib disertakan');
    if (!isOwnPublicId(publicId, auth.businessId)) {
      return badRequest('public_id tidak valid untuk bisnis ini');
    }

    const row = await loadImages(auth.businessId);
    if (!row) return notFound('Halaman publik tidak ditemukan');

    await destroyCloudinaryAsset(publicId, { type: 'upload' });
    const next = row.images
      .filter((img) => img.path !== publicId)
      .map((img, i) => ({ ...img, sort_order: i }));
    return saveImages(auth.businessId, row.rowId, auth.userId, next);
  }

  async function PATCH(req: NextRequest, ctx: RouteContext) {
    const auth = await authorizeManager(ctx);
    if (auth instanceof Response) return auth;

    const body = await req.json().catch(() => null);
    const paths: unknown = body?.paths;
    if (!Array.isArray(paths)) return badRequest('paths harus array');

    const row = await loadImages(auth.businessId);
    if (!row) return notFound('Halaman publik tidak ditemukan');

    // Path yang tidak dikenal diabaikan; sort_order tetap mengikuti posisinya di `paths`.
    const byPath = new Map(row.images.map((img) => [img.path, img]));
    const next = paths.flatMap((p, i) => {
      const img = byPath.get(p);
      return img ? [{ ...img, sort_order: i }] : [];
    });
    return saveImages(auth.businessId, row.rowId, auth.userId, next);
  }

  return { POST, DELETE, PATCH };
}
