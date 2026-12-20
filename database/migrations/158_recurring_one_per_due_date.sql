-- Migration 158: Satu transaksi aktif per template recurring per tanggal jatuh tempo
--
-- 20 Des 2026 template "Tenant Relation GCA 2" membuat dua draft bertanggal sama
-- (TXN-2026-0203 dan TXN-2026-0204, selisih 0,7 detik). Generator berjalan di
-- browser (src/lib/api/recurring.ts) dan dipanggil dari dashboard maupun halaman
-- Transaksi. Dua putaran berjalan bersamaan: putaran kedua membaca template
-- sebelum putaran pertama sempat memajukan next_due_date, lalu ikut membuat
-- transaksi. Penjaga optimistic concurrency yang ada hanya melindungi UPDATE
-- template, bukan INSERT transaksinya. Detail: docs/ACCOUNTING_LOGIC.md §19 Issue #54.
--
-- Index ini menjadi penjaga terakhir yang tidak bergantung pada perilaku client:
-- dua tab, dua perangkat, atau versi app lama tetap tidak bisa membuat transaksi
-- kedua untuk template + tanggal yang sama. Transaksi yang sudah dihapus (soft
-- delete) tidak dihitung, jadi draft yang dihapus user tidak menghalangi apa pun.
--
-- Sebelum diterapkan: pastikan query di bawah ini mengembalikan 0 baris
-- (per 20 Des 2026: 0 baris; satu-satunya dobel, TXN-2026-0204, sudah di-soft-delete).
--
--   SELECT meta->>'recurring_template_id', date, count(*)
--   FROM public.transactions
--   WHERE deleted_at IS NULL AND meta->>'recurring_template_id' IS NOT NULL
--   GROUP BY 1, 2 HAVING count(*) > 1;

CREATE UNIQUE INDEX IF NOT EXISTS uq_transactions_recurring_template_date
  ON public.transactions ((meta->>'recurring_template_id'), date)
  WHERE deleted_at IS NULL
    AND meta->>'recurring_template_id' IS NOT NULL;
