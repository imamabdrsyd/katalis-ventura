/**
 * `next/image` hanya mau mengoptimasi host yang terdaftar di `next.config.js`
 * (`remotePatterns`). URL dari host lain yang ditempel admin di /admin akan
 * membuat komponen `Image` MELEMPAR error saat render — satu gambar salah
 * tempel bisa menjatuhkan seluruh halaman depan.
 *
 * Jadi: host terdaftar dioptimasi, sisanya `unoptimized` (dimuat apa adanya).
 * Daftar ini harus sinkron dengan `images.remotePatterns`.
 */
export function canOptimizeImage(src: string): boolean {
  if (src.startsWith('/')) return true;
  try {
    const { protocol, hostname } = new URL(src);
    if (protocol !== 'https:') return false;
    return hostname.endsWith('.supabase.co') || hostname === 'res.cloudinary.com';
  } catch {
    return false;
  }
}

/** Inisial untuk bisnis tanpa logo: "Hillside Studio" → "HS". */
export function initials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return '?';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[1][0]).toUpperCase();
}
