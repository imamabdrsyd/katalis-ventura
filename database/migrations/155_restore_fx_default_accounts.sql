-- Migration 155: Pulihkan akun 4200 FX Gain & 5400 FX Loss di CoA default
--
-- Lanjutan migration 154. Migration 079 (multi-currency) menambahkan 4200 FX
-- Gain & 5400 FX Loss ke create_default_accounts dan mem-backfill ke semua
-- bisnis. Redefinisi fungsi sesudahnya (085, lalu 090) menyalin isi versi lama
-- sehingga kedua akun hilang dari bisnis baru.
--
-- Kenapa wajib (beda dengan 3200 Retained Earnings di 154): RPC
-- settle_transaction mencari akun 4200/5400 saat pelunasan PENUH piutang/hutang
-- non-IDR yang punya selisih kurs, dan RAISE EXCEPTION bila akunnya tidak ada.
--
-- Data saat audit 11 Des 2026: 3 bisnis (dibuat 19 Mei, 8 Jun, 12 Agt 2026)
-- tidak punya kedua akun; belum ada transaksi valas di ketiganya.
--
-- Migration ini:
--   1) Mendefinisikan ulang fungsi = versi 154 + baris 4200/5400 (isi persis 079).
--   2) Backfill dengan aturan 079: sisipkan hanya bila bisnis punya parent
--      4000/5000 standar dan kode 4200/5400 belum dipakai. Bisnis dengan CoA
--      custom (tanpa parent 4000/5000) tidak disentuh.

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
    (p_business_id, '4200', 'FX Gain', 'REVENUE', v_revenue_id, 'CREDIT', TRUE, 4200, 'Keuntungan selisih kurs terealisasi', 'FIN', FALSE, FALSE, FALSE),
    (p_business_id, '5100', 'Operating Expenses', 'EXPENSE', v_expense_id, 'DEBIT', TRUE, 5100, 'Beban operasional', 'OPEX', FALSE, FALSE, FALSE),
    (p_business_id, '5200', 'Variable Cost (COGS)', 'EXPENSE', v_expense_id, 'DEBIT', FALSE, 5200, 'Biaya variabel / harga pokok penjualan', 'VAR', FALSE, FALSE, FALSE),
    (p_business_id, '5300', 'Tax Expenses', 'EXPENSE', v_expense_id, 'DEBIT', FALSE, 5300, 'Beban pajak', 'TAX', FALSE, FALSE, FALSE),
    (p_business_id, '5400', 'FX Loss', 'EXPENSE', v_expense_id, 'DEBIT', TRUE, 5400, 'Kerugian selisih kurs terealisasi', 'FIN', FALSE, FALSE, FALSE);
END;
$$;

COMMENT ON FUNCTION public.create_default_accounts(uuid) IS
  'Provision Chart of Accounts default untuk bisnis: flag kas di 1100/1200, is_stock di 3100, akun 3200 laba ditahan, akun 4200/5400 selisih kurs. Hanya creator atau manager bisnis yang boleh memanggil.';

-- Backfill 4200 FX Gain (aturan 079: parent 4000 standar ada, kode 4200 belum dipakai).
INSERT INTO accounts (business_id, account_code, account_name, account_type, parent_account_id, normal_balance, is_system, sort_order, description, default_category, currency_code)
SELECT p.business_id, '4200', 'FX Gain', 'REVENUE', p.id, 'CREDIT', TRUE, 4200, 'Keuntungan selisih kurs terealisasi', 'FIN', 'IDR'
FROM accounts p
WHERE p.account_code = '4000'
  AND p.account_type = 'REVENUE'
  AND p.parent_account_id IS NULL
  AND NOT EXISTS (SELECT 1 FROM accounts a WHERE a.business_id = p.business_id AND a.account_code = '4200');

-- Backfill 5400 FX Loss (aturan 079: parent 5000 standar ada, kode 5400 belum dipakai).
INSERT INTO accounts (business_id, account_code, account_name, account_type, parent_account_id, normal_balance, is_system, sort_order, description, default_category, currency_code)
SELECT p.business_id, '5400', 'FX Loss', 'EXPENSE', p.id, 'DEBIT', TRUE, 5400, 'Kerugian selisih kurs terealisasi', 'FIN', 'IDR'
FROM accounts p
WHERE p.account_code = '5000'
  AND p.account_type = 'EXPENSE'
  AND p.parent_account_id IS NULL
  AND NOT EXISTS (SELECT 1 FROM accounts a WHERE a.business_id = p.business_id AND a.account_code = '5400');

-- ROLLBACK garis besar:
--   Jalankan ulang blok create_default_accounts dari migration 154. Akun hasil
--   backfill boleh dihapus selama belum dipakai transaksi.
