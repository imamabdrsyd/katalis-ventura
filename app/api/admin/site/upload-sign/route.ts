import { NextResponse } from 'next/server';
import { v2 as cloudinary } from 'cloudinary';
import { requirePlatformAdmin } from '@/lib/api/server/platformAdmin';
import { serverError } from '@/lib/api/server/responses';
import { SITE_MEDIA_FOLDER } from '@/lib/site/imageUpload';

/**
 * GET /api/admin/site/upload-sign
 *
 * Parameter signed upload Cloudinary untuk gambar konten situs (logo & foto
 * portofolio, tangkapan layar, sampul artikel). File dikirim browser langsung
 * ke Cloudinary; route ini hanya menandatangani `folder` + `timestamp`.
 *
 * Berbeda dari lampiran transaksi (`type: authenticated`), gambar situs memang
 * untuk publik — dipakai halaman depan — jadi diunggah sebagai `upload` biasa.
 * Yang dijaga adalah SIAPA yang boleh mengunggah: hanya platform admin.
 *
 * Return: { data: { cloudName, apiKey, timestamp, folder, signature } }
 */
export async function GET() {
  const gate = await requirePlatformAdmin();
  if (!gate.ok) return gate.response;

  try {
    const cloudName = process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME;
    const apiKey = process.env.CLOUDINARY_API_KEY;
    const apiSecret = process.env.CLOUDINARY_API_SECRET;
    if (!cloudName || !apiKey || !apiSecret) {
      console.error('[site/upload-sign] Cloudinary credentials belum lengkap di env server');
      return serverError(new Error('Konfigurasi server belum lengkap (Cloudinary credentials)'));
    }

    const timestamp = Math.floor(Date.now() / 1000);
    const folder = SITE_MEDIA_FOLDER;
    // Param yang ditandatangani harus PERSIS sama dengan yang dikirim client.
    const signature = cloudinary.utils.api_sign_request({ folder, timestamp }, apiSecret);

    return NextResponse.json({ data: { cloudName, apiKey, timestamp, folder, signature } });
  } catch (error) {
    return serverError(error);
  }
}
