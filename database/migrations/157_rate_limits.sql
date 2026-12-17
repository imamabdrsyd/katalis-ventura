-- Migration 157: Rate limit untuk endpoint publik & AI
--
-- Sebelumnya tidak ada batas pemakaian sama sekali: /api/public/booking-inquiry
-- bisa dipanggil bot tanpa henti (kalender owner penuh booking palsu), dan satu
-- akun bisa memanggil route AI berbayar terus-menerus.
--
-- Hitungannya disimpan di Postgres, bukan di memori proses: function Vercel jalan
-- di banyak instance yang tidak saling tahu, jadi penghitung di memori tidak
-- pernah melihat jumlah sebenarnya.
--
-- Angka batasnya sendiri ada di kode: src/lib/api/server/rateLimit.ts.

-- Satu baris per kunci ('<jalur>:<detik jendela>:<user, lead, bisnis, atau IP>').
CREATE TABLE public.rate_limits (
  key      TEXT PRIMARY KEY,
  hits     INTEGER NOT NULL,
  reset_at TIMESTAMPTZ NOT NULL
);

CREATE INDEX idx_rate_limits_reset_at ON public.rate_limits (reset_at);

-- Hanya server (service_role, BYPASSRLS) yang menyentuh tabel ini. RLS aktif tanpa
-- policy = tertutup untuk semua role lain. Default privileges Supabase tetap
-- memberi hak ke anon & authenticated, jadi dicabut eksplisit juga.
ALTER TABLE public.rate_limits ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON TABLE public.rate_limits FROM PUBLIC, anon, authenticated;

-- Catat satu permintaan; kembalikan jumlahnya di jendela berjalan dan sisa detik
-- sampai jendela itu berakhir. Atomik: dua request bersamaan tidak bisa membaca
-- angka yang sama.
CREATE FUNCTION public.hit_rate_limit(p_key TEXT, p_window_seconds INTEGER)
RETURNS TABLE (hit_count INTEGER, retry_after INTEGER)
LANGUAGE plpgsql
SECURITY INVOKER
SET search_path = public
AS $$
BEGIN
  -- Sekalian buang hitungan yang jendelanya sudah lewat: sebagian kunci memuat IP
  -- pengunjung, jadi jangan disimpan lebih lama dari perlunya. SKIP LOCKED supaya
  -- dua request tidak saling menunggu baris yang sedang dipakai (deadlock).
  DELETE FROM rate_limits
  WHERE key IN (
    SELECT r.key
    FROM rate_limits r
    WHERE r.reset_at <= now() AND r.key <> p_key
    LIMIT 100
    FOR UPDATE SKIP LOCKED
  );

  RETURN QUERY
  INSERT INTO rate_limits AS r (key, hits, reset_at)
  VALUES (p_key, 1, now() + make_interval(secs => p_window_seconds))
  ON CONFLICT (key) DO UPDATE SET
    hits     = CASE WHEN r.reset_at <= now() THEN 1 ELSE r.hits + 1 END,
    reset_at = CASE WHEN r.reset_at <= now() THEN EXCLUDED.reset_at ELSE r.reset_at END
  RETURNING r.hits, CEIL(EXTRACT(EPOCH FROM r.reset_at - now()))::INTEGER;
END;
$$;

REVOKE ALL ON FUNCTION public.hit_rate_limit(TEXT, INTEGER) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.hit_rate_limit(TEXT, INTEGER) TO service_role;

-- ROLLBACK (manual):
-- DROP FUNCTION IF EXISTS public.hit_rate_limit(TEXT, INTEGER);
-- DROP TABLE IF EXISTS public.rate_limits;
