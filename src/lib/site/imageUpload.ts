/**
 * Unggah gambar untuk konten situs (Site CMS) langsung dari editor /admin.
 *
 * Alur: minta tanda tangan ke `/api/admin/site/upload-sign` (hanya platform
 * admin) → browser mengirim file LANGSUNG ke Cloudinary → URL publiknya disimpan
 * di draft seperti URL yang ditempel manual. Server kita tidak pernah menerima
 * byte file, jadi batas body Vercel (4,5 MB) tidak berlaku.
 *
 * Sengaja TIDAK memakai preset unsigned (`NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET`)
 * yang dipakai galeri link-in-bio: preset itu bisa dipakai siapa saja yang
 * membaca bundle JS. Unggahan situs ditandatangani per permintaan.
 */

export type SiteImageKind = 'photo' | 'logo';

export const SITE_MEDIA_FOLDER = 'axion/site';
export const SITE_IMAGE_MAX_BYTES = 10 * 1024 * 1024;

/** Format yang bisa ditampilkan semua browser tanpa konversi. */
const WEB_FORMATS = new Set(['jpg', 'jpeg', 'png', 'webp', 'gif', 'avif', 'svg']);
/** Foto iPhone sering tanpa MIME type di Chrome — kenali dari ekstensinya. */
const EXTRA_IMAGE_EXT = /\.(heic|heif)$/i;

export function validateSiteImageFile(file: { name: string; type: string; size: number }): string | null {
  const isImage = file.type.startsWith('image/') || EXTRA_IMAGE_EXT.test(file.name);
  if (!isImage) return 'File harus berupa gambar (JPG, PNG, WebP, atau HEIC).';
  if (file.size > SITE_IMAGE_MAX_BYTES) {
    const mb = (file.size / (1024 * 1024)).toFixed(1);
    return `Ukuran gambar maksimal 10 MB — file ini ${mb} MB.`;
  }
  return null;
}

/**
 * HEIC/TIFF tidak tampil di kebanyakan browser, jadi URL-nya diberi
 * transformasi format. Logo dijadikan PNG (transparansi tetap), foto JPG.
 */
export function toDisplayUrl(secureUrl: string, format: string, kind: SiteImageKind): string {
  if (WEB_FORMATS.has(format.toLowerCase())) return secureUrl;
  const target = kind === 'logo' ? 'f_png' : 'f_jpg';
  return secureUrl.replace('/upload/', `/upload/${target}/`);
}

interface UploadSignature {
  cloudName: string;
  apiKey: string;
  timestamp: number;
  folder: string;
  signature: string;
}

async function readError(res: Response, fallback: string): Promise<string> {
  try {
    const body = await res.json();
    return body?.error?.message ?? body?.error ?? fallback;
  } catch {
    return fallback;
  }
}

export async function uploadSiteImage(file: File, kind: SiteImageKind): Promise<string> {
  const signRes = await fetch('/api/admin/site/upload-sign');
  if (!signRes.ok) throw new Error(await readError(signRes, 'Gagal menyiapkan unggahan.'));
  const { data } = (await signRes.json()) as { data: UploadSignature };

  const form = new FormData();
  form.append('file', file);
  form.append('api_key', data.apiKey);
  form.append('timestamp', String(data.timestamp));
  form.append('folder', data.folder);
  form.append('signature', data.signature);

  const res = await fetch(`https://api.cloudinary.com/v1_1/${data.cloudName}/image/upload`, {
    method: 'POST',
    body: form,
  });
  if (!res.ok) throw new Error(await readError(res, 'Gagal mengunggah ke Cloudinary.'));

  const uploaded = (await res.json()) as { secure_url: string; format?: string };
  return toDisplayUrl(uploaded.secure_url, uploaded.format ?? '', kind);
}
