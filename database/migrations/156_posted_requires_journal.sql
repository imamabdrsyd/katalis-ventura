-- Migration 156: Transaksi posted wajib punya jurnal
--
-- Sejak migrasi data 15 Mei 2026 tidak ada lagi transaksi "legacy" (tanpa
-- pasangan akun) yang posted, tetapi DB masih mengizinkannya:
-- transactions_account_rules (migr 036) berakhir dengan `ELSE true`, dan kolom
-- status default 'posted'. Akibatnya jalur yang lupa mengisi akun bisa
-- menulis transaksi posted yang tidak terbaca laporan mana pun —
-- mis. bot Telegram dengan status default 'posted' saat akun gagal dideteksi,
-- atau PUT /api/transactions/[id] {status:'posted'} pada draft tanpa akun
-- (keduanya sudah ditutup di aplikasi, Issue #46).
--
-- Draft boleh tetap belum lengkap (fitur "Simpan Draft"); yang dikunci hanya
-- transaksi AKTIF yang posted. Baris soft-deleted dikecualikan supaya tidak ada
-- data historis yang diubah: 4 baris legacy posted yang terhapus (pesan uji bot
-- Telegram 9 Apr 2026, dihapus 9 Apr–2 Mei 2026) tetap apa adanya, dan
-- restore-nya akan ditolak constraint ini.
--
-- Data saat audit 11 & 13 Des 2026: 0 baris aktif melanggar, 0 baris
-- is_double_entry NULL.

-- 1) Flag double-entry tidak boleh NULL (NULL lolos dari CHECK di bawah).
ALTER TABLE public.transactions
  ALTER COLUMN is_double_entry SET NOT NULL;

-- 2) Posted & aktif ⇒ multi-line, atau double-entry (yang oleh
--    transactions_account_rules sudah dipaksa punya dua akun berbeda).
ALTER TABLE public.transactions
  ADD CONSTRAINT transactions_posted_requires_journal CHECK (
    deleted_at IS NOT NULL
    OR status <> 'posted'
    OR is_multi_line
    OR is_double_entry
  );

-- ROLLBACK (manual):
-- ALTER TABLE public.transactions DROP CONSTRAINT IF EXISTS transactions_posted_requires_journal;
-- ALTER TABLE public.transactions ALTER COLUMN is_double_entry DROP NOT NULL;
