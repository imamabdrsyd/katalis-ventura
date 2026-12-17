import { NextResponse } from 'next/server';
import { createAdminClient } from '@/lib/supabase-server';

const MINUTE = 60;
const HOUR = 60 * MINUTE;
const DAY = 24 * HOUR;

interface RateLimitRule {
  /** Permintaan yang masih diloloskan per jendela. */
  limit: number;
  windowSeconds: number;
}

/**
 * Batas per jalur, diperiksa berurutan dari jendela terpendek.
 *
 * Sengaja minimal dua kali puncak pemakaian nyata (per 17 Des 2026, ditulis di tiap
 * jalur), supaya yang kena hanya bot dan loop, bukan user yang sedang sibuk.
 */
const RATE_LIMITS = {
  /** Tanya jawab AXION Agent, per user — panggilan termahal. Puncak: 56 pesan/hari. */
  'ai-chat': [
    { limit: 15, windowSeconds: MINUTE },
    { limit: 200, windowSeconds: DAY },
  ],
  /** Catat & impor transaksi lewat AI, per user. */
  'ai-parse': [
    { limit: 30, windowSeconds: MINUTE },
    { limit: 500, windowSeconds: DAY },
  ],
  /** Scan struk & mutasi bank, per user. Puncak: 11 scan/bulan. */
  ocr: [
    { limit: 20, windowSeconds: MINUTE },
    { limit: 200, windowSeconds: DAY },
  ],
  /** Balasan AI otomatis ke pelanggan, per lead. Puncak: 19 pesan/10 menit, 67/hari. */
  'lead-reply': [
    { limit: 40, windowSeconds: 10 * MINUTE },
    { limit: 200, windowSeconds: DAY },
  ],
  /** Inquiry booking dari halaman publik, per IP. */
  'booking-ip': [{ limit: 10, windowSeconds: 10 * MINUTE }],
  /** Inquiry booking per bisnis: penahan terakhir bila bot berganti IP. Puncak: 1/jam. */
  'booking-business': [{ limit: 20, windowSeconds: HOUR }],
  /** Pendaftaran event, per IP. Longgar karena satu WiFi kampus atau venue = satu IP. */
  'event-ip': [{ limit: 60, windowSeconds: 10 * MINUTE }],
} satisfies Record<string, RateLimitRule[]>;

type RateLimitName = keyof typeof RATE_LIMITS;

/**
 * Catat satu permintaan. Mengembalikan sisa detik sampai boleh mencoba lagi, atau
 * null bila masih dalam batas.
 *
 * Fail-open: kalau penghitungnya sendiri gagal, permintaan diloloskan. Gangguan di
 * tabel penghitung tidak boleh ikut mematikan AI dan form publik.
 */
export async function hitRateLimit(name: RateLimitName, subject: string): Promise<number | null> {
  try {
    const admin = createAdminClient();
    for (const { limit, windowSeconds } of RATE_LIMITS[name]) {
      const { data, error } = await admin
        .rpc('hit_rate_limit', {
          p_key: `${name}:${windowSeconds}:${subject}`,
          p_window_seconds: windowSeconds,
        })
        .single();
      if (error) throw new Error(error.message);
      if (data.hit_count > limit) return data.retry_after;
    }
  } catch (err) {
    console.error(`[rateLimit] ${name} gagal dihitung, permintaan diloloskan:`, err);
  }
  return null;
}

export function rateLimitMessage(retryAfter: number): string {
  const wait =
    retryAfter < MINUTE
      ? `${retryAfter} detik`
      : retryAfter < HOUR
        ? `${Math.ceil(retryAfter / MINUTE)} menit`
        : `${Math.ceil(retryAfter / HOUR)} jam`;
  return `Terlalu banyak permintaan. Coba lagi dalam ${wait}.`;
}

/** Respons 429 siap kirim bila batasnya terlampaui, atau null bila boleh lanjut. */
export async function enforceRateLimit(
  name: RateLimitName,
  subject: string
): Promise<NextResponse | null> {
  const retryAfter = await hitRateLimit(name, subject);
  if (retryAfter === null) return null;
  return NextResponse.json(
    { error: rateLimitMessage(retryAfter) },
    { status: 429, headers: { 'Retry-After': String(retryAfter) } }
  );
}

/**
 * IP pengirim. `x-real-ip` diisi proxy Vercel (dipakai juga oleh `ipAddress()` dari
 * @vercel/functions), jadi tidak bisa dipalsukan klien. Cadangannya untuk server
 * lokal: entri terakhir `x-forwarded-for`, yang dicatat hop terdekat.
 */
export function clientIp(request: Request): string {
  return (
    request.headers.get('x-real-ip')?.trim() ||
    request.headers.get('x-forwarded-for')?.split(',').at(-1)?.trim() ||
    'unknown'
  );
}
