-- Migration 159: Label jabatan anggota bisnis (Staff, Admin, Akuntan, dll)
--
-- Role 'business_manager' tampil sebagai "Pemilik"/"Owner" di UI. Orang yang
-- diberi akses penuh tapi bukan pemilik (staff yang di-hire, admin, akuntan)
-- tetap memakai role business_manager. Izinnya tidak berubah, yang berbeda
-- hanya label yang tampil di daftar anggota.
--
-- member_title diisi pemilik saat menyetujui permintaan bergabung, atau
-- diubah belakangan dari daftar anggota. NULL = tampil sebagai "Pemilik".
-- Teks bebas (pilihan cepat di UI hanya saran), maks 40 karakter.
--
-- Murni label tampilan: RLS, canManageBusiness(), dan semua cek izin
-- tetap hanya membaca kolom role.

ALTER TABLE public.user_business_roles
  ADD COLUMN IF NOT EXISTS member_title TEXT;

ALTER TABLE public.user_business_roles
  DROP CONSTRAINT IF EXISTS user_business_roles_member_title_check;

ALTER TABLE public.user_business_roles
  ADD CONSTRAINT user_business_roles_member_title_check
  CHECK (member_title IS NULL OR char_length(btrim(member_title)) BETWEEN 1 AND 40);

COMMENT ON COLUMN public.user_business_roles.member_title IS
  'Label jabatan tampilan (Staff/Admin/Akuntan, dll). Tidak memengaruhi izin; izin hanya dari kolom role.';
