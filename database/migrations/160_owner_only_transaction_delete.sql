-- Migration 160: Hanya pemilik bisnis yang boleh menghapus transaksi
--
-- Anggota yang bergabung ke bisnis orang lain dengan akses penuh
-- (role business_manager: staff, admin, akuntan — lihat Migration 159)
-- tetap boleh mencatat dan mengubah transaksi, tapi TIDAK boleh menghapus.
-- Penghapusan harus lewat pemilik. Investor tidak terdampak (sudah read-only).
--
-- "Pemilik" di sini = pembuat bisnis (businesses.created_by), ditambah role
-- superadmin pada bisnis itu (akses gabungan yang diberikan eksplisit).
--
-- Kenapa trigger, bukan cek di route API saja: policy RLS
-- "Managers can manage transactions" (FOR ALL) dan "Managers can soft delete
-- transactions" (FOR UPDATE) membuat business_manager bisa menghapus langsung
-- dari browser — RPC soft_delete_transaction, UPDATE deleted_at, atau DELETE
-- permanen — tanpa melewati route. Trigger menjaga ketiga jalur itu sekaligus.
--
-- Pemulihan (restore_transaction) sengaja tidak dibatasi: mengembalikan
-- transaksi tidak menghilangkan data.
--
-- Jalur server tepercaya (service role: cron, admin client) tidak membawa
-- auth.uid() dan dibiarkan lolos; route API yang menghapus atas nama user
-- memakai createServerClient() sehingga tetap terkena penjagaan ini.

CREATE OR REPLACE FUNCTION public.can_delete_business_transactions(bid uuid)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path TO 'public'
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

REVOKE ALL ON FUNCTION public.can_delete_business_transactions(uuid) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.can_delete_business_transactions(uuid) TO authenticated;

CREATE OR REPLACE FUNCTION public.guard_transaction_delete()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
DECLARE
  v_business_id uuid;
BEGIN
  IF auth.uid() IS NULL THEN
    RETURN COALESCE(NEW, OLD);
  END IF;

  IF TG_OP = 'DELETE' THEN
    v_business_id := OLD.business_id;
  ELSIF OLD.deleted_at IS NULL AND NEW.deleted_at IS NOT NULL THEN
    v_business_id := NEW.business_id;
  ELSE
    RETURN NEW;
  END IF;

  IF NOT can_delete_business_transactions(v_business_id) THEN
    RAISE EXCEPTION 'Hanya pemilik bisnis yang dapat menghapus transaksi'
      USING ERRCODE = '42501';
  END IF;

  RETURN COALESCE(NEW, OLD);
END;
$$;

DROP TRIGGER IF EXISTS trg_guard_transaction_delete ON public.transactions;
CREATE TRIGGER trg_guard_transaction_delete
  BEFORE UPDATE OF deleted_at OR DELETE ON public.transactions
  FOR EACH ROW
  EXECUTE FUNCTION public.guard_transaction_delete();
