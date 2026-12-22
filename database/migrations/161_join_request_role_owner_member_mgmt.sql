-- Migration 161: akses yang diminta saat request gabung + pengelolaan anggota khusus pemilik
--
-- Konteks (docs/ACCOUNTING_LOGIC.md §21.6):
-- Alur onboarding baru: "Buat bisnis baru" (→ pemilik) atau "Gabung ke bisnis
-- yang ada". Yang bergabung memilih minta akses Investor atau Akses penuh
-- (staff). Pilihan itu hanya USULAN — role final tetap diputuskan pemilik di
-- modal approve (CRIT-02). Karena itu kolom ini tidak pernah dibaca sebagai izin.
--
-- Bagian kedua: staff (business_manager non-pembuat) tadinya bisa
-- menyetujui request, membuat kode undangan berakses penuh, dan menambah
-- anggota langsung lewat RLS — semua jalan pintas melewati persetujuan pemilik.
-- Sekarang ketiganya khusus pemilik = pembuat bisnis atau superadmin bisnis
-- itu (cakupan sama dengan can_delete_business_transactions, migr 160).

-- 1) Akses yang diminta requester
ALTER TABLE business_join_requests
  ADD COLUMN IF NOT EXISTS requested_role TEXT NOT NULL DEFAULT 'investor';

ALTER TABLE business_join_requests
  DROP CONSTRAINT IF EXISTS business_join_requests_requested_role_check;
ALTER TABLE business_join_requests
  ADD CONSTRAINT business_join_requests_requested_role_check
  CHECK (requested_role IN ('investor', 'business_manager'));

COMMENT ON COLUMN business_join_requests.requested_role IS
  'Akses yang diminta requester (usulan). Role final ditentukan pemilik saat approve.';

-- 2) Helper: pemilik bisnis (pembuat atau superadmin bisnis itu)
CREATE OR REPLACE FUNCTION is_business_owner(bid uuid)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM businesses
    WHERE id = bid AND created_by = auth.uid()
  )
  OR EXISTS (
    SELECT 1 FROM user_business_roles
    WHERE business_id = bid
      AND user_id = auth.uid()
      AND role = 'superadmin'
  );
$$;

REVOKE ALL ON FUNCTION is_business_owner(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION is_business_owner(uuid) TO authenticated;

-- 3) Approve/reject request: khusus pemilik
DROP POLICY IF EXISTS "Business managers can update requests" ON business_join_requests;
DROP POLICY IF EXISTS "Business owners can update requests" ON business_join_requests;
CREATE POLICY "Business owners can update requests"
  ON business_join_requests FOR UPDATE
  USING (is_business_owner(business_id));

-- 4) Kode undangan: lihat/buat/ubah/hapus khusus pemilik.
--    Sebelumnya tidak ada policy UPDATE/DELETE sama sekali, jadi nonaktifkan &
--    hapus kode dari UI gagal diam-diam — ikut diperbaiki di sini.
DROP POLICY IF EXISTS "Managers can view their business invite codes" ON invite_codes;
DROP POLICY IF EXISTS "Business owners can view invite codes" ON invite_codes;
CREATE POLICY "Business owners can view invite codes"
  ON invite_codes FOR SELECT
  USING (is_business_owner(business_id));

DROP POLICY IF EXISTS "Business managers can create invite codes" ON invite_codes;
DROP POLICY IF EXISTS "Business owners can create invite codes" ON invite_codes;
CREATE POLICY "Business owners can create invite codes"
  ON invite_codes FOR INSERT
  WITH CHECK (is_business_owner(business_id));

DROP POLICY IF EXISTS "Business owners can update invite codes" ON invite_codes;
CREATE POLICY "Business owners can update invite codes"
  ON invite_codes FOR UPDATE
  USING (is_business_owner(business_id))
  WITH CHECK (is_business_owner(business_id));

DROP POLICY IF EXISTS "Business owners can delete invite codes" ON invite_codes;
CREATE POLICY "Business owners can delete invite codes"
  ON invite_codes FOR DELETE
  USING (is_business_owner(business_id));

-- 5) Menambah anggota langsung: khusus pemilik
--    (jalur normal approve & use_invite_code tidak terdampak: admin client /
--    SECURITY DEFINER. "Creator can claim own business" tetap ada.)
DROP POLICY IF EXISTS "Business managers can insert roles" ON user_business_roles;
DROP POLICY IF EXISTS "Business owners can insert roles" ON user_business_roles;
CREATE POLICY "Business owners can insert roles"
  ON user_business_roles FOR INSERT
  WITH CHECK (is_business_owner(business_id));
