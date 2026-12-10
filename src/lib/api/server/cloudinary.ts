import { v2 as cloudinary } from 'cloudinary';

export type CloudinaryResourceType = 'image' | 'raw' | 'video';

/**
 * Hapus satu aset Cloudinary (server-side). Ditandatangani lewat SDK, jalur yang
 * sama dengan `upload-sign`, bukan hash manual.
 *
 * `type` wajib sama dengan cara aset di-upload. Cloudinary mengenali aset dari
 * (resource_type, type, public_id), jadi destroy bertipe `upload` terhadap aset
 * `authenticated` hanya membalas "not found" dan filenya tetap ada.
 * - `upload`: gambar publik halaman /[slug] (gallery, showcase)
 * - `authenticated`: lampiran privat (struk, faktur, KTP)
 *
 * Best-effort: kegagalan dicatat lalu mengembalikan `false`, tidak melempar.
 * Penghapusan di DB tidak boleh tertahan oleh storage, dan asetnya bisa saja
 * sudah terhapus sebelumnya.
 */
export async function destroyCloudinaryAsset(
  publicId: string,
  opts: { type: 'upload' | 'authenticated'; resourceType?: CloudinaryResourceType }
): Promise<boolean> {
  const cloudName = process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME;
  const apiKey = process.env.CLOUDINARY_API_KEY;
  const apiSecret = process.env.CLOUDINARY_API_SECRET;
  if (!cloudName || !apiKey || !apiSecret) {
    console.error('[cloudinary] destroy dilewati: credentials belum dikonfigurasi');
    return false;
  }

  cloudinary.config({ cloud_name: cloudName, api_key: apiKey, api_secret: apiSecret, secure: true });
  try {
    const res = await cloudinary.uploader.destroy(publicId, {
      type: opts.type,
      resource_type: opts.resourceType ?? 'image',
    });
    if (res?.result === 'ok') return true;
    console.error('[cloudinary] destroy tidak menghapus apa pun:', publicId, res?.result);
    return false;
  } catch (err) {
    console.error('[cloudinary] destroy gagal:', publicId, err);
    return false;
  }
}
