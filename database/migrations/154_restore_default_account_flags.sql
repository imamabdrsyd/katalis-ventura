-- Migration 154: Pulihkan flag & akun bawaan di create_default_accounts
--
-- Regresi: migration 090 (harden_security_definer_rpcs) mendefinisikan ulang
-- create_default_accounts dari isi versi lama (catatan rollback-nya sendiri
-- menyebut "versi sebelumnya dari migration 013"). Semua tambahan sesudah 013
-- ikut hilang:
--   - is_cash_equivalent = TRUE pada 1100 Cash & 1200 Bank   (migration 071)
--   - is_stock = TRUE pada 3100 Owner's Capital               (migration 074)
--   - akun 3200 Retained Earnings, is_retained_earnings=TRUE  (migration 047/071)
--
-- Dampak (ditemukan saat audit 11 Des 2026): bisnis yang dibuat sesudah 090
-- mendapat Cash/Bank tanpa flag kas. Laporan Arus Kas mengenali kas HANYA lewat
-- flag (isCashAccount di src/lib/calculations.ts), sehingga seluruh transaksi
-- kas bisnis tsb terlewat dari Arus Kas, sementara Neraca tetap menampilkannya
-- lewat fallback kode 1100/1200.
--
-- Migration ini:
--   1) Mendefinisikan ulang fungsi = isi 090 (cek auth, SECURITY DEFINER,
--      search_path tetap) + flag/akun yang hilang. Hak EXECUTE tidak berubah
--      (CREATE OR REPLACE mempertahankan grant).
--   2) Backfill flag HANYA pada akun sistem bawaan milik bisnis yang dibuat
--      sejak 090 diterapkan (28 Mei 2026 22:23 UTC), memakai aturan konservatif
--      071/074.
--      Akun 3200 TIDAK disisipkan ke bisnis yang sudah ada: laba ditahan di
--      laporan dihitung otomatis dari pendapatan − beban, jadi tidak perlu
--      menambah baris ke Chart of Accounts user.

CREATE OR REPLACE FUNCTION public.create_default_accounts(p_business_id uuid)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
    v_asset_id UUID;
    v_liability_id UUID;
    v_equity_id UUID;
    v_revenue_id UUID;
    v_expense_id UUID;
BEGIN
    IF auth.uid() IS NULL THEN
      RAISE EXCEPTION 'Tidak terautentikasi' USING ERRCODE = '42501';
    END IF;

    IF NOT EXISTS (
      SELECT 1 FROM businesses b
      WHERE b.id = p_business_id
        AND (b.created_by = auth.uid() OR is_business_manager(b.id))
    ) THEN
      RAISE EXCEPTION 'Tidak berhak meng-provision Chart of Accounts untuk bisnis ini'
        USING ERRCODE = '42501';
    END IF;

    INSERT INTO accounts (business_id, account_code, account_name, account_type, parent_account_id, normal_balance, is_system, sort_order, description)
    VALUES (p_business_id, '1000', 'Assets', 'ASSET', NULL, 'DEBIT', TRUE, 1000, 'Semua aset bisnis')
    RETURNING id INTO v_asset_id;

    INSERT INTO accounts (business_id, account_code, account_name, account_type, parent_account_id, normal_balance, is_system, sort_order, description)
    VALUES (p_business_id, '2000', 'Liabilities', 'LIABILITY', NULL, 'CREDIT', TRUE, 2000, 'Semua kewajiban bisnis')
    RETURNING id INTO v_liability_id;

    INSERT INTO accounts (business_id, account_code, account_name, account_type, parent_account_id, normal_balance, is_system, sort_order, description)
    VALUES (p_business_id, '3000', 'Equity', 'EQUITY', NULL, 'CREDIT', TRUE, 3000, 'Modal dan ekuitas pemilik')
    RETURNING id INTO v_equity_id;

    INSERT INTO accounts (business_id, account_code, account_name, account_type, parent_account_id, normal_balance, is_system, sort_order, description)
    VALUES (p_business_id, '4000', 'Revenue', 'REVENUE', NULL, 'CREDIT', TRUE, 4000, 'Semua pendapatan bisnis')
    RETURNING id INTO v_revenue_id;

    INSERT INTO accounts (business_id, account_code, account_name, account_type, parent_account_id, normal_balance, is_system, sort_order, description)
    VALUES (p_business_id, '5000', 'Expenses', 'EXPENSE', NULL, 'DEBIT', TRUE, 5000, 'Semua beban bisnis')
    RETURNING id INTO v_expense_id;

    INSERT INTO accounts (business_id, account_code, account_name, account_type, parent_account_id, normal_balance, is_system, sort_order, description, default_category, is_cash_equivalent, is_stock, is_retained_earnings) VALUES
    (p_business_id, '1100', 'Cash', 'ASSET', v_asset_id, 'DEBIT', TRUE, 1100, 'Kas tunai', NULL, TRUE, FALSE, FALSE),
    (p_business_id, '1200', 'Bank', 'ASSET', v_asset_id, 'DEBIT', TRUE, 1200, 'Rekening bank', NULL, TRUE, FALSE, FALSE),
    (p_business_id, '1300', 'Fixed Assets', 'ASSET', v_asset_id, 'DEBIT', FALSE, 1300, 'Aset tetap / peralatan', 'CAPEX', FALSE, FALSE, FALSE),
    (p_business_id, '2100', 'Loans Payable', 'LIABILITY', v_liability_id, 'CREDIT', FALSE, 2100, 'Utang pinjaman', 'FIN', FALSE, FALSE, FALSE),
    (p_business_id, '3100', 'Owner''s Capital', 'EQUITY', v_equity_id, 'CREDIT', TRUE, 3100, 'Modal pemilik', 'FIN', FALSE, TRUE, FALSE),
    (p_business_id, '3200', 'Retained Earnings', 'EQUITY', v_equity_id, 'CREDIT', TRUE, 3200, 'Laba ditahan dari operasi bisnis', 'FIN', FALSE, FALSE, TRUE),
    (p_business_id, '4100', 'Sales Revenue', 'REVENUE', v_revenue_id, 'CREDIT', TRUE, 4100, 'Pendapatan penjualan', 'EARN', FALSE, FALSE, FALSE),
    (p_business_id, '5100', 'Operating Expenses', 'EXPENSE', v_expense_id, 'DEBIT', TRUE, 5100, 'Beban operasional', 'OPEX', FALSE, FALSE, FALSE),
    (p_business_id, '5200', 'Variable Cost (COGS)', 'EXPENSE', v_expense_id, 'DEBIT', FALSE, 5200, 'Biaya variabel / harga pokok penjualan', 'VAR', FALSE, FALSE, FALSE),
    (p_business_id, '5300', 'Tax Expenses', 'EXPENSE', v_expense_id, 'DEBIT', FALSE, 5300, 'Beban pajak', 'TAX', FALSE, FALSE, FALSE);
END;
$$;

COMMENT ON FUNCTION public.create_default_accounts(uuid) IS
  'Provision Chart of Accounts default untuk bisnis: flag kas di 1100/1200, is_stock di 3100, akun 3200 laba ditahan. Hanya creator atau manager bisnis yang boleh memanggil.';

-- Backfill 1: flag kas (aturan konservatif 071 — kode DAN nama harus cocok,
-- supaya akun lama seperti "1100 Current Assets" tidak ikut ter-flag).
UPDATE accounts a
SET is_cash_equivalent = TRUE
FROM businesses b
WHERE b.id = a.business_id
  AND b.created_at >= '2026-05-28 22:23:36+00'
  AND a.is_system = TRUE
  AND a.account_type = 'ASSET'
  AND a.account_code IN ('1100', '1200')
  AND a.is_cash_equivalent = FALSE
  AND (
    LOWER(a.account_name) LIKE '%kas%'
    OR LOWER(a.account_name) LIKE '%cash%'
    OR LOWER(a.account_name) LIKE '%bank%'
  );

-- Backfill 2: is_stock pada 3100 Owner's Capital (aturan 074).
UPDATE accounts a
SET is_stock = TRUE
FROM businesses b
WHERE b.id = a.business_id
  AND b.created_at >= '2026-05-28 22:23:36+00'
  AND a.is_system = TRUE
  AND a.account_type = 'EQUITY'
  AND a.account_code = '3100'
  AND a.is_stock = FALSE
  AND COALESCE(a.is_retained_earnings, FALSE) = FALSE
  AND COALESCE(a.is_dividend, FALSE) = FALSE;

-- ROLLBACK garis besar:
--   Jalankan ulang blok create_default_accounts dari migration 090 (versi tanpa
--   flag). Backfill tidak perlu di-rollback: flag yang dipasang sesuai dengan
--   perilaku semua bisnis yang dibuat sebelum 090.
