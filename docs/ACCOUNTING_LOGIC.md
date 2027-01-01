# Accounting Logic Documentation

> **Live Documentation** - Dokumen ini menjelaskan seluruh logic akuntansi di Katalis Ventura.
> Terakhir diaudit: 11 Juni 2026 | Terakhir diupdate: 02 Januari 2027 (**§19 Issue #69 — kartu hutang di penangguhan pendapatan**: jurnal Dr Pendapatan / Cr Pendapatan Diterima Dimuka tidak lagi ditawari pelunasan hutang. Sebelumnya, 1 Januari 2027: **§19 Issue #68 — harga kalender di storefront**: widget booking publik kini selalu memakai harga kalender terbaru ditambah markup booking langsung 10%. Pencatatan tidak berubah. Sebelumnya, 30 Desember 2026: **§19 Issue #67 — huruf di file CSV**: huruf seperti "é" dan "–" di file impor kini terbaca benar, baik dari Google Sheets maupun dari Excel di Windows dan Mac. Sebelumnya, 26 Desember 2026: **§19 Issue #65 — sisa bug Smart Import**: mengganti kategori di pratinjau kini ikut mengganti akunnya, batas filenya sama di layar dan server, dan impor yang gagal bisa dilanjutkan tanpa tersimpan dua kali. Sebelumnya hari yang sama: **§19 Issue #64 — bot Telegram menyimpan dobel**: satu pesan Telegram kini paling banyak menjadi satu transaksi, walau dikirim ulang, dikonfirmasi dua kali, atau diedit. Sebelumnya hari yang sama: **§19 Issue #63 — transaksi kembar di mutasi bank**: dua mutasi yang persis sama di hari yang sama kini tersimpan dua-duanya, dan transaksi buku besar yang sudah dicocokkan langsung hilang dari pilihan. Sebelumnya, 25 Desember 2026: **§19 Issue #62 — akun di Smart Import dan pembacaan mutasi bank CSV/Excel**: akun dipilih dari penandanya, tidak lagi jatuh ke akun induk; kategori dari AI dan koreksi di bot Telegram menentukan akunnya; ekspor BCA, Mandiri, BRI, dan BNI terbaca dengan nominal, tanggal, dan arah uang yang benar. Sebelumnya, 24 Desember 2026: **§19 Issue #61 — nominal dari file impor** kini terbaca sebesar yang tertulis di file, dengan titik dan koma cara Indonesia maupun internasional. Sebelumnya hari yang sama: **§19 Issue #60 — tanggal dari file impor** kini tersimpan persis seperti yang tertulis di file, impor TikTok/Tokopedia yang berhasil tidak lagi tampil sebagai "network error", dan tanggal pesanan Shopee memakai WIB. Sebelumnya hari yang sama: **§19 Issue #59 — tanggal pelunasan, AXION Agent, bot Telegram, dan modal awal** tidak lagi mundur sehari bila dicatat sebelum pukul 07.00 WIB; tanggal yang dihitung di server memakai WIB untuk semua bisnis. Sebelumnya hari yang sama: **§19 Issue #58 — tanggal Kasir, pembayaran booking, dan invoice** kini mengikuti hari di jam pengguna, tidak lagi mundur sehari bila dicatat sebelum pukul 07.00 WIB. Sebelumnya hari yang sama: **§19 Issue #57 & §23.2 — periode awal Rekonsiliasi** kini tanggal 1 sampai akhir bulan, tidak lagi geser sehari. Sebelumnya hari yang sama: **§8.2 & §19 Issue #56 — arah di kolom Arus Kas daftar transaksi** kini mengikuti kas yang berpindah, bukan kategori; hanya tampilan, tidak ada angka yang berubah). Sebelumnya 22 Desember 2026 (**§21.6 — alur onboarding Buat/Gabung + kelola anggota khusus pemilik**: langkah pertama daftar kini memilih jalur (buat bisnis → pemilik, atau gabung); yang gabung lewat daftar meminta akses Investor/Anggota tim (`requested_role`, usulan saja), dan approve/tolak, kode undangan, serta label/keluarkan anggota kini khusus pemilik (migr 161). Sebelumnya hari yang sama: **§21.6 (baru) — hapus transaksi khusus pemilik + label jabatan anggota**: role `business_manager` tampil sebagai Pemilik/Owner; anggota berakses penuh yang bukan pembuat bisnis (staff/admin/akuntan, diberi label lewat `member_title`, migr 159) tetap bisa mencatat & mengubah, tapi menghapus transaksi kini hanya untuk pembuat bisnis atau superadmin bisnis itu, ditegakkan trigger DB (migr 160). Sebelumnya 21 Desember 2026: **§8.2 (baru) — uang masuk/keluar di Timeline transaksi**: total per bulan dihitung dari kas yang benar-benar berpindah lewat `getNetCashChange()`, sama dengan laporan Arus Kas; tidak ada rumus lama yang berubah. Sebelumnya hari yang sama: **§5.5 & §19 Issue #55 — laba di ROI dikurangi penyusutan**: dashboard web dan mobile memakai `calculateRoiSummary()` yang sama, sejalan dengan Laba Rugi, Neraca, dan AXION Agent. Sebelumnya hari yang sama: **§5.6 (baru) — asal angka kartu KPI dashboard**: kartu diklik berputar jadi popup yang memecah angkanya jadi langkah-langkah; tidak ada rumus yang berubah. Sebelumnya 20 Desember 2026: **§19 Issue #54 — template recurring tidak lagi membuat draft dobel**: index unik template + tanggal (migr 158), generator memajukan template bila transaksinya sudah ada, satu putaran per bisnis per tab. Sebelumnya 17 Desember 2026: **§19 Issue #53 — form Tambah Transaksi di `mobile/` bisa menyimpan**: aturan sama dengan `POST /api/transactions`, kategori mengikuti akun, layar lain ikut memuat ulang. Sebelumnya hari yang sama: **§19 Issue #52 — angka di aplikasi `mobile/` disamakan dengan web**: ledger lengkap, akun lengkap, penyusutan, tanggal lokal, dan ROI sesuai §5.5. Sebelumnya hari yang sama: **§19 Issue #50 — laporan tidak lagi terpotong di 1.000 transaksi**: semua pembacaan ledger yang dijumlah atau dipakai cek duplikat kini lewat `fetchAllRows()`; di server, transaksi posted lewat satu fungsi `fetchPostedTransactions()`. **§19 Issue #51**: draft tidak lagi ikut terhitung di saldo buku rekonsiliasi. **§26.10 (baru) — rate limit endpoint publik & AI** (migr 157). Sebelumnya 13 Desember 2026: **§6 — akumulator mati dihapus (hasil tetap)**: variabel lokal `totalAssets` di `calculateBalanceSheet` hanya ditulis, tak pernah dibaca — output memakai `adjustedTotalAssets` (aset lancar + nilai buku aset tetap). Ditemukan ESLint 9 `no-unused-vars`. Sebelumnya hari yang sama: **§19 Issue #49 — client Supabase bertipe hasil generate**: `fx_rate`/`fx_gain_loss_amount` bernilai `null` kini dianggap tidak diisi (kolom NOT NULL), mapper Shopee mengisi `account`. Sebelumnya hari yang sama: **§13.0 & §14.0 — pemecahan monolit (perilaku akuntansi tetap)**: handler pelunasan pindah ke `useSettlementActions`; `useTransactions` kini merangkai `useTransactionFilters`, `useTransactionCache`, `useTransactionSelection` (bulk hapus/posting), dan `useSettlementActions`; section `TransactionDetailModal` dipecah ke `src/components/transactions/detail/`. Sebelumnya hari yang sama: **§14.0 & §19 Issue #48 — pelunasan satu peta strategi**: `SETTLEMENT_KINDS` (settlement.ts) + inti bersama (settlementCore.ts) dipakai hook, `SettlementPanel` di modal detail, dan picker Journal Entry; Total terbayar piutang multi-baris kini memakai baris piutang, bukan gross. Sebelumnya hari yang sama: **§17.1.2 & §19 Issue #46/#47 — migrasi 156 & 033 diterapkan**: constraint `transactions_posted_requires_journal` + `is_double_entry NOT NULL` kini aktif di DB produksi; kolom rekonsiliasi `is_reconciled`/`reconciled_at`/`reconciled_by` dari migr 033, yang ternyata tak pernah diterapkan, kini ada sehingga aksi `/reconciliation` berfungsi. Sebelumnya 11 Desember 2026: **§3.2, §4.3, §5–§9, §17.1.2 & §19 Issue #46 — jalur legacy dihapus**: transaksi tanpa jurnal (bukan multi-line & bukan double-entry) kini diabaikan semua laporan lewat `hasJournal`, dan peringatan "transaksi lama" (`legacyCount`) di Buku Besar ikut dihapus; heuristik kata kunci `classifyLegacyFin`/`isInterestKeyword` dan cabang legacy di neraca, arus kas, saldo awal, ringkasan, rincian laba rugi & agregat bulanan dihapus. Invariant baru "posted ⇒ jurnal lengkap" (`satisfiesPostedJournal`) ditegakkan di skema create/bulk, PUT, sync, `/post`, bulk-post, dan bot Telegram (akun tak terdeteksi → draft); `TransactionForm` tidak lagi punya input akun teks bebas. Constraint DB pendampingnya (migr 156) belum diterapkan. Sebelumnya hari yang sama: **§17.1.1 & §19 Issue #45 — period lock satu helper**: semua jalur tulis transaksi (POST, bulk, bulk-delete, PUT, DELETE, settle, multi-line, sync) memakai `assertPeriodOpen`/`isDateLocked` di `src/lib/api/server/periodLock.ts` (fail-closed); PUT double-entry kini juga menolak pemindahan tanggal ke periode terkunci. **§5.5, §6.1 & §16.8 — `getPostings`**: neraca, harga perolehan aset tetap, modal disetor, cap table, mutasi modal, dan dividen per pemilik kini membaca posting lewat satu helper, sehingga percabangan multi-line vs double-entry tidak lagi ditulis ulang; `calculateBalanceSheet` memanggil `buildFixedAssetCostMap` alih-alih menyalinnya. **§6, §8, §12 & §19 Issue #43/#44 — satu predikat kas**: `isCashAccount` (flag-only, `accounting/classification.ts`) menggantikan 15 cek kas berbeda semantik di 13 file; fallback kode 1100/1200 dihapus, kode bawaan tinggal urutan preferensi (`DEFAULT_CASH_CODE`/`DEFAULT_BANK_CODE`); laporan PDF Telegram kini memuat akun lengkap + jurnal multi-baris. Sebelumnya hari yang sama: **§2.4 & §19 Issue #43 — CoA default dipulihkan** (migr 154–155): redefinisi `create_default_accounts` di migr 090 menghapus flag kas, `is_stock`, akun 3200, dan 4200/5400, sehingga Arus Kas bisnis baru kosong; fungsi dipulihkan + backfill. Juga **§5 & §23 — helper mati dihapus** (`calculateAverageMonthlyROI`, query/rollback import batch, `invalidateAllFinancialCache`, `getTransactionsByDateRange`). Sebelumnya: 5 Desember 2026 (**§33.6a — unggah gambar langsung dari editor Site CMS** (signed upload Cloudinary, hanya platform admin) & **§33.11 — template halaman depan "Portofolio"**: `/` kini bisa dialihkan dari landing SaaS ke etalase bisnis Katalis Ventura lewat pemilih template di /admin/landing; satu dokumen `landing`, tanpa migrasi. Sebelumnya: 4 Desember 2026 (**§19 Issue #42 — chart dashboard ikut menghitung transaksi bertanggal ke depan & baris beban multi-line**. Sebelumnya: **§28.4a — kuantitas crypto kembali dari SUM transaksi; §19 Issue #41**. Override "Jumlah yang Dipegang" dari Katalog dicabut karena pembelian baru (termasuk USD) tidak pernah menambah Unit; rasio lot crypto dikunci 1 dan perbandingan kuantitas tidak lagi memakai toleransi rupiah. Sebelumnya: 3 Desember 2026 (**§17.2–17.3 — pesan validasi memberi arah perbaikan & tanpa istilah Inggris; §12.2 — saran tanda Rekening Kas di form akun**. **§6.6 — rincian Kas & Bank per rekening & liabilitas per akun di Neraca** (`calculateAccountBalances`). **§12.2 — Entri Cepat bisa memilih rekening kas/bank lawan; §19 Issue #40 — tanggal mundur sehari di WIB**. Akun lawan Quick Entry dulu selalu Bank `1200` tanpa tombol ganti, sehingga belanja tunai tercatat keluar dari Bank; kini user memilih rekening dan pilihannya diingat per bisnis. Drill-down & default tanggal memakai helper tanggal lokal `src/lib/utils/date.ts`. Sebelumnya: 28 November 2026 (**§4.3 — creator bisnis boleh edit transaksi posted, migr 153**. Sebelumnya hanya superadmin yang bisa mengubah transaksi `posted`; kini pembuat bisnis (`businesses.created_by`) juga bisa untuk bisnisnya sendiri, tapi TIDAK menembus period lock — itu tetap privilege superadmin. Ditegakkan di helper `getTransactionEditPrivileges()` + RPC `update_multi_line_transaction`. Sebelumnya: 27 November 2026 (**§34 — Rate Card halaman publik, migr 152**. Daftar harga di halaman bio kini wire dari `catalog_items`, bukan gambar yang ditempel di showcase — terbaca screen reader, bisa disalin, dan harganya satu sumber dengan picker transaksi EARN. Tabel rate card sendiri SENGAJA ditolak dengan alasan yang sama seperti §28.1 menolak ledger paralel: sumber harga kedua pasti menyimpang diam-diam. Query katalognya digabung dengan Produk Unggulan supaya jumlah round trip halaman `/[slug]` tidak naik. **§34.6 — lubang invalidasi cache ditambal**: mutasi event ditulis client-side tanpa route handler, jadi tidak ada yang memanggil `revalidateTag` dan event yang baru dibuka tidak muncul di halaman bio sampai cache 60 detiknya lewat; kini lewat `revalidatePublicPage()`. Sebelumnya: 22 September 2026 (**§33.1 — link mengikuti tujuannya**. Menyembunyikan section lewat /admin dulu menyisakan menu navbar yang menunjuk ke jangkar yang sudah tidak dirender (dilaporkan untuk Ecommerce Integration); menu & tombol hero kini ikut hilang, aturannya satu tempat di `landingNav.ts`. Sebelumnya: **§33 — Site CMS, migr 151**. Landing page, metadata SEO, halaman legal, dan indeks blog/market-insights kini disunting platform admin dari `/admin` tanpa deploy. Pola section slot: isi pindah ke DB, layout & animasi tetap di kode. Otoritas baru `is_platform_admin()` SENGAJA dipisah dari `is_business_manager()` — migr 072 membuat superadmin membership-scoped, sementara konten situs bukan milik bisnis mana pun. Halaman publik selalu dirender dari merge(default kode, isi DB) dengan aturan array-diganti-utuh, jadi tidak pernah blank. href dari form admin disaring dua kali (tulis & render) supaya bukan jalur stored XSS. Artikel blog lama tetap di kode dan hidup bersama artikel CMS; `isCodePostSlug()` mencegah tabrakan slug yang gagal diam-diam. Sebelumnya: migr 150 — regresi RLS dari migr 148 ditambah. (**migr 150 — regresi RLS dari migr 148 ditambal**. Policy `Creator can claim own business` menguji kepemilikan lewat subquery ke `businesses`; subquery itu tunduk RLS, dan `businesses_read` menanyakan balik `user_business_roles` → rekursi tak hingga, `POST /api/businesses` gagal 500 alias pembuatan bisnis baru patah. Diperbaiki dengan helper SECURITY DEFINER `is_business_creator()`. Ditemukan lewat uji browser, bukan uji DB — ekspresi policy yang dijalankan sebagai query biasa TIDAK memicu rekursinya. Uji ulang end-to-end: investor baca 4 baris OK / UPDATE 0 baris / INSERT 403 / eskalasi superadmin 403 / panen `businesses` 2 baris bukan 15. Sebelumnya: **§19 Issue #39 — tiga lubang hak akses di lapisan RLS**, temuan audit mandiri lewat Supabase advisor. (a) policy tangkap-semua di `transactions` membatalkan RBAC di sebelahnya sehingga **investor bisa menulis transaksi**; (b) dua policy INSERT di `user_business_roles` hanya menguji `user_id = auth.uid()` sehingga **siapa pun bisa mengangkat diri jadi superadmin di bisnis mana pun** — tak ada trigger penjaga di tabel itu; (c) dua policy SELECT selimut di `businesses` membocorkan seluruh kolom semua bisnis ke tiap user yang login, termasuk `ical_feed_token` & `qris_image_url`. Migr 148/149 menambalnya; daftar `/join-business` pindah ke `GET /api/businesses/discoverable` (admin client, 4 kolom). Migr 146 juga membungkus 72 policy `auth.uid()` → `(select auth.uid())` (lint `auth_rls_initplan` 72 → 0) dan migr 147 memasang `search_path` + mencabut EXECUTE `anon` dari 23 function SECURITY DEFINER. 70 index FK yang disarankan advisor sengaja TIDAK ditambah — tak satu pun dibenarkan pola query nyata. Sebelumnya: **§32 — Galeri Lampiran lintas transaksi**. Semua bukti dokumen satu bisnis kini bisa dilihat sekaligus di `/transactions/attachments`, dengan dua tab Gambar/File; batas lampiran per transaksi naik 3 → 5. Sengaja tanpa menu sidebar baru — pintunya di header halaman Transaksi, modal detail, dan ⌘K. Jenis lampiran ditentukan mime dulu, bukan `resource_type`, karena 41 PDF lama tersimpan sebagai `resource_type: 'image'`. Sebelumnya: **§26.9 — token Instagram mati senyap selama 17 hari**. Long-lived token 60 hari tidak pernah di-refresh; sejak 11 Agustus semua panggilan Graph API gagal sehingga nama lead jatuh ke fallback `@<IGSID>` dan auto-send diam-diam jadi draft, sementara UI tetap menampilkan "Terhubung" hijau. Ditambahkan auto-refresh di jalur webhook, badge status + tombol "Sambungkan ulang", dan route backfill nama. Callback OAuth juga diperbaiki: reconnect dulu menimpa `config` bulat-bulat dan menghapus `ai_tier`. Sebelumnya: **§31.3a — relasi `contact` tidak pernah di-join**. Tidak satu pun query transaksi menyertakan embed `contact`, sehingga `tx.contact` selalu `undefined`: `contactType` di AR/AP selalu null dan `customerPhone` di invoice selalu kosong. Keempat query kini meng-embed `business_contacts`. Kolom "Tipe Kontak" di ekspor juga membedakan "(belum ditautkan)" dari sel kosong — 66% transaksi aktif memang belum punya `contact_id`. Sebelumnya: **§31 — export transaksi, melengkapi import**. Tab "Export" baru di modal transaksi (tombol jadi "Import / Export"). Kolomnya mengikuti data nyata aplikasi — termasuk kontak, nomor transaksi, mata uang asing, dan sheet Jurnal untuk multi-line — dan sengaja TIDAK meniru template Import Lengkap yang bentuknya disederhanakan. Pengambilan data terpaginasi; pratinjau jumlah pakai count murni. Sebelumnya: **§30 — fitur backup data per-bisnis (JSON + Excel)**. Jalur baru untuk mengeluarkan data mentah satu bisnis: 36 tabel ikut, 13 dikecualikan — empat di antaranya tabel kredensial yang tidak boleh ikut ke file unduhan. Manifest deklaratif di `src/lib/backup/manifest.ts` jadi sumber kebenaran tunggal, dan tes menolak tabel baru yang belum diputuskan nasibnya. Murni baca, tanpa migrasi, tanpa sentuhan ke logic akuntansi. Sebelumnya: **§14.8 — deteksi hutang tidak lagi menguji nama akun**. `isPayableTransaction()` jalur double-entry dulu mensyaratkan nama akun kredit cocok `/hutang|utang|payable/i` sementara jalur multi-line cukup menguji `account_type`; akibatnya pinjaman ber-akun "Flexi Cash"/"Credit Card" hanya settleable kalau kebetulan dicatat multi-line. Kedua jalur kini memakai `isAnyPayableAccount()` di `classification.ts` — Issue #38, kambuhnya Issue #22. Sebelumnya: **§27.5 — yang mengunci harga booking adalah adanya jurnal, bukan `payment_status`**. Booking berpendapatan piutang (payout OTA belum cair) berstatus `unpaid` tapi angkanya sudah jadi angka buku; sebelumnya ia ikut auto-quote kalender harga sehingga totalnya bertentangan dengan jurnal, dan tombol "Tandai Lunas" bisa merakit transaksi EARN kedua. `priceLocked` & guard `markBookingPaid` kini memakai `transaction_id`. Sebelumnya: **§27 — nama item katalog di transaksi kini di-resolve saat baca**. `meta.catalog_item.name` tidak lagi diperlakukan sebagai snapshot beku: `resolveCatalogNames()` di `src/lib/api/transactions.ts` menimpanya dengan nama terkini dari `catalog_items` di ketiga jalur baca, sehingga rename item ("Bitcoin" → "BTC") tidak lagi memecah satu item jadi dua nama antara transaksi lama dan baru. Tanpa menulis ulang baris ledger — `id` yang jadi sumber kebenaran. Sebelumnya: **§4.6 & §28.4a diperluas — trade crypto berdenominasi USD + dust setelah jual**. Tiga aturan transaksi multi-line mata uang asing didokumentasikan di §4.6 (`amount` = total debit, baris jurnal tetap IDR, `price_per_unit` ikut currency header). §28.4a dapat paragraf "Konsekuensi saat JUAL": override Unit crypto tidak berkurang sendiri saat jual — `catalog_items.asset_lot_size` wajib di-update manual ke sisa posisi. Migrasi 145 menambah `binance` ke CHECK `transactions_sales_channel_check` (pola migr 103). Sebelumnya: **§29.13 baru — jam & lokasi event + urutan tim dinamis di Lobby** (migr 144). Tiga kolom baru di `event_sessions` (`start_time`/`end_time` TIME, `location` TEXT) mengisi baris kedua header "Players Lobby", MENGGANTIKAN pengulangan `session.title` yang nol-informasi di titik itu; kosong = judul tetap jadi cadangan supaya tinggi header tidak melompat. Per SESI, bukan per tanggal kandidat (satu event = satu tempat & jam; yang divariasikan cuma harinya). Perapihan render terpusat di `src/lib/events/schedule.ts`. Kotak tim kini diurutkan by pendaftaran TERAKHIR (paling baru di atas, tim kosong di bawah) — alasannya sosial: kotak yang ramai harus terlihat lebih dulu, bukan terdampar di bawah lipatan; `PublicEventSlot` ikut membawa `created_at` (stempel waktu, bukan data pribadi). Sebelumnya: **§29.12 — satu kontak = satu slot per tanggal** lewat index unik parsial `event_registrations_contact_per_date_unique` (migr 141), pola sama `event_registrations_slot_unique`. MENGGANTI perilaku lama yang sengaja membolehkan 1 kontak ambil sampai 6 slot per tanggal (pola "kapten tim daftarkan semua rekannya") — sekarang tiap pemain wajib kontak sendiri per tanggal. Lintas tanggal TETAP tidak dibatasi (beda aturan, dikonfirmasi terpisah). Sebelumnya: **§29.11 baru — avatar pendaftar dari galeri tetap** lewat `event_registrations.avatar_key` (migr 140, CHECK constraint ke set tetap) dan `register_event_slot` dapat parameter baru `p_avatar_key` — ditambahkan via DROP FUNCTION eksplisit dulu, bukan CREATE OR REPLACE langsung (Postgres mencocokkan overload dari tipe parameter, jadi CREATE OR REPLACE dgn parameter tambahan menambah overload menggantung, bukan mengganti). Set avatarnya sengaja avatar karakter AXION Agent (Bianca, Sri Mulyani, Stanley, dst) — keputusan eksplisit user, bukan aset baru. Tampil konsisten di 3 tempat (Lobby publik, grid slot admin, picker-nya sendiri) mengikuti pola §29.8. Sebelumnya: **§29.10 baru — label eyebrow "Book Your Spot" bisa diedit** lewat `event_sessions.eyebrow_text` (migr 139), form Event Manager. Kosong = fallback default di komponen, bukan di DB. Bug UI ikut diperbaiki di sesi ini: bubble chat inbox Leads bisa melebar keluar container untuk pesan berisi kata panjang tanpa spasi (URL, dll) — flex item defaultnya `min-width:auto` menolak menyusut di bawah `max-w`; fix-nya `min-w-0` + `[overflow-wrap:anywhere]`, plus `minmax(0,1fr)` di kolom grid panel thread sebagai jaring pengaman satu level di atasnya. Sebelumnya: **§29.8 — override manual warna teks tim (migr 138) + fix kontras gradien**. `readableTextColor()` cukup untuk warna solid tapi salah dipakai di tombol CTA yang memakai `brandGradient()` — titik bawah gradien (82% campur hitam) bisa membalik keputusan yang benar untuk titik atas, dilaporkan user 2× dengan warna brand berbeda sebelum ketemu; perbaikannya `readableTextColorOnGradient()` yang mengambil kontras terlemah dari kedua ujung. `event_sessions.team_text_colors` baru mengizinkan owner memaksa chip nama tim hitam/putih via klik, menimpa kontras otomatis — nilainya dibatasi 'light'|'dark' saja (bukan hex) supaya tak bisa jadi tak terbaca. Sidebar dashboard: `getPosNavItem()` sekarang label/ikonnya "Events"+PartyPopper (bukan "Calendar") untuk jasa sektor creative_agency, sinkron dengan isi hub `/calendar` yang memang Event Manager di sektor itu. Sebelumnya: **§29.9 — Lobby publik jadi drill-down 2 layar + halaman publik dikunci light mode**. Mengetuk tanggal kini mengganti isi layar (header lengket + jalan kembali + banner konfirmasi setelah slot terkunci), bukan menaruh grid slot di bawah daftar tanggal yang di HP berarti responsnya tak terlihat sama sekali. Baris tanggal dipadatkan sampai 4 tanggal + header muat satu layar iPhone 13 — perbandingan antar tanggal itu inti fiturnya dan hilang kalau harus di-scroll. Sebelumnya: **§29.8 — warna brand & warna tim event** lewat migrasi 137: `event_sessions.team_colors` (JSONB, key = nomor tim) plus komponen kanonik `ColorPickerField` (DESIGN_SYSTEM §3.10) yang kini juga menggantikan picker ad-hoc di OmniChannelPageConfig. Seluruh aksen halaman publik event diturunkan dari `business_omni_channels.button_color` — tidak ada indigo AXION yang tersisa di permukaan publik. Bug yang ketahuan saat verifikasi render dan sudah diperbaiki: penentu warna teks sempat memakai ambang luminansi, sehingga chip tim kuning (`#eab308`, luminansi 0,50) dapat teks putih berkontras 1,9:1; sekarang dihitung dari rasio kontras WCAG (`readableTextColor`). Sebelumnya: **§29 baru — modul Event Registration "Book Your Spot"** lewat migrasi 136: pendaftaran event komunitas untuk bisnis jasa sektor `creative_agency` (Telcantik, TELYUFOLK). Manager membuka BEBERAPA tanggal kandidat sekaligus, audience mengunci slot tim × player, dan tanggal yang duluan penuh cuma jadi SINYAL — penutupan tanggal lain baru terjadi saat manager menekan "Jadikan pemenang". **Dampak akuntansi nol**: tidak ada baris `transactions` yang dibuat/diubah dan CoA tidak disentuh (§29.7) — didokumentasikan di sini karena berbagi fondasi RLS `is_business_manager()`, pipeline leads, dan hub `/calendar`. Tiga keputusan yang membedakannya dari draf spec awal: (1) jalur publik lewat API route + service role, BUKAN `supabase.rpc()` dari browser — nol grant anon, `contact_value` mustahil bocor, dan tidak perlu view publik; (2) Lobby memakai polling, bukan Realtime `postgres_changes`, yang payload-nya membawa row lengkap termasuk kontak pendaftar; (3) kedua RPC `SECURITY INVOKER` + pinned `search_path`, sejalan hardening migrasi 102, bukan `SECURITY DEFINER`. Pendaftar otomatis jadi lead + pesan inbox dalam satu transaksi, dengan kontak dinormalkan ke bentuk `wa_id` webhook supaya menyatu ke thread lead yang sudah ada; `last_message_at` DAN `last_inbound_at` sama-sama di-set sehingga lonceng notifikasi bekerja tanpa infrastruktur notifikasi baru. Sebelumnya: **§19 Issue #37 tindak lanjut + §2.4 — akun `1500 Persediaan` disediakan untuk bisnis yang melacak stok** lewat migrasi 135, kena tepat satu bisnis (elvéa). Migrasi tidak mengubah angka apa pun; akun lahir bersaldo nol. Sengaja BUKAN bagian CoA default karena CoA dibuat sebelum diketahui bisnisnya melacak stok atau tidak. Temuan yang mengubah bentuk solusinya: elvéa PRODUSEN — 46 transaksi VAR-nya bahan baku & kemasan, nol tertaut item katalog, jadi harga pokok per produk jadi butuh bill of materials yang belum ada; `cost_price` sengaja dibiarkan 0 dan tidak ditebak. §13.5 menambah **urutan prasyarat**: akun ada → pembelian didebit ke sana → baru isi `cost_price`; salah urutan = beban dobel + persediaan minus, dan teks bantuan field harga pokok kini menyatakan syarat itu eksplisit. Sebelumnya: **§26.8 OLAP & semantic memory dicabut permanen** — tool `run_olap_analytics` + `recall_memory`, `gcpSync.ts`, `semanticMemory.ts`, cron `sync-olap`, route sync/test GCP, tabel `agent_memories` + `olap_*` di `gcpSchema.ts`, dan tombol Sinkronisasi di Settings semuanya dihapus; instance Cloud SQL `axion-agents` sudah dihapus 10 Agt dan keputusan itu kini permanen. Tak ada data hilang — memori agent primary store-nya Supabase, replika `olap_*` turunan `transactions`. `search_knowledge_base` sengaja TETAP (fitur produk tersendiri, inert sampai instance dibangun ulang). Sebelumnya di hari yang sama: **§13.5 & §19 Issue #37 — jembatan stok ↔ ledger: penjualan POS kini menjurnal HPP-nya sendiri**. Checkout kasir selama ini hanya mencatat Dr Kas / Cr Pendapatan lalu mengurangi `catalog_items.stock_qty` lewat RPC — angka kuantitas, bukan entri buku besar — sehingga Persediaan tetap penuh di Neraca dan HPP tak pernah diakui di periode penjualan. Migrasi 134 menambah `catalog_items.cost_price` (standard cost per satuan, default 0, tanpa backfill) sehingga `planCogsPosting()` bisa merakit transaksi VAR TERPISAH Dr HPP / Cr Persediaan bertanggal sama, tertaut lewat `meta.cogs_of_transaction_id` — bukan memutasi jurnal pembelian lama seperti `handleConvertStockToCOGS`, yang memindahkan beban ke periode pembelian. Terpisah, bukan baris tambahan di transaksi penjualan, karena `amount` multi-line = total debit → nominal penjualan akan terbaca sebesar harga jual + harga pokok. Tiga gerbang wajib lolos: bisnis punya akun Persediaan (tanpa itu pembelian sudah dibebankan saat beli → auto-HPP = dobel hitung; kasus nyata elvéa), ada akun beban sah penampung HPP (struktural, tidak jatuh ke sembarang akun beban), dan item `track_stock` ber-`cost_price > 0`. Gagal menjurnal → `cogsWarning` (toast), error tidak dilempar supaya kasir tidak mengulang checkout dan membuat penjualan dobel. Sebelumnya: **§14.9 panel jenis transaksi bisa dikustom per bisnis** — toggle "Tampilkan Lainnya" diganti tombol "Tambah Jenis" (dashed + plus) yang membuka modal picker; jenis pilihan user disimpan di localStorage per bisnis, toggle lama dimigrasi sekali. Sebelumnya di hari yang sama: **§28.1 field kelas aset investasi digerbangi ke bisnis dagang sektor finance** — blok "Kelas Aset Investasi" di `CatalogItemForm` dulu muncul di semua item produk, termasuk katalog F&B/personal care yang tak pernah menjual instrumen; kini lewat `isAssetCatalogBusiness(business_type, business_sector)` dengan escape hatch untuk item yang terlanjur punya `asset_class`. Data real mengonfirmasi hanya bisnis "Ventures" (dagang+finance) yang memakainya. Sebelumnya di hari yang sama: **§19 Issue #36 — card "Business Capital" diselaraskan dengan labelnya**: isinya selama ini `capital_investment + CAPEX`, padahal CAPEX = belanja modal (aset tetap) sementara modal usaha mencakup modal kerja — kas, piutang, dan persediaan. Migrasi 128 yang memperketat definisi CAPEX justru menyingkap mismatch yang sudah ada sejak migrasi 077: Ventures, yang seluruh modalnya berputar di persediaan, tampil Rp 0. Migrasi 132 mengganti sumbernya dengan RPC `get_total_assets_by_business()` → **total aset** (kas + piutang + persediaan + aset tetap neto), meniru `calculateBalanceSheet()` termasuk `journal_lines`, filter posted, `isClosingEntry`, dan penyusutan; `capital_investment` turun jadi fallback saat bisnis belum punya transaksi. Nilai negatif sengaja tidak di-clamp — More&Tea −6,3jt menyingkap belanja yang tercatat tanpa sumber dana. Sebelumnya di hari yang sama: **§14.9 Jenis transaksi pelunasan digabung + panel Journal Entry dwibahasa** — `bayar_hutang`+`cicil_hutang` jadi satu kartu **Bayar Hutang**, dan `terima_kembali_talangan` jadi **Terima Pelunasan** yang kini mencakup piutang usaha DAN talangan (2 tab, default ke tab yang ada isinya). Penuh vs sebagian dipilih lewat dua tombol di setiap baris daftar — dari sisi user kejadiannya sama, yang beda hanya nominal, dan kategori jurnalnya (EARN piutang usaha / FIN talangan) sudah diturunkan otomatis dari akun transaksi asal. Panel jenis transaksi + semua picker dwibahasa lewat `t.journalEntry`; `ENTRY_TYPE_CONFIGS` tinggal menyimpan konfigurasi non-teks. Sebelumnya di hari yang sama: **§14.8 Pelunasan hutang (AP) akhirnya punya UI** — `payableSettlement.ts` sudah lama ada tapi hanya dipakai AR/AP aging & tab "Belum Lunas", jadi hutang tak punya tombol pelunasan sama sekali (piutang punya); `handleSettlePayable`/`handlePartialSettlePayable` di `useTransactions` kini di-export ke halaman transaksi dan `TransactionDetailModal` merender section "Pelunasan Hutang" (Bayar Lunas / Cicil + riwayat pembayaran, total dibayar pakai `getPayableLineAmount` bukan header amount). Section tidak dirender untuk dividend declaration (§14.6) & transaksi piutang agar tak ada dua panel berbagi state konfirmasi. **§14.9 Journal Entry pilih-dulu (list-first)** — `bayar_hutang`/`cicil_hutang` menampilkan daftar hutang outstanding, `terima_kembali_talangan` daftar talangan belum kembali (keduanya lewat RPC `settle_transaction`, bukan `createTransaction`, supaya pelunasan tertaut ke transaksi asal), `penjualan` menampilkan katalog produk/jasa untuk mem-prefill form; daftar kosong → form manual seperti sebelumnya, plus escape hatch "Catat manual". Migrasi 131: hard delete bisnis tidak lagi gagal FK 23503 — trigger `bump_business_transaction_version` skip bump saat cascade penghapusan bisnis.**) | Sebelumnya: 12 Agustus 2026 (**§19 Issue #29 — siklus hidup jejak pelunasan (ACC-M4): `restore_transaction` kini memasang kembali jejak lunas yang dicabut saat hapus (migr 129) — sebelumnya klik "Urungkan" menghidupkan entri pelunasan di buku besar tapi tagihannya tetap tampil belum lunas dan bisa dilunasi dua kali; plus migr 130 memperbaiki cast JSONB di cabang partial migrasi 108 yang membuat penghapusan cicilan gagal total dengan HTTP 500. §19 Issue #28 — batch Medium/Low #1 dari audit 11 Juni: ACC-M3 (closing entry kini difilter di seluruh jalur Income Statement lewat helper `isClosingEntry()`, bukan cuma Neraca), ACC-M9 (dashboard meneruskan `accounts` + `reportDate` ke `calculateBalanceSheet` sehingga depresiasi ikut terhitung dan angkanya berhenti bertentangan dengan /balance-sheet), ACC-M12 (migrasi 128 — RPC `get_capex_by_business` tidak lagi menghitung persediaan & piutang sebagai belanja modal; `calculateTotalCapex` yang sudah jadi dead code dihapus), ACC-L1 (`groupTransactionsByMonth` sortir pakai key `YYYY-MM`, bukan nama bulan terlokalisasi).**) | Sebelumnya: 4 Agustus 2026 (**§28.4b Riwayat transaksi venture kini TERISI dari buku besar bisnis target: `getVentureSnapshots()` mengembalikan `events` — mutasi akun `linked_stock_account_id` (kredit=Setor Modal, debit=Tarik Modal) + debit akun `is_dividend` milik pemilik itu, aturan bacanya disalin persis dari `calculateCapTable`/`accumulateDividendsByOwner` supaya daftar transaksi tidak bisa bercerita lain dari KPI Total Modal & Dividen Diterima di atasnya. Transaksi yang tidak menyentuh kedua akun itu tidak diikutkan (menampilkan seluruh buku besar bisnis lain = menyalin laporan orang lain ke halaman instrumen). Kolom Kuantitas & P/L Terealisasi disembunyikan utk venture (persen kepemilikan saat sebuah setoran terjadi tidak bisa diturunkan dari transaksi itu sendiri). Kustodian venture = `Self Custody · {nama pemilik}` — stake dipegang langsung, bukan dititipkan ke broker. Kolom Avg/Last Price di tabel utama tidak lagi digabung `colSpan={2}`: Last Price = nominal valuasi (via `formatUnitPrice`, tanpa prefix "Rp" — kolom ini angka telanjang di semua kelas lain) + label 1 baris, Avg Price = RUMUS asalnya dalam chip netral ("Aset − Liabilitas") supaya valuasi tidak salah dibaca sebagai harga pasar. `formatOwnershipPct()` menyembunyikan desimal nol (100% bukan 100,00%). Garis antar-baris disamakan dgn tabel Transaksi (gray-200/gray-700). Kolom Last Price venture kini "valuasi per 1%" (totalEquity/100), bukan valuasi penuh, supaya identitas Kepemilikan × Harga = Nilai Pasar berlaku di semua baris; kolom Kepemilikan saham menaruh LEMBAR (satuan harga) di baris utama & Lot di baris kedua -- harga dikutip per lembar, kalau Lot di atas pembaca meleset 100×. Header: "Laba/Rugi (P/L)" (label "(Rp/unit)" pada Harga Terakhir sempat dicoba lalu dilepas lagi — kolomnya jadi terlalu lebar dan mendesak chevron di ujung baris).**) | Sebelumnya: 3 Agustus 2026 (**§28.4b Asset Console — kelas aset baru `venture`: kepemilikan owner di bisnis LAIN yang juga ada di AXION (mis. posisi Imam di "Hillside Studio"). Satu-satunya kelas yang tidak membaca transaksi bisnis pemantau: Unit = `%` kepemilikan dari `calculateCapTable()` bisnis target, Total Modal = `contributed` akun EQUITY `is_stock` user di sana, Nilai Pasar = `%` × `calculateBalanceSheet().equity.totalEquity` (valuasi Fase 1 = nilai buku) — fungsi yang sama persis dengan halaman Cap Table/SCE/Neraca bisnis itu, jadi tidak mungkin beda. Migr 126 menambah `catalog_items.linked_business_id` + `linked_stock_account_id` (CHECK dua arah: venture wajib punya keduanya, kelas lain dilarang; UNIQUE partial cegah tautan ganda yang menggandakan KPI). Menautkan **BUKAN lewat form Katalog** (venture bukan barang jualan: tak ada SKU/stok/harga jual) tapi lewat tombol "Hubungkan Venture" di halaman Asset Console → 2 dropdown berurutan (Bisnis → Akun Ekuitas, dicari via flag `is_stock` bukan nama akun); baris venture disembunyikan dari `getCatalogItems()` (`.or(asset_class.is.null,asset_class.neq.venture)` — `.neq()` saja membuang item biasa karena `NULL <> 'venture'` = NULL) + `is_active=false`. `hasLivePrice` menggantikan gate `lastPrice > 0` karena total ekuitas SAH bernilai nol/negatif (bisnis rugi melebihi modal) — gate lama menyembunyikan justru kasus yang paling perlu dilihat. `lastPrice` venture = valuasi per 1% sehingga identitas `kuantitas × harga = nilai pasar` tetap berlaku tanpa cabang khusus. RLS otomatis membatasi akses lintas bisnis; tautan yang tak terbaca ditandai `unresolved`, bukan Rp0. Lihat §28.4b. Sebelumnya 2 Agustus 2026 (**§28.4a Asset Console — crypto: Unit di-canon dari Katalog** — 1 BTC bernilai ratusan juta–miliar rupiah, kepemilikan riil selalu pecahan mikro (mis. 0,00302599 BTC); mengagregasi `unit_breakdown` transaksi seperti kelas lain rawan salah (kasus nyata: transaksi eksperimen "beli 3 Coin @1jt" bikin kartu Unit tampil "3" yang tidak masuk akal). Untuk `asset_class='crypto'`, `catalog_items.asset_lot_size` sekarang dipakai sebagai ANGKA TOTAL unit yang dipegang (diisi manual, field "Jumlah yang Dipegang" — beda makna dari stock yang tetap rasio lembar-per-lot), bukan hasil SUM transaksi; `totalCostBasis`/`realizedPl` tetap dari transaksi. Breakdown per-custodian menyembunyikan kolom Unit/Avg Price untuk crypto (data per-broker belum akurat). Kolom Balance di tabel konsolidasi di-rename jadi "Unit" + tampilkan nama satuan dari Katalog (`quantityUnitLabel()` — "Lot" utk stock, unit Katalog apa adanya utk kelas lain). Lihat §28.4a. Sebelumnya sehari yang sama (**§28 Asset Console (migr 125)** — portofolio investasi konsolidasi lintas broker sebagai **read-model di atas `transactions`**, bukan ledger paralel (4 tabel `asset_*` yang sempat diusulkan ditolak: posisi ADALAH buku besar, jadi drift tak mungkin terjadi). `catalog_items` dapat 3 kolom: `asset_class` (opt-in; NULL = item biasa), `asset_lot_size` (jembatan lot↔lembar, saham IDX=100), `asset_price_updated_at`. Average cost per (instrumen × kustodian), kustodian = `transactions.name`. Kuantitas jual diturunkan eksak dari `cost_basis_dilepas / avg_cost_saat_itu` bila `unit_breakdown` kosong. Klasifikasi beli/jual/dividen via account_type + flag (`is_cash_equivalent`/`is_trade_receivable`), bukan nama akun. Backfill meta-only menautkan transaksi JUAL legacy ke item katalog (tanpanya posisi terbaca bruto: BBCA 7 lot vs realita 1 lot); `deriveCatalogItemFromStock()` mencegah berulang + memperbaiki bug lama `sold_stock_ids` hilang saat pindah ke mode multi-line. Nav gated `business_sector='finance'`, sengaja BUKAN `business_type='dagang'`. Sebelumnya 23 Juli 2026: **i18n modal kalender + bug-hunt bundle Calendar↔Service↔Omnichannel (Issue #35)** — (A) SEMUA modal kalender kini dwibahasa (`t.calendar` prefix `bm/hp/um/ic/re*`): BookingModal (label state/status/channel via helper lokal, ganti konstanta ID `BOOKING_*_LABELS`), HoldingPanel, UnitManagerModal, IcalSyncModal, RateEditorPanel. (B) **Bug-hunt bundle pasca migr 124 — 4 fix:** (1) `BookingModal` auto-quote booking belum-lunas masih pakai `unit.rate_item_id`+`quoteStay` flat (deprecated) → salah harga weekday/weekend & tak jalan utk unit tanpa rate_item; kini terima prop `baseRates` + `quoteStayV2` (weekday/weekend/monthly). (2) `markBookingPaid` (`bookings.ts`) resolve akun pendapatan dari `unit.rate_item` deprecated → kini `resolveUnitRevenueAccountId()` query item main-service unit (weekday→weekend→any) lalu fallback 4100. (3) `CatalogPanel` catch handler menampilkan "SKU dipakai" utk SEMUA unique-violation, padahal migr 124 tambah index `idx_catalog_items_unit_rate_kind` (1 item weekday/weekend/monthly per unit) → kini bedakan via `msg.includes('unit_rate_kind')` → `errorRateKindTaken`. (4) Verifikasi: unit tanpa base rate (Kosanku/elvéa, 0 item main) degradasi mulus di grid/publik/booking-inquiry (total 0, tak crash). Known-limitation: field "Harga Default" di `OmniChannelPricing` = fallback bila unit tak punya base (bisnis akomodasi pakai base item; tak diubah). Sebelumnya sehari yang sama (**Base price akomodasi per-unit dari item layanan weekday/weekend/monthly (migr 124)** — model harga kalender dirombak: (1) `catalog_items` dapat `unit_id` (scope layanan per unit fisik), `service_role` ('main'=sewa kamar menyetir harga | 'addon'=mis. Cleaning), `rate_kind` ('weekday' Sen–Jum | 'weekend' Sab+Min | 'monthly' >27 malam). Backfill Hillside: Weekday 350k/Weekend 450k/Monthly 4.4jt→main, Cleaning→addon, semua ke Unit 1026. (2) Resolver baru di `src/lib/rates.ts`: `UnitBaseRates` + `baseRateForDate` (Sab+Min=weekend, fallback weekday) + `resolveNightPriceV2` (override>base by hari) + `quoteStayV2` (>27 malam=monthly) + `buildUnitBaseRates`; 11 test baru. (3) **Unit = level teratas**: `CalendarUnitContext` (provider di HubPage) berbagi unit aktif antara tab Kalender & Services — switch/add unit di `UnitManagerModal` (kini switch/add saja, dropdown sumber-harga & URL iCal DIHAPUS dari sini). Services scoped per-unit (`catalog_items.unit_id`); `CatalogItemForm` dapat pemilih main/addon + weekday/weekend/monthly (bisnis akomodasi). (4) URL impor iCal OTA dipindah ke `IcalSyncModal` ("Connect to another website") bareng URL ekspor — impor+ekspor sekarang di satu tempat. (5) Halaman publik `/[slug]`: harga per tanggal diekspansi dari base weekday/weekend + override → pricing_rules (first-match-wins), `monthly_price` diteruskan; widget `computeRangePricing` pakai harga bulanan bila rentang >27 malam. `booking-inquiry` & AI concierge (`leadAssistant` RateInfo weekday/weekend/monthly) ikut resolver baru. `business_units.rate_item_id` deprecated (tak dipakai, tak dihapus). Sebelumnya 19 Juli 2026 (**Chip "Penjualan" di Riwayat Stok (migr 123) + form katalog gaya Material + tab tipe by business_type** — (1) `metadata.source` di audit_log: RPC `decrement_catalog_stock`/`increment_catalog_stock` men-set GUC transaksi-lokal `app.audit_source` (`pos_sale`/`stock_add`) via `set_config(..., is_local=true)` dan `log_audit_trail()` menyalinnya ke metadata (`NULLIF(current_setting(...), '')`); jalur form edit → NULL. `StockLogPanel` menampilkan chip netral abu "Penjualan"/"Sale" bila `source='pos_sale'`. Backfill 2 baris pengurangan lama sbg pos_sale (diverifikasi keduanya checkout POS). (2) `CatalogItemForm` dirombak ke gaya Material underline (FloatingField/FloatingSelect + textarea peer-float custom; harga pakai label prop CurrencyInputWithCalculator, grid items-end): nama, harga+satuan, SKU, jumlah stok (trailing satuan), akun pendapatan, deskripsi, link CTA. String `revenueAccountPlaceholder` dihapus (FloatingSelect pakai label sbg placeholder, opsi kosong). (3) **Selector tipe item disembunyikan bila tipe bisnis hanya mengizinkan satu**: `businessType` prop — 'jasa'→service saja, 'produk'/'dagang'→product saja, null→keduanya; default `item_type` mengikuti; item lama bertipe di luar aturan tetap diakomodasi. (4) Harga list katalog makin rapat ke ikon aksi saat hover (`group-hover:-mr-1`→`-mr-2`). Lihat Section 27.) Sebelumnya sehari yang sama (**Fix `audit_log.metadata.business_id` NULL untuk tabel pasca-migr 004 (migr 122)** — `log_audit_trail()` meng-HARDCODE daftar tabel saat mengambil business_id (hanya transactions/businesses/accounts/investor_metrics); tabel yang lahir belakangan — `catalog_items` (migr 099), `bookings`, `business_units` — jatuh tanpa cabang → `metadata.business_id` selalu NULL. Terungkap saat panel Riwayat Stok tampil "belum ada perubahan" padahal 32 baris audit `catalog_items` ada (10 di antaranya perubahan stok elvéa). Migr 122 (sudah di-apply): ambil business_id GENERIK dari snapshot `to_jsonb(NEW/OLD)->>'business_id'` (khusus tabel `businesses` pakai `id` sendiri), plus backfill baris lama dari snapshot yang sudah tersimpan. Tabel tanpa kolom business_id tetap NULL (tidak regresi). Juga polish `AiKnowledgePanel`: pensil edit pindah ke baris deskripsi & chevron dimepetkan pojok (sebelumnya tumpang-tindih di header), animasi collapse pakai trik `grid-rows-[1fr↔0fr]` + opacity 300ms (tinggi konten bisa ditransisikan tanpa max-height tebakan). Lihat Section 27.) Sebelumnya sehari yang sama (**Riwayat Stok + Concierge collapsible** — panel baru `StockLogPanel` di aside kanan hub POS (di bawah Concierge Agent, hanya `variant='pos'`): daftar perubahan stok — delta +hijau/−merah, `dari → ke`, pelaku, waktu. TANPA tabel log baru: `getStockLogs()` membaca `audit_trail_with_users` (trigger audit `catalog_items` aktif sejak migr 099) sehingga riwayat lama ikut terbaca & semua sumber tercakup (tambah stok manual, checkout POS, koreksi form). Baris non-stok difilter client-side (PostgREST tak bisa bandingkan 2 kolom JSONB) — ambil `limit×10` lalu dipotong. Refresh reaktif: `CatalogPanel.onStockChanged` → `HubPage` naikkan `refreshKey`. `AiKnowledgePanel` kini **collapsible** (judul jadi tombol + chevron, preferensi di `localStorage` `katalis_ai_knowledge_collapsed`) agar riwayat stok lebih terlihat. Juga: harga list katalog didekatkan ke ikon aksi saat hover (`-mr-3` → `-mr-1`, slot aksi `6.75rem` → `6.25rem`). Lihat Section 27.) Sebelumnya sehari yang sama (**Uniqueness katalog pindah dari NAMA ke SKU (migr 121)** — keputusan produk user: nama item TIDAK wajib unik karena varian sah bernama sama ("Castor Oil" ukuran L & S, harga normal vs reseller); yang unik hanya **SKU** sbg identitas item untuk matching import & stok. Migr 121 (sudah di-apply): DROP `idx_catalog_items_unique_name`, CREATE `idx_catalog_items_unique_sku` — UNIQUE `(business_id, LOWER(btrim(sku)))` partial `WHERE deleted_at IS NULL AND sku IS NOT NULL AND btrim(sku) <> ''` sehingga SKU tetap opsional (banyak item tanpa SKU tak bentrok). Diverifikasi 0 SKU duplikat sebelum apply. Sisi app: validasi nama unik + prop `existingNames` + string i18n `errorNameTaken` DIHAPUS (CatalogItemForm/CatalogPanel), toast konflik unique kini menunjuk `errorSkuTaken`. UI: SKU dipindah jadi **chip mono di KIRI nama** (grid & list) — sebelumnya di baris bawah bareng stok; helper `renderStockSku` dipecah jadi `renderSku` + `renderStock`. Lihat Section 27.) Sebelumnya 18 Juli 2026 (**Stok & SKU di halaman Katalog (migr 120)** — form item produk (`CatalogItemForm`) kini punya field SKU (unik per bisnis, cek client-side via `existingSkus`) + toggle "Lacak stok" (`track_stock`) + input jumlah stok (edit di form = koreksi manual); kartu grid & list `CatalogPanel` menampilkan baris sisa stok ("Stok: N unit", merah "Stok habis" bila 0) + SKU mono; aksi cepat **"Tambah Stok"** (ikon PackagePlus di hover, manager-only) buka modal jumlah barang masuk → RPC baru `increment_catalog_stock(p_item_id, p_qty)` (SECURITY DEFINER, atomik, guard `is_business_manager` — lebih ketat dari decrement yang cukup member karena dipanggil alur checkout; qty ≤ 0 → exception, guard gagal → NULL → error ramah). SKU & stok HANYA untuk `item_type='product'` — submit form membersihkan keduanya untuk jasa. String i18n baru blok `t.catalog` (id/en). Jembatan qty ↔ nilai persediaan ledger (auto-HPP POS) masih DEFERRED. Lihat Section 27.) Sebelumnya 16 Juli 2026 (**Katalog ↔ transaksi stok: chip di kolom deskripsi + icon lampiran + backfill migr 119** — Transaksi VAR→stok (debit akun persediaan, badge STOCK) kini bisa di-link ke `catalog_items` lewat picker di form: `QuickTransactionForm` saat `isInventoryAccount(selectedAccount)`, `TransactionForm` saat debit = akun persediaan; link disimpan di `meta.catalog_item {id,name}` (field existing dari picker EARN). `CatalogItemPicker` dapat prop `allowCreate` — buat item baru inline dari teks pencarian (`product`, harga 0). Utk stok, pick TIDAK mengisi amount/akun (harga beli ≠ `default_price` jual). Kolom Description `TransactionList` kini merender chip indigo nama katalog + icon `FileText` bila ada `meta.attachments`/`attachment` (murni visual). Migr 119 backfill: nama bersih = deskripsi dipotong di kurung buka pertama ("Yamaha NMAX (dibayar dari …)" → "Yamaha NMAX"); 11 item terbentuk, 50/50 transaksi stok lama ter-link; trigger user `transactions` off sementara (jaga `updated_by`, hindari banjir audit_log). Plus filter pseudo-kategori **STOCK** di dropdown kategori list (server-side `!inner` join debit_account mirror `isInventoryAccount()`; tab Unsettled client-side); badge STOCK di list/detail modal kini pakai `isStockTransaction()` bersama (hapus copy lokal 13xx/nama — ekuivalen di data real 52=52). Lihat Section 27.) Sebelumnya 13 Juli 2026 (**BookingModal: mode view + fix underline "Tamu (org)" + pemisah ribuan harga** — (1) `BookingModal` kini buka di **mode VIEW read-only** dulu (baris `ViewRow` label+nilai; tanggal diformat `dd MMM yyyy`, harga `formatCurrency`), tombol footer "Edit" (ikon Pencil) untuk masuk mode edit yg menampilkan form (FloatingField/Select) + "Simpan perubahan"; `isEditing` reset false tiap modal dibuka; blok OTA eksternal tetap view (tak ada tombol Edit). Aksi "Terima pembayaran"/Batalkan/Hapus tetap tampil di view (aksi, bukan field). (2) Field "Tamu" & "Tamu (org)" disamakan strukturnya (label atas + `input-underline`, grid `items-end`) supaya underline sejajar — sebelumnya "Tamu (org)" pakai FloatingField (`pt-5`) jadi lebih rendah. (3) Field Harga/malam mode edit kini `type=text inputMode=numeric` dgn tampilan `formatNumber` (pemisah ribuan `146.667`), simpan angka mentah via `replace(/\D/g,'')`. Sebelumnya 11 Juli 2026 (**Fix SCE tidak tie-out ke Neraca — tarik modal akun `is_stock` dihitung dua kali (Issue #34)** — data real Hillside Studio: transaksi `Dr Modal Papah (is_stock) / Cr Bank, Rp 2jt` ("Tarik modal renov") membuat halaman Changes in Equity warning "Does not match Balance Sheet" (selisih tepat Rp 2jt) padahal neraca sendiri balance. Sebab: `calculateBalanceSheet` melempar SEMUA debit ekuitas ke `totalEquityDebit` → kurangi retained earnings; sementara SCE cap table juga mengurangkan debit akun stock dari kolom modal → tarik modal dikurangi DUA kali di `sceClosingEquity`. Fix: `calculateBalanceSheet` memecah debit ekuitas jadi `totalStockDebit` (akun `is_stock` → kurangi CAPITAL, `netEquityMovements = totalEquityCredit − totalStockDebit`) vs `totalNonStockEquityDebit` (akun `is_dividend`/equity biasa → kurangi RE). `equity.capital` kini net. `totalEquity` identik (hanya pindah garis) → neraca tetap balance & SCE tie-out ✓. `netIncome` SCE jadi murni laba operasi (entitlement dividen lebih akurat). Efek tampilan: Retained Earnings naik sebesar tarik modal, owner capital turun, total tetap. Regression test di `calculateBalanceSheet.test.ts` & `calculateStatementOfChangesInEquity.test.ts`. Section 6.3/6.4/23.4 + Issue #34. Sebelumnya 10 Juli 2026 (**Kalender: chip Paid dark-mode invert + tombol Kelola unit di tab Services** — (1) chip Paid di dark mode di-INVERT (terang + teks gelap, hover makin putih) — `dark:bg-gray-800` tenggelam di background gelap; konsisten dgn circle hari-ini. (2) Komponen baru `UnitManagerButton` (mandiri, load unit+catalog sendiri) tampil di header tab Layanan/Services hub kalender — unit↔rate plan bisa dikelola tanpa pindah tab; guard manager+akomodasi. Sebelumnya 07 Juli 2026 (**Kalender: warna grid ala Airbnb (Paid chip hitam, harga hijau)** — penerapan warna di grid diubah (LEGENDA/dot TIDAK berubah): chip/bar booking **Paid** kini **hitam pekat + teks putih** (`BOOKING_BAR_CLASSES.paid`, ala kalender host Airbnb), dan indikator hijau **pindah ke NOMINAL harga** di sel tanggal — hanya untuk malam yg di-cover booking LUNAS (`paidPriceByDate` = filter `payment_status==='paid'`; Confirmed/Inquiry tak mewarnai harga, chip-nya yg bawa warna indigo/kuning). Circle tanggal hari-ini: indigo → **hitam** (`bg-gray-900`, dark: invert putih) karena indigo kini dipakai utk chip Confirmed (booking berjalan yg terkonfirmasi). `bookedDates` (blokir set-harga di tanggal terisi) tetap semua booking aktif. OTA block dibiarkan abu-abu dashed. Sebelumnya sehari yang sama (**Kalender: i18n parsial + tab Services + label Inquiry + swap tombol** — (1) Halaman kalender yg TERLIHAT (KPI strip, board/toolbar/legenda, unit toolbar, guard/banner) kini dwibahasa via blok i18n baru `t.calendar` (id/en) — modal (BookingModal/HoldingPanel/UnitManager/IcalSync/RateEditor) SENGAJA belum di-i18n (scope parsial, keputusan user "yang terlihat saja dulu"). (2) Di hub jasa `/calendar` tab "Katalog" di-brand **"Layanan"/"Services"** (`th.tabServices`); POS produk/dagang tetap "Katalog". (3) Urutan tab di-swap: **Kalender di kiri**, Katalog/Layanan di kanan (POS tetap Katalog kiri). (4) Indikator kuning `tentative` → label **"Inquiry"/"Pertanyaan"** (booking dari klik "cek ketersediaan" omnichannel, channel 'website'); status DB `tentative` tak berubah, hanya labelnya. (5) Tombol toolbar di-swap: "Perlu tindak lanjut" di kiri, "Kelola unit" di kanan. (6) Legenda "350rb harga khusus (override)" → "harga dasar (base price)". Sebelumnya sehari yang sama (**KPI kalender count-up + hapus indikator "Selesai"** — (1) `CalendarKpiStrip` kini pakai `AnimatedNumber` (count-up) yg re-animasi tiap ganti bulan (`replayKey`=kursor bulan), selaras KPI dashboard & sliding periode PNL; angka mentah dianimasikan, format per-jenis (currency/`%`/int). (2) Indikator/display-state `completed` ("Selesai", abu-abu) DIHAPUS dari legenda (`CalendarBoard`), dropdown status (`BookingModal` `EDITABLE_STATUSES`), dan `bookingStatus.ts` (`BookingDisplayState`) — dulu menutupi bahwa booking sudah dibayar (dicek sebelum `payment_status`), padahal "Lunas" (dibayar) lebih informatif dari "Selesai" (tamu check-out). Status DB `completed` tetap valid (tak ada migrasi; 0 baris memakainya) tapi booking `completed` kini render by payment/konfirmasinya. Sebelumnya sehari yang sama (**Fix sisa pembulatan "Pendapatan kamar"** — `calculateBookingMetrics` menghitung `roomRevenue` dari **prorata `total_amount` asli** (`total_amount × malamTerkliping / totalMalam`), bukan `malam × price_per_night`; `price_per_night` disimpan sebagai `round(total_amount/nights)` sehingga dikali balik memunculkan sisa (mis. sewa bulanan 4.4jt/30 malam → 30×146.667 = 4.400.010). Booking penuh-dalam-bulan kini menyumbang `total_amount` eksak, lintas bulan dibagi proporsional. Test baru di `calculateBookingMetrics.test.ts`. Juga hapus teks hint "Klik tanggal kosong…" di atas grid kalender (`CalendarLauncher`). Sebelumnya 05 Juli 2026 (**Kalender = read-model, booking mengalir dari transaksi & omnichannel (migr 118, Issue #33)** — keputusan produk: kalender adalah tampilan owner/investor, BUKAN pintu input booking. Tombol "+ Booking" & klik-buat di grid DIHAPUS (grid booking read-only; klik hanya aktif di mode Harga). Booking masuk dari 2 sumber: (1) transaksi EARN yang di-flag lewat tombol "Masukkan ke kalender" (`AddToCalendarButton` di `TransactionDetailModal`) → `createBookingFromTransaction` bikin booking LUNAS; karena transaksi tak punya tanggal → PENAMPUNGAN (`check_in/check_out` NULL, migr 118) di panel "Perlu tindak lanjut" (`HoldingPanel`) sampai owner isi tanggal; data di-agregat: nama, harga, channel; (2) widget omnichannel `/[slug]` saat calon tamu klik CTA → `POST /api/public/booking-inquiry` bikin booking TENTATIF channel 'website' (tanggal dari widget; follow-up di WhatsApp). Migr 118: `check_in/check_out` nullable + CHECK berpasangan + exclusion di-guard `check_in IS NOT NULL` + channel 'website'. `BookingModal` kini EDIT-ONLY (harga/total/channel terkunci utk booking lunas, tanggal tetap bisa dikoreksi); Lead→Booking (button+modal di `/leads`) dihapus. Data lama: 59 booking estimasi Hillside → penampungan (tanggal di-NULL-kan). Bonus: item katalog yg dipilih di Quick Entry EARN kini chip `meta.catalog_item` (bukan digabung ke deskripsi). Section 27.5 diperbarui, Issue #33. Sebelumnya sehari yang sama (**Fix model kalender: `business_units` menggantikan `catalog_items` sbg unit fisik (migr 117, Issue #32)** — koreksi kesalahan model: catalog item (rate plan/layanan) sebelumnya diperlakukan sbg unit fisik yg dibooking, menyebabkan proteksi double-booking & occupancy salah hitung. Tabel baru `business_units` (properti fisik; `rate_item_id` per-unit); `bookings.unit_id` & `unit_daily_rates.unit_id` menggantikan `catalog_item_id`; `catalog_items.is_bookable_unit`/`ical_import_url` dan `businesses.calendar_rate_item_id` dihapus. Backfill 1 unit default/bisnis akomodasi + link seluruh booking existing. UI: pemilih unit (>1 unit aktif) via `<Tabs>`, board/KPI/rate/BookingModal di-scope per unit; `UnitManagerModal` baru; `BookingModal` tak lagi punya dropdown unit (unit = konteks kalender yg dibuka). AI concierge & halaman publik ikut disesuaikan. Exclusion constraint dikecualikan jg utk `date_estimated=true` (2 booking legacy overlap krn tanggal tebakan, bukan bukti multi-unit). Section 27.5/27.6 ditulis ulang, Issue #32 (Section 19). Sebelumnya sehari yang sama (**Kalender Harga / pricing calendar (migr 116)** — Section 27.6 baru: kalender booking akomodasi kini juga katalog harga per tanggal (mode Harga, pola Airbnb). `businesses.calendar_rate_item_id` = item sumber harga dasar; `unit_daily_rates` = override per tanggal (hapus = kembali default); resolusi override>default di lib murni `src/lib/rates.ts` (`quoteStay` Σ per malam + breakdown, `groupIntoRanges`, `listDatesInRange` + filter hari). UI: harga di tiap sel grid, seleksi rentang → `RateEditorPanel` (input harga + filter hari Jum/Sab utk pola weekend + Reset ke default). 4 konsumen satu sumber kebenaran: BookingModal create auto-total Σ per malam (edit manual = keluar mode otomatis; `total_amount`=Σ eksak masuk ledger), AI concierge quote harga per tanggal (blok prompt baru, override 60 hari), halaman publik `/[slug]` (override dikonversi ke `pricing_rules` widget + default/price_unit dari item sumber — menang atas setting manual omni-channel), dan grid kalender. 9 unit test `tests/unit/rates.test.ts`. Sebelumnya sehari yang sama (**Quick Add tampilkan akun piutang** — `getQuickAddAccounts()` tidak lagi mengecualikan akun piutang/receivable/talangan/advance (dead code `isReceivableOrAdvanceAccount` dihapus); user bisa memilih akun piutang langsung di Quick Entry (counter-account Kas/Bank tetap auto). Akun Hutang Dividen (`is_dividend_payable`) tetap dikecualikan; akun ekuitas prive/dividen owner (mis. 3300/3400) memang tampil karena bukan liabilitas hutang dividen. Section 12.3 diperbarui. Sebelumnya 03 Juli 2026 (**Bug-hunt ronde 2 (Issue #31)** — (1) PRIVASI: hapus riwayat sesi agent kini juga menghapus copy GCP (`deleteSessionMemories()` — ringkasan sesi + embedding) supaya percakapan terhapus tidak muncul lagi via `recall_memory`; (2) POS checkout set `sales_channel: 'offline'`; (3) `skipped` bulk-post kini hanya menghitung draft yang gagal `isPostableDraft` (bukan id non-draft/not-found); (4) banner "Tarik ke kalender" disamakan kriterianya dgn `reconcileStayTransactions` (nights ATAU check_in, exclude settlement); (5) guard SSRF `isSafeFeedUrl()` di sync iCal (wajib https, tolak host lokal/privat); dead code `getUpcomingBookings` dihapus. Lihat Issue #31. Sebelumnya sehari yang sama (**Hardening kalender (Issue #30, migr 115)** — (1) flag `catalog_items.is_bookable_unit` (default TRUE, checkbox form Katalog khusus sektor akomodasi): rate plan/add-on (data real: "Cleaning Service"/"Monthly Rent" Hillside) tidak lagi dihitung sebagai unit di occupancy/RevPAR & dropdown BookingModal — klasifikasi eksplisit via flag, bukan keyword; difilter di CalendarLauncher, `/leads`, backfill. (2) Exclusion constraint `bookings_no_double_booking` (btree_gist, per `catalog_item_id` + `daterange &&`, partial non-eksternal/cancelled/deleted) — backstop DB untuk race yang lolos cek overlap client; 23P01 → pesan ramah di `createBooking`/`updateBooking`. (3) `markBookingPaid` dimitigasi: re-fetch state booking dulu (tolak yang sudah lunas/terhapus) + kompensasi soft-delete transaksi bila penautan gagal (cegah EARN dobel saat retry). Section 27.5 + Issue #30. Sebelumnya sehari yang sama (**Bug-hunt batch fix (Issue #29)** — (1) guard `isPostableDraft()` kini sadar multi-line: row multi-line WAJIB akun header NULL (constraint `transactions_account_rules` migr 036), guard lama memblokir SEMUA draft jurnal multi-line dari posting; kini `is_multi_line=true` cukup `amount>0`, kedua route posting ikut select `is_multi_line`, regression test `tests/unit/isPostableDraft.test.ts`. (2) Save Draft + stok terjual: konversi Persediaan→HPP yang ditunda kini dijalankan saat draft diposting — `convertPendingSoldStock()` di `useTransactions` (single & bulk, sebelum status flip; hanya stok yang masih debit ASSET → idempoten); sebelumnya penjualan bisa diposting tanpa HPP & persediaan tetap di neraca. (3) BookingModal "Tandai Lunas" kini menyimpan nilai form dulu (`onUpdate` return `Booking`) lalu `markBookingPaid(saved)` — sebelumnya ledger mencatat snapshot booking lama & edit hilang diam-diam; guard unit/tanggal/bentrok/total>0. Section 4.3, 13.0, 17.1, 27.5 + Issue #29. Sebelumnya 02 Juli 2026 (**"Save Draft" di Quick Entry + guard posting draft belum lengkap** — tombol "Cancel" di `QuickTransactionForm` diganti "Save Draft" (batal/tutup form kini via tombol X modal): simpan apa yang sudah diisi tanpa memaksa field mandatory (akun boleh kosong), batas bawah tetap `amount>0`; akun kosong → draft single-sided `is_double_entry=false` (kategori placeholder OPEX, nama fallback). Guard baru `isPostableDraft()` (`src/lib/api/server/postableDraft.ts`): draft belum lengkap TIDAK bisa di-post — `/[id]/post` tolak, `/bulk-post` skip (kembalikan `skipped`, toast peringatan). Section 4.3 + 17.1 diperbarui. Sebelumnya 01 Juli 2026 (**Calendar: rekonsiliasi revenue + gating akomodasi (migr 114)** — kalender booking dibatasi **sektor akomodasi** (`isAccommodationSector`, jasa lain lihat placeholder); revenue menginap yang sudah di ledger di-wire ke kalender lewat `reconcileStayTransactions()`/endpoint `/api/calendar/backfill` (link 2-arah `booking.transaction_id`↔`transaction.meta.booking_id`, presisi bila ada `meta.check_in/out`, perkiraan bila hanya `meta.nights` → check-in=tanggal transaksi + `date_estimated` migr 114, ring amber+`~` di kalender, edit→clear; lewati settlement; unit auto hanya bila 1 unit); banner "Tarik ke kalender" bila `countUnlinkedStayTransactions>0`. Section 27.5 diperbarui. Sebelumnya sehari yang sama (**Calendar Booking (migr 113)** — Section 27.5 baru: sistem booking menginap di tab Kalender hub `/calendar` (bisnis jasa akomodasi); tabel `bookings` (unit=`catalog_items`, `nights` GENERATED, `status`/`payment_status`/`channel`, `is_external` blok impor iCal OTA, `transaction_id` link EARN UNIQUE); saat **ditandai Lunas** → `markBookingPaid()` merakit transaksi **EARN multi-line langsung lunas** persis pola `useCashier.checkout()` (resolver akun di-share via `src/lib/accounting/salesCheckout.ts`: Tunai→1100/QRIS→1200, Cr `revenue_account_id`/fallback 4100), `meta.unit_breakdown={price_per_unit:harga/malam, quantity:nights, unit:'malam'}` sbg jembatan "harga rata-rata/malam"; proteksi double-booking `findOverlappingBookings` (rentang beririsan); metrik hospitality `calculateBookingMetrics` (ADR/Occupancy/RevPAR/revenuePerBooking, kliping per bulan) di `CalendarKpiStrip`; month grid `CalendarBoard` (span multi-malam, warna per state `src/lib/bookingStatus.ts`); migr 113 juga tambah `catalog_items.ical_import_url`+`businesses.ical_feed_token` (disiapkan utk iCal sync). Sebelumnya 30 Juni 2026 (**POS Cashier (migr 112)** — Section 27.4 baru: kasir full-screen di tab Cashier hub `/point-of-sales`; checkout merakit transaksi EARN multi-line langsung lunas (`status: 'posted'`) via `createMultiLineTransaction` — kredit pendapatan di-grup per `revenue_account_id`, debit Kas/Bank otomatis by kode (Tunai→1100, QRIS→1200, pola Quick Entry); migr 112 tambah `catalog_items.track_stock`+`stock_qty` (stok opt-in), `businesses.qris_image_url`, RPC `decrement_catalog_stock` (SECURITY DEFINER); customer di-wire ke kelola kontak via nama (`saveContactFromTransaction` tipe `customer`); pembayaran Tunai (kembalian) / QRIS statis upload Cloudinary — bukan payment gateway; MVP tanpa PPN. Sebelumnya 26 Juni 2026 (**Fix DB drift: crash `column a.is_trade_payable does not exist` saat settlement (migr 110)**) — fungsi RPC `settle_transaction` yang TER-DEPLOY di database ditemukan sudah regress (versi lama/rusak, TIDAK cocok dengan repo migr 107): mereferensikan kolom `accounts.is_trade_payable` yang tidak ada (nama benar `is_operating_payable`, migr 085) sehingga SEMUA pelunasan (full & partial) gagal; juga kehilangan pengecekan otorisasi role `business_manager` (regresi keamanan), tidak menulis `meta.settlement_of_transaction_id`, serta logika FX gain/loss & multi-line outstanding. Migr 110 me-`CREATE OR REPLACE` `settle_transaction` PERSIS seperti migr 107 (sumber kebenaran repo) → DB kembali sinkron, crash hilang, otorisasi & FX/multi-line pulih. Lihat Section 19 / Issue #28. Sebelumnya 21 Juni 2026 (**Fix Legacy Partial Settlements missing remaining_amount**) — transaksi legacy partial settlement yang kehilangan `remaining_amount` di `meta` kini memiliki mekanisme fallback otomatis. `getOutstandingAmount` (client) dan `v_outstanding` (server RPC `settle_transaction`) akan menghitung sisa tagihan secara real-time dari total `partial_settlements` jika field `remaining_amount` absen, mencegah overstate settlement pada full settlement. Sebelumnya 12 Juni 2026 (**Batch fix audit 2026-06-11 (Issue #27)** — semua temuan High + ACC-M1/M11 dari `docs/AUDIT_2026-06-11.md` diperbaiki: retur penjualan & reimbursement & pelunasan akrual kini benar di IS (`calculateFinancialSummary`, `extractIncomeStatementLineItems`, `groupTransactionsByMonth` — ACC-H3/H4/H5/H6/M1/M11); konvensi bulan depresiasi disamakan full-month (Neraca = IS, ACC-H7, Section 16.3); payable settlement & AP aging pakai net baris hutang via `getPayableLineAmount`/`getPayableOutstandingAmount` (ACC-H1, Section 22.2); pemilihan akun piutang settlement pakai `isAnyReceivableAccount` bukan ASSET pertama (ACC-H2); migr 102 hardening (SEC-H1/L1/L2: multi-line RPC kembali SECURITY INVOKER + search_path, helper RLS di-pin, cache write manager-only); period-lock + whitelist field di `/api/sync/push` (SEC-M1); allowlist skema URL omni-channel + `safeLinkUrl()` anti stored-XSS (SEC-M2). Lihat Section 19 / Issue #27. Sebelumnya 11 Juni: **Fix settlement piutang multi-line sisi server (Issue #26, migr 100)** — audit menyeluruh 11 Juni 2026 (temuan ACC-C1) menemukan fix Issue #26 sebelumnya hanya di client: RPC server `settle_transaction` (migr 079) masih hitung outstanding dari header `amount` (gross), sementara client kirim net → sync-check menolak pelunasan piutang multi-line (net≠gross), atau over-book di gross bila outstanding NULL. Migr 100 me-`CREATE OR REPLACE` `settle_transaction` (body identik migr 079 kecuali blok `v_outstanding`): multi-line → `SUM(debit-credit)` baris akun piutang dari `journal_lines` (replika `isAnyReceivableAccount()` — SQL↔TS wajib sinkron), partial → `remaining_amount`, single double-entry → header amount; tetap SECURITY INVOKER + search_path. Laporan audit lengkap: `docs/AUDIT_2026-06-11.md`. Section 19 / Issue #26 diperbarui. Sebelumnya 10 Juni: **Katalog Produk/Jasa + Sales Channel field** — Section 27 baru: migr 099 tabel `catalog_items` (master data produk/jasa per bisnis, harga saja, `revenue_account_id` + `sku` disiapkan untuk fase matching); halaman `/catalog` (manager-only, CRUD); `CatalogItemPicker` 2 mode — `single` di Quick Entry (muncul saat akun REVENUE dipilih, isi amount+nama+akun) & `multi` di MultiLineJournalForm (tombol "Tambah dari Katalog" saat EARN → keranjang qty → generate baris Dr penampung kosong + Cr per item ke akun pendapatannya); soft-delete via `deleted_at`; RLS pola `business_contacts`. Juga: field `sales_channel` di `transactions` (migr 097/098, 13 channel: tiktok/tokopedia/shopee/lazada/blibli/airbnb/booking_com/traveloka/instagram/whatsapp/website/offline/other) dengan badge logo di list & detail modal; importer agent auto-set channel; kolom CASH FLOW di list transaksi kini tampilkan akun kas multi-line (akrual non-kas → akun debit terbesar) seperti double-entry. Sebelumnya 09 Juni: **AXION Agent — channel TikTok Shop / Tokopedia + instruksi NL** — Section 26.7 baru: importer CSV ekspor pesanan Seller Center gabungan TikTok+Tokopedia (`tiktokTokopediaParser.ts`); 1 transaksi per order (multi-SKU digabung, rincian di `meta.line_items`), jurnal 2-baris Dr Kas/Bank · Cr Pendapatan = Σ SKU Subtotal After Discount; pendapatan subtotal-net saja (ongkir disubsidi platform → audit di meta, bukan revenue); tanggal Paid Time; filter hanya status Selesai; idempoten via `meta.order_id`; parser tangani BOM/trailing-TAB/quoted-multiline; `resolveMarketplaceAccounts()` (4100 + Kas/Bank); UI channel digabung jadi satu opsi "TikTok Shop / Tokopedia". **Field instruksi tambahan opsional** (`instructionInterpreter.ts`, provider Gemini Vertex + fallback rule-based) menerjemahkan NL → config impor (status posted/draft, **debitMode bank/receivable** = Dr Piutang Usaha bila dana belum cair, channel/date filter, bank hint) — hanya mengatur perilaku, TIDAK mengubah angka. Sebelumnya 06 Juni: **AXION Agent interaktif tanya nominal** — Section 26.6 baru + 26.4/26.5 diperbarui: kalau user ketik transaksi tanpa nominal (mis. "bayar listrik"), AI tidak lagi error tapi balik tanya "Berapa nominalnya?"; `extractTransactionFromText()` kini return 3 status (`complete`/`needs_amount`/`null`), `PARSE_SYSTEM_PROMPT` izinkan `amount:null`; web simpan `pendingTx` + Telegram simpan `pending_transaction{_type:'needs_amount'}`, jawaban nominal berikutnya digabung + bawa `category_hint`; sebelumnya 05 Juni: **AXION Agent ke Telegram** — Section 26.5 diperbarui (tersambung): command `/tanya` analitik (reuse buildFinancialContext + provider chain, non-streaming, toTelegramMarkdown konversi bold); input transaksi Telegram upgrade ke `extractTransactionFromText()` shared helper (`src/lib/ai/parseTransaction.ts`, Gemini→Groq→regex) yang dipakai web & Telegram; fix import file chat `[object Object]` (validateFile return object); sebelumnya: **AXION Agent multi-provider** — Section 26.1b baru: provider abstraction `src/lib/ai/provider.ts` dengan chain Gemini→Groq→rule-based; `generateText`/`streamText` normalisasi format Gemini native vs Groq OpenAI-compatible; system prompt dipusatkan di `src/lib/ai/prompts.ts` (ACCOUNTING_DOMAIN reusable, nuansa klasifikasi VAR/CAPEX/FIN ditingkatkan); UI tampilkan badge model aktif via header X-AI-Model; env `GROQ_API_KEY` ditambah; sebelumnya 05 Juni: **AXION Agent Opsi B (aksi tulis)** — Section 26.4 baru: (1) catat transaksi via natural language di chat (`/api/ai/parse-transaction`, Gemini extract + smartResolveTransaction, fallback parseTransactionMessage), preview DraftCard → simpan; (2) impor XLS/CSV via lampiran chat (parse client-side reuse engine import, ImportPreviewCard → createTransactionsBulk); (3) Smart Import AI-assist di `/transactions` (`/api/ai/smart-import-assist` klasifikasi batch baris low-confidence, badge "AI"); semua fitur AI=enhancement dgn fallback rule-based; sebelumnya 04 Juni: **AXION Agent (AI Assistant)** — Section 26 baru: chatbot keuangan read-only via FAB kanan-bawah (gantikan FAB Quick Entry), `POST /api/ai/chat` streaming Gemini 2.5 Flash Lite, `buildFinancialContext()` di `src/lib/ai/financialContext.ts` inject ringkasan P&L per-bulan + neraca (transaksi mentah TIDAK dikirim ke AI); `computeSummary()` mereplikasi pipeline useIncomeStatement (calculateFinancialSummary → applyDepreciationToSummary) supaya netProfit ikut kurangi depresiasi & match Income Statement; 8 unit test regression di `aiFinancialContext.test.ts`; Telegram belum tersambung tapi context builder sudah reusable; sebelumnya: **OCR Struk → Gemini multimodal** — `scanReceipt()` kini pakai Gemini `gemini-2.5-flash` sebagai provider utama: gambar struk → JSON `OcrParsed` terstruktur langsung (vendor/total/date/category/line_items/charges) tanpa regex; Vision/OCR.space + `parseReceipt()` tetap sebagai fallback bila quota habis/error/API key kosong; `geminiOcr.ts` + `parseGeminiJson()` baru, enrich keyword via fungsi rule-based `parser.ts` agar matcher CoA tetap jalan; `OcrProvider` tambah `'gemini'`; cache `ocr_scan_cache` re-parse per-provider; Section 25.2 diperbarui; sebelumnya: **Fix outstanding piutang multi-line ambil gross bukan net (Issue #26)** — `getOutstandingAmount` kini hitung net debit baris akun receivable via helper baru `getReceivableLineAmount`, bukan header `amount` (gross); settlement OTA tidak lagi overstate kas & overclear piutang; Section 14.2b + Issue #26 ditambahkan; koreksi data historis Hillside Studio (4 settlement gross→net + 1 transaksi pajak Cr Piutang→Cr Bank); **Fix tombol pelunasan hilang setelah edit transaksi multi-line (Issue #25)** — detector `isReceivableTransaction`/`isTradeReceivableTransaction`/`isPayableTransaction` mengecek cabang `is_double_entry` lebih dulu, padahal transaksi multi-line punya `is_double_entry=TRUE` + `debit_account`/`credit_account` NULL (akun ada di `journal_lines`); urutan cabang dibalik → cek `is_multi_line` dulu; Section 14.2 + Issue #25 ditambahkan; regression test `tests/unit/settlementDetection.test.ts`; sebelumnya: **Fix capital double-count di Neraca (Issue #24)** — legacy branch `calculateBalanceSheet` hanya menyuntik `capital_investment` bila ekuitas belum dibukukan dari double-entry/multi-line (`capitalAlreadyBooked`), mencegah aset & ekuitas overstated sebesar modal awal saat data legacy bercampur dengan transaksi "Modal Investasi Awal" otomatis; Section 6.1B + Issue #24 ditambahkan; sebelumnya: **Promosi double-entry → multi-line** — migr 095: `update_multi_line_transaction` kini mengizinkan upgrade transaksi double-entry sederhana menjadi multi-line via tombol "Tambah Baris" di Edit Transaction (set is_multi_line=TRUE + kosongkan debit/credit_account_id); Section 3.2 diperbarui; **AccountDropdown** kini render via portal (createPortal) agar tidak terpotong overflow modal; sebelumnya: **Statement of Changes in Equity (SCE) + Profit-Sharing & Rekonsiliasi Dividen** — migr 094 tambah kolom `profit_share_pct`, `owner_stock_account_id`, `contact_id` di `accounts`; fungsi `calculateStatementOfChangesInEquity`, hook + halaman `/statement-of-changes-in-equity`, export PDF/Excel; header "Equity (Capital)" di Neraca kini clickable ke SCE; Section 23 baru + Section 6.3 diperbarui; menjawab temuan audit MEDIUM "Tidak Ada SOCE"; sebelumnya: **Retained Earnings = auto-calculate; jurnal penutup manual DIHAPUS** — halaman `/closing-entry`, lib `closingEntry.ts`, dan link nav dihapus karena bertabrakan dengan model auto-calculate dan merusak presentasi ekuitas neraca; `calculateBalanceSheet` kini mem-filter `meta.entry_type.id === 'closing_entry'` sebagai pengaman data historis; Period Lock tetap sebagai soft-close; Section 6.4 & Issue #23 diperbarui; sebelumnya: **Template Jurnal Multi-Baris** — migr 093 kolom `journal_lines` JSONB di `transaction_templates`; "Simpan sebagai Template" & "Gunakan Template" kini tersedia di mode multi-baris Journal Entry; memuat template multi-baris mengganti semua baris (tetap editable); Section 12 diperbarui; sebelumnya: **Bank Statement Import — Phase B** — Section 25 dilengkapi dengan CSV/XLSX parser (Indonesian + English number/date format detection, dua format kolom: Debit+Kredit terpisah atau Mutasi+Type), side-by-side matching UI di `/reconciliation` dengan mode toggle Saldo vs Cocokkan Mutasi, hook `useBankTransactions`, API `/api/bank-transactions` + `/match` + `/unmatch` (auto un-reconcile transaksi ledger kalau tidak ada bank line lain ter-link); sebelumnya: **Bank Statement Import & OCR** — migr 092 + Section 25 — upload mutasi PDF/image BCA, pipeline OCR `runOcr()`, dedup hash UNIQUE(account_id, dedup_hash), 2 tabel `bank_statement_imports` + `bank_transactions`; **Invoice dari Transaksi Piutang** — migr 086 + Section 24; audit fix flag `is_trade_receivable` & `is_operating_payable` — migr 085; depresiasi fix; multi-currency — migr 079))))))))))))))

---

## Daftar Isi

1. [Architecture Overview](#1-architecture-overview)
2. [Chart of Accounts (CoA)](#2-chart-of-accounts)
3. [Double-Entry Bookkeeping Engine](#3-double-entry-bookkeeping-engine)
4. [Transaction Lifecycle](#4-transaction-lifecycle)
5. [Financial Calculations](#5-financial-calculations)
6. [Balance Sheet Logic](#6-balance-sheet-logic)
7. [Income Statement Logic](#7-income-statement-logic)
8. [Cash Flow Logic](#8-cash-flow-logic)
9. [General Ledger Logic](#9-general-ledger-logic)
10. [Trial Balance Logic](#10-trial-balance-logic)
11. [Scenario Modeling Logic](#11-scenario-modeling-logic)
12. [Quick Transaction Resolver](#12-quick-transaction-resolver)
13. [Matching Principle & Inventory (COGS)](#13-matching-principle--inventory-cogs)
14. [Receivable Settlement (Pelunasan Piutang)](#14-receivable-settlement-pelunasan-piutang)
15. [Budget & Forecast Logic](#15-budget--forecast-logic)
16. [Depreciation — Straight-Line (PSAK 16 / IAS 16)](#16-depreciation--straight-line-psak-16--ias-16)
17. [Validation Layers](#17-validation-layers)
18. [Category-to-Report Matrix (Cross-Category Summary)](#18-category-to-report-matrix-cross-category-summary)
19. [Audit Findings & Known Issues](#19-audit-findings--known-issues)
20. [Data Flow Diagrams](#20-data-flow-diagrams)
21. [Business Members & Access Control](#21-business-members--access-control)
22. [AR/AP Aging & Repayment History](#22-arap-aging--repayment-history)
23. [Statement of Changes in Equity (SCE) & Rekonsiliasi Dividen](#23-statement-of-changes-in-equity-sce--rekonsiliasi-dividen)

---

## 1. Architecture Overview

```
┌─────────────────────────────────────────────────────────────────┐
│                        UI LAYER                                 │
│  TransactionForm.tsx  │  QuickTransactionForm.tsx  │  Reports   │
└──────────┬────────────┴──────────────┬─────────────┴────┬───────┘
           │                           │                  │
┌──────────▼───────────────────────────▼──────────────────▼────────┐
│                     HOOKS LAYER (src/hooks/)                     │
│                                                                  │
│  ┌────────────────────┐  ┌───────────────────────────────────┐   │
│  │ useReportData.ts   │  │ Specialized Hooks:                │   │
│  │ (base: period,     │  │  ├── useIncomeStatement.ts        │   │
│  │  dates, txns)      │  │  ├── useBalanceSheet.ts           │   │
│  └────────────────────┘  │  ├── useCashFlow.ts               │   │
│                           │  ├── useGeneralLedger.ts          │   │
│                           │  ├── useTrialBalance.ts           │   │
│                           │  └── useScenarioModeling.ts       │   │
│                           └───────────────────────────────────┘   │
└──────────┬───────────────────────────────────────────────────────┘
           │
┌──────────▼───────────────────────────────────────────────────────┐
│                     MODEL LAYER (src/lib/)                       │
│                                                                  │
│  ┌──────────────────────┐  ┌──────────────────────────────────┐  │
│  │ accounting/          │  │ calculations.ts                  │  │
│  │  ├── constants.ts    │  │  ├── calculateFinancialSummary() │  │
│  │  ├── types.ts        │  │  ├── calculateBalanceSheet()     │  │
│  │  ├── validators/     │  │  ├── calculateCashFlow()         │  │
│  │  │   └── tx.ts       │  │  ├── calculateIncomeStatement()  │  │
│  │  └── guidance/       │  │  ├── calculateROI()              │  │
│  │      ├── patterns.ts │  │  └── groupTransactionsByMonth()  │  │
│  │      ├── suggest.ts  │  └──────────────────────────────────┘  │
│  │      └── matching    │                                        │
│  │          Warning.ts  │  ┌──────────────────────────────────┐  │
│  └──────────────────────┘  │ utils/                           │  │
│                            │  ├── transactionHelpers.ts       │  │
│                            │  └── quickTransactionHelper.ts   │  │
│                            └──────────────────────────────────┘  │
└──────────┬───────────────────────────────────────────────────────┘
           │
┌──────────▼───────────────────────────────────────────────────────┐
│                     API LAYER (src/lib/api/)                     │
│  ┌─────────────────────────┐  ┌───────────────────────────────┐  │
│  │ transactions.ts         │  │ accounts.ts                   │  │
│  │  getTransactions()      │  │  getAccounts()                │  │
│  │  createTransaction()    │  │  createAccount()              │  │
│  │  updateTransaction()    │  │  updateAccount()              │  │
│  │  deleteTransaction()    │  │  deleteAccount()              │  │
│  │  createTransactionsBulk │  └───────────────────────────────┘  │
│  └─────────────────────────┘                                     │
└──────────┬───────────────────────────────────────────────────────┘
           │
┌──────────▼───────────────────────────────────────────────────────┐
│                     DATABASE LAYER (Supabase/PostgreSQL)         │
│  ┌───────────────┐  ┌──────────────┐  ┌────────────────────────┐ │
│  │ transactions  │  │ accounts     │  │ audit_logs             │ │
│  │ (debit/credit │  │ (CoA per     │  │ (auto-tracked changes) │ │
│  │  account_id)  │  │  business)   │  │                        │ │
│  └───────────────┘  └──────────────┘  └────────────────────────┘ │
│                                                                  │
│  Constraints: check_different_accounts, RLS, FK to accounts      │
└──────────────────────────────────────────────────────────────────┘
```

**File Map:**

| File | Fungsi |
|------|--------|
| `src/lib/accounting/constants.ts` | Normal balance rules, valid combinations, kode Kas/Bank bawaan (`DEFAULT_CASH_CODE`/`DEFAULT_BANK_CODE` — hanya urutan preferensi) |
| `src/lib/accounting/classification.ts` | Predikat akun: `isCashAccount` (satu-satunya cek kas), `getCashDirection`, `getNetCashChange`, piutang usaha/talangan, hutang operasional |
| `src/lib/accounting/types.ts` | Type definitions untuk validation & guidance |
| `src/lib/accounting/validators/transactionValidator.ts` | Double-entry validation engine |
| `src/lib/accounting/guidance/transactionPatterns.ts` | 15 pola transaksi + keyword detection |
| `src/lib/accounting/guidance/suggestions.ts` | Smart account suggestion service |
| `src/lib/accounting/guidance/matchingPrincipleWarning.ts` | Matching principle (EARN → HPP) warning |
| `src/lib/accounting/guidance/settlement.ts` | Peta strategi pelunasan `SETTLEMENT_KINDS` (piutang/hutang/dividen) + `getSettlementKind` |
| `src/lib/accounting/guidance/settlementCore.ts` | Inti pelunasan bersama: meta lunas/cicilan, `computeOutstanding`, `buildSettlementEntry` |
| `src/lib/accounting/guidance/{receivable,payable,dividend}Settlement.ts` | Aturan per jenis: deteksi, akun yang dilunasi, kategori, jumlah valas |
| `src/lib/accounting/depreciation.ts` | Straight-line depreciation calculator (PSAK 16) |
| `src/lib/calculations.ts` | Semua financial calculations (termasuk budget vs actual) |
| `src/lib/transactionTimeline.ts` | Susunan data Timeline di `/transactions`: bulan → hari, total kas per bulan, keterangan arah uang (§8.2) |
| `src/lib/utils/date.ts` | Tanggal "hari ini": `todayLocal()` di browser, `todayWib()` di server (Issue #59). `toWibDateString()` untuk waktu dari luar, mis. pesanan marketplace |
| `src/lib/import/smartResolver.ts` | Kategori dan akun debit/kredit dari deskripsi: `smartResolveTransaction()`, `resolveForCategory()` bila kategorinya sudah diputuskan, `accountsForCategory()` bila user menggantinya di pratinjau, `postableAccounts()` (§17.5, Issue #62, #65) |
| `src/lib/limits.ts` | Batas yang dipakai layar dan server sekaligus: baris per impor dan nominal per transaksi (§23.1 Import Batch History, Issue #65) |
| `src/lib/import/importAmount.ts` | Pembaca nominal dan kuantitas dari file impor: `parseImportAmount()` (Issue #61) |
| `src/lib/import/importDate.ts` | Pembaca tanggal dari file impor: `parseImportDate()`, `detectDateOrder()` (Issue #60) |
| `src/lib/import/importText.ts` | Pembaca huruf dari CSV dan file teks lain: `decodeImportText()` (Issue #67) |
| `src/lib/utils/transactionHelpers.ts` | Category detection, account filtering |
| `src/lib/utils/quickTransactionHelper.ts` | Single-account to double-entry resolver |
| `src/lib/export.ts` | PDF & Excel export (jsPDF, xlsx) |
| `src/types/index.ts` | Core TypeScript types |
| `src/hooks/useReportData.ts` | Base hook: period, dates, transaction fetching |
| `src/hooks/useIncomeStatement.ts` | Income statement calculations + export |
| `src/hooks/useBalanceSheet.ts` | Balance sheet calculations + export |
| `src/hooks/useCashFlow.ts` | Cash flow calculations + export |
| `src/hooks/useGeneralLedger.ts` | Per-account ledger with running balance |
| `src/hooks/useTrialBalance.ts` | Trial balance (all accounts, debit/credit columns) |
| `src/hooks/useScenarioModeling.ts` | Scenario analysis & financial projections |
| `src/hooks/useBudget.ts` | Budget CRUD, variance analysis, trend projection |
| `src/lib/api/budgets.ts` | Budget data access layer ke Supabase |
| `src/lib/api/fetchAllRows.ts` | Ambil semua baris sebuah query melewati batas 1.000 baris Supabase (Issue #50) |
| `src/lib/api/server/postedTransactions.ts` | Ledger posted lengkap untuk kode server: AXION Agent, tool agent, bot Telegram |
| `mobile/src/lib/ledger.ts` | Ledger lengkap untuk aplikasi mobile; kalkulasinya memakai engine web lewat `mobile/shared/` (Issue #52) |
| `mobile/src/hooks/useTransactions.ts` | Tulis transaksi dari mobile, langsung ke Supabase: `createTransaction()` dengan aturan `POST /api/transactions` (Issue #53) |
| `src/lib/api/server/rateLimit.ts` | Batas pemakaian endpoint publik & AI (§26.10) |
| `src/lib/storage/attachments.ts` | Upload/delete dokumen sumber transaksi |

---

## 2. Chart of Accounts

### 2.1 Struktur 5 Kategori Utama

```
1000 Assets       (Normal Balance: DEBIT)
├── 1100 Cash
├── 1200 Bank
├── 1300 Fixed Assets
└── 1xxx [User-defined sub-accounts]

2000 Liabilities  (Normal Balance: CREDIT)
├── 2100 Loans Payable
└── 2xxx [User-defined sub-accounts]

3000 Equity       (Normal Balance: CREDIT)
├── 3100 Owner's Capital    (is_system: true, default_category: FIN)
└── 3xxx [User-defined sub-accounts]

4000 Revenue      (Normal Balance: CREDIT)
├── 4100 Sales Revenue
├── 4200 FX Gain               (is_system: true, default_category: FIN) — keuntungan selisih kurs terealisasi
└── 4xxx [User-defined sub-accounts]

5000 Expenses     (Normal Balance: DEBIT)
├── 5100 Operating Expenses    (default_category: OPEX)
├── 5200 Variable Cost (COGS)  (default_category: VAR)
├── 5300 Tax Expenses          (default_category: TAX)
├── 5400 FX Loss               (is_system: true, default_category: FIN) — kerugian selisih kurs terealisasi
└── 5xxx [User-defined sub-accounts]
```

**Multi-currency (sejak migrasi 079):** Tiap business punya `base_currency_code` (default `IDR`) — semua laporan keuangan tetap dilaporkan dalam mata uang fungsional ini. Tiap akun, transaksi, dan journal line bisa punya `currency_code` sendiri plus `fx_rate` saat posting. Untuk transaksi non-IDR: `amount` menyimpan nilai fungsional (original_amount × fx_rate), `original_amount` menyimpan nilai sumber. Akun 4200/5400 dipakai oleh RPC `settle_transaction` untuk mencatat realisasi FX gain/loss saat pelunasan piutang/hutang berbeda kurs (lihat §14.7).

### 2.2 Account Code Convention

| Range | Type | Normal Balance |
|-------|------|----------------|
| 1000-1999 | ASSET | DEBIT |
| 2000-2999 | LIABILITY | CREDIT |
| 3000-3999 | EQUITY | CREDIT |
| 4000-4999 | REVENUE | CREDIT |
| 5000-5999 | EXPENSE | DEBIT |

### 2.3 Normal Balance Rules

Definisi di `src/lib/accounting/constants.ts`:

```
ASSET:     Bertambah di DEBIT, Berkurang di CREDIT
LIABILITY: Bertambah di CREDIT, Berkurang di DEBIT
EQUITY:    Bertambah di CREDIT, Berkurang di DEBIT
REVENUE:   Bertambah di CREDIT, Berkurang di DEBIT
EXPENSE:   Bertambah di DEBIT, Berkurang di CREDIT
```

Ini sesuai dengan standar akuntansi (PSAK/IFRS).

### 2.4 Auto-Provisioning

Setiap business baru otomatis mendapat Chart of Accounts lengkap. Flow:
1. Business dibuat → INSERT ke `businesses`
2. User diberi role `business_manager` → INSERT ke `user_business_roles`
3. `create_default_accounts(business_id)` dipanggil via `supabase.rpc()` — function berjalan sebagai `SECURITY DEFINER` (bypass RLS) sehingga dapat INSERT ke `accounts` meski RLS aktif

**Definisi terbaru: `database/migrations/155_restore_fx_default_accounts.sql`.** Sub-akun default beserta flag-nya:

| Kode | Akun | Flag / catatan |
|------|------|----------------|
| 1100 | Cash | `is_cash_equivalent = TRUE` (migr 071) |
| 1200 | Bank | `is_cash_equivalent = TRUE` (migr 071) |
| 1300 | Fixed Assets | `default_category = 'CAPEX'` |
| 2100 | Loans Payable | `default_category = 'FIN'` |
| 3100 | Owner's Capital | `is_stock = TRUE` (migr 074) — denominator ROI & cap table |
| 3200 | Retained Earnings | `is_retained_earnings = TRUE` (migr 047/071) |
| 4100 | Sales Revenue | `default_category = 'EARN'` |
| 4200 | FX Gain | wajib ada — `settle_transaction` melempar error bila hilang (migr 079) |
| 5100 / 5200 / 5300 | Operating Expenses / COGS / Tax | `OPEX` / `VAR` / `TAX` |
| 5400 | FX Loss | wajib ada, sama seperti 4200 |

Fungsi berjalan `SECURITY DEFINER` + `SET search_path = public` dan hanya boleh dipanggil creator/manager bisnis (hardening migr 090).

> ⚠️ **Aturan redefinisi.** Setiap `CREATE OR REPLACE FUNCTION create_default_accounts` wajib berangkat dari definisi live (`SELECT pg_get_functiondef('public.create_default_accounts(uuid)'::regprocedure)`), bukan dari isi file migrasi lama. Migr 085 dan 090 menyalin versi lama sehingga flag dan akun di atas hilang tanpa ketahuan — lihat §19 Issue #43.

Riwayat: `001` (awal) → `013` (fix RLS) → `017` (3100 Owner's Capital + backfill) → `071` (flag kas) → `074` (`is_stock`) → `079` (4200/5400 + backfill) → `085` (flag piutang/hutang usaha; semua FALSE di akun default) → `090` (hardening auth — **regresi**) → `154`–`155` (pemulihan).

**`1500 Persediaan` — provisioning ON DEMAND, sengaja bukan bagian CoA default.** CoA default tidak punya akun persediaan karena dibuat saat setup bisnis, sebelum diketahui apakah bisnisnya akan melacak stok — memberikannya ke semua bisnis (termasuk jasa) hanya mengotori CoA. Migrasi `135_provision_inventory_account.sql` membuatnya hanya untuk bisnis yang **terbukti** melacak stok (punya `catalog_items.track_stock`) tapi belum punya akun ASSET yang terbaca sebagai persediaan (kriteria identik `resolveInventoryAccount`, §13.5). Bisnis baru yang mulai melacak stok belakangan membuat akunnya lewat CoA seperti biasa; form katalog memberi tahu bila belum ada (lihat §13.5).

### 2.5 Account Code Generation (Smart Auto-Code)

File: `src/lib/api/accounts.ts` → `getNextAccountCode()`

Saat user menambah sub-akun, kode di-generate otomatis dengan strategi bertingkat:

```
Strategy 1: Coba kelipatan 100 dalam range parent
  5000 → cek 5100, 5200, 5300, ... 5900
  → Pakai yang pertama belum ada

Strategy 2: Jika semua kelipatan 100 penuh, coba kelipatan 10
  → 5110, 5120, 5130, ...

Strategy 3: Jika semua kelipatan 10 penuh, coba step 1
  → 5111, 5112, 5113, ...

Error: Hanya jika seluruh range 5001-5999 benar-benar penuh
```

**Aturan utama:** Kode sub-akun **harus** berada dalam range 1000-range parent-nya:
- Sub-akun dari `5000 Expenses` → hanya boleh `5001–5999`
- Sub-akun dari `1000 Assets` → hanya boleh `1001–1999`
- dst.

Kapasitas: hingga **999 sub-akun** per parent account.

---

## 3. Double-Entry Bookkeeping Engine

### 3.1 Valid Account Combinations

Didefinisikan di `constants.ts` → `VALID_COMBINATIONS`:

| # | Debit | Credit | Deskripsi | Contoh |
|---|-------|--------|-----------|--------|
| 1 | ASSET | REVENUE | Terima pendapatan | Bayaran sewa masuk ke bank |
| 2 | ASSET | EQUITY | Suntik modal | Pemilik setor modal ke kas |
| 3 | ASSET | LIABILITY | Terima pinjaman | Pencairan KPR ke bank |
| 4 | EXPENSE | ASSET | Bayar beban | Bayar gaji dari bank |
| 5 | ASSET | ASSET | Transfer antar aset | Beli peralatan dgn kas |
| 6 | LIABILITY | ASSET | Bayar hutang | Bayar cicilan KPR |
| 7 | EQUITY | ASSET | Penarikan prive | Ambil uang pribadi |
| 8 | REVENUE | ASSET | Retur pendapatan | Kembalikan uang sewa |
| 9 | ASSET | EXPENSE | Penggantian biaya | Terima klaim asuransi |
| 10 | LIABILITY | EQUITY | Konversi hutang | Hutang jadi modal |
| 11 | EXPENSE | LIABILITY | Beban terutang (accrued expense) | Beban listrik belum dibayar |
| 12 | LIABILITY | REVENUE | Realisasi pendapatan dimuka | Pengakuan sewa diterima dimuka |
| 13 | LIABILITY | LIABILITY | Reklasifikasi hutang | Hutang jk. panjang → jk. pendek |
| 14 | REVENUE | LIABILITY | Pendapatan diterima dimuka | Terima deposit sewa di muka |

### 3.2 Multi-line Journal Entry

Selain simple 2-line (1 debit + 1 credit), sistem mendukung **compound/multi-line journal entries** (N debit + M credit lines, total debit = total credit).

**Database:**
- Tabel `journal_lines` (FK → `transactions.id`, ON DELETE CASCADE):
  - `account_id` (FK → accounts), `debit_amount`, `credit_amount`, `description`, `sort_order`
  - Constraint `journal_line_one_side_nonzero`: tepat satu sisi harus > 0 per baris
  - Constraint trigger `trg_check_journal_balance` (DEFERRABLE INITIALLY DEFERRED): total debit = total credit per transaction_id, minimal 2 baris (tolerance 0.01)
- Kolom `transactions.is_multi_line` (boolean, default false)

**Validasi (Zod):**
- `journalLineSchema`: satu sisi non-zero per baris
- `createMultiLineTransactionSchema`: min 2 baris, total debit = total kredit (tolerance < 0.01), total > 0

**Kalkulasi:**
- Semua fungsi di `calculations.ts` (`calculateFinancialSummary`, `calculateBalanceSheet`, `calculateCashFlow`, `calculateOpeningBalance`, `groupTransactionsByMonth`, `extractIncomeStatementLineItems`) membedakan 2 jalur:
  1. `is_multi_line=true` → iterasi `journal_lines[]`, classify per baris berdasar `account.account_type`
  2. `is_double_entry=true` → logik existing (debit_account / credit_account)
- Transaksi **tanpa jurnal** (keduanya false — draft "Simpan Draft" yang akunnya belum dilengkapi) **diabaikan** oleh semua fungsi di atas (`hasJournal`). Jalur ketiga "legacy" (kategori + heuristik kata kunci) dihapus 11 Des 2026 — lihat §19 Issue #46.

**Income statement (multi-line):**
- REVENUE credit lines → `totalEarn`
- EXPENSE debit lines → `totalOpex`/`totalVar`/`totalTax` (by `default_category`)
- FIN + EXPENSE debit → `totalInterest`

**Balance sheet (multi-line):**
- Setiap baris di-proses independen: debit ASSET → +totalAssets, credit EQUITY → +totalEquityCredit, dst.

**Cash flow (multi-line):**
- Cari baris kas (`isCashAccount`: ASSET + flag `is_cash_equivalent`), hitung net (debit − credit)
- Klasifikasi bucket via `transaction.category` (operating/investing/financing)

**UI:**
- Tombol "Multi-Baris" di halaman transaksi → `MultiLineJournalForm.tsx` (tabel dinamis, validasi seimbang real-time).
- **Embedded multi-line di Penjualan, Pengeluaran & Terima Pinjaman:** Di halaman Journal Entry (`journal-entry/page.tsx`), entry type "Penjualan", "Pengeluaran", dan "Terima Pinjaman" memiliki tombol "+ Tambah Baris" yang mengubah form single-line menjadi tabel multi-line (N debit + M credit). Baris pertama di-prefill dari state single-line. Account filtering diterapkan per entry type:
  - Penjualan: debit → ASSET atau EXPENSE (untuk komisi OTA, biaya bank, diskon penjualan yang dikurangkan dari pendapatan bruto — sesuai PSAK/IFRS gross revenue recording), kredit → REVENUE saja
  - Pengeluaran: debit → EXPENSE atau ASSET, kredit → ASSET atau LIABILITY
  - Terima Pinjaman: debit → ASSET atau EXPENSE (biaya layanan, admin fee, provisi), kredit → LIABILITY saja
- Saat disimpan dalam mode multi-line, data dikirim via `createMultiLineTransaction()` (`is_multi_line: true`). Mode single-line tetap menggunakan `createTransaction()` (`is_double_entry: true`).

**Atomic create/update (sejak migrasi 082):** Header transaksi dan baris `journal_lines` sekarang disimpan dalam satu RPC server-side (`create_multi_line_transaction(p_header JSONB, p_lines JSONB)` dan `update_multi_line_transaction(...)`). Sebelumnya API route melakukan INSERT header + INSERT lines sebagai dua request terpisah — jika request kedua gagal, transaksi tertinggal tanpa lines. Route handler `/api/transactions` dan `/api/transactions/[id]/multi-line` sekarang memanggil RPC ini sehingga seluruh mutasi bersifat all-or-nothing. RPC juga memvalidasi: total debit ≈ total kredit (tolerance 0.01), minimal 2 baris, semua akun milik business yang sama, dan tepat satu sisi non-zero per baris.

**Promosi double-entry → multi-line (sejak migrasi 095):** Transaksi double-entry sederhana yang sudah tersimpan dapat **di-upgrade** menjadi multi-line lewat tombol "Tambah Baris" di Edit Transaction. Di frontend (`transactions/page.tsx > handleConvertToMultiLine`), dua akun debit/kredit existing di-konversi otomatis menjadi 2 baris awal `journal_lines`, lalu modal beralih ke `MultiLineJournalForm`. Saat disimpan, `update_multi_line_transaction` mendeteksi `is_multi_line=false` + `p_lines` disediakan sebagai **promosi**: meng-set `is_multi_line=TRUE`, `is_double_entry=TRUE`, dan **mengosongkan** `debit_account_id`/`credit_account_id` (NULL) agar memenuhi constraint `transactions_account_rules` (multi-line wajib NULL pada kedua kolom akun single-line). Konversi bersifat satu arah (tidak ada downgrade kembali ke single-line).

### 3.3 Prinsip Accounting Equation

Setiap transaksi double-entry dan multi-line **harus** menjaga:

```
Assets = Liabilities + Equity + (Revenue - Expenses)
```

Sistem memvalidasi ini di `useBalanceSheet.ts` dengan tolerance `< 0.01`.

### 3.4 Kombinasi yang DITOLAK

Semua kombinasi di luar 14 valid combinations akan ditolak oleh `TransactionValidator`. Contoh yang tidak valid:
- `EXPENSE → REVENUE` (tidak ada artinya secara akuntansi)
- `EXPENSE → EQUITY` (tidak ada artinya)
- `REVENUE → EQUITY` (closing entry — tidak didukung; retained earnings auto-calculate, lihat Section 6.4)
- `EQUITY → EXPENSE` (closing entry — tidak didukung; retained earnings auto-calculate, lihat Section 6.4)

---

## 4. Transaction Lifecycle

### 4.1 Tiga Mode Input

**Mode 1: Full Double-Entry (TransactionForm.tsx)**
```
User memilih:
  1. Nama transaksi
  2. Tanggal
  3. Jumlah
  4. Akun Debit  (manual pick)
  5. Akun Kredit (manual pick)
  6. Kategori    (auto-detected atau manual)
```
Akun debit & kredit **wajib** di semua mode `TransactionForm` (`in`, `out`, `full`). Input akun teks bebas "format lama" di mode `full` dihapus 11 Des 2026 (Issue #46) — draft dari form itu tidak pernah bisa di-posting.

**Mode 2: Quick Transaction (QuickTransactionForm.tsx)**
```
User memilih:
  1. Nama transaksi
  2. Tanggal
  3. Jumlah
  4. Satu akun kategori (e.g. "Sales Revenue")

System auto-resolves:
  → Counter-account = default Cash/Bank
  → Debit/Credit side berdasarkan account type
  → Category dari default_category atau type detection
```

**Mode 3: Multi-line Journal Entry (MultiLineJournalForm.tsx)**
```
User memilih:
  1. Nama / referensi jurnal
  2. Tanggal
  3. Kategori (manual)
  4. N baris jurnal, masing-masing:
     - Akun
     - Debit ATAU Kredit (satu sisi per baris)
     - Keterangan baris (opsional)

Validasi:
  → Total debit HARUS = total kredit
  → Minimal 2 baris
  → Amount header = sum debit lines
  → is_multi_line = true, is_double_entry = false
```

### 4.2 Flow: Quick Transaction Resolution

```
User picks "Sales Revenue (4100)"
         │
         ▼
resolveDebitCredit()
  → REVENUE type → money IN
  → Debit: Bank (1200)    ← cash account
  → Credit: Sales Revenue  ← selected account
         │
         ▼
detectCategory(debitCode="1200", creditCode="4100")
  → creditAccount.default_category = "EARN" ← Priority 1
  → Fallback: ASSET debit + REVENUE credit = "EARN"
         │
         ▼
ResolvedTransaction {
  debit_account_id: bank.id,
  credit_account_id: salesRevenue.id,
  category: "EARN",
  is_double_entry: true
}
```

### 4.3 Transaction Status (Draft/Posted)

Setiap transaksi memiliki field `status`:
- **`draft`** (default saat create): Transaksi tersimpan tapi **tidak masuk kalkulasi** laporan keuangan manapun
- **`posted`**: Transaksi aktif dan **masuk semua kalkulasi** (Income Statement, Balance Sheet, Cash Flow, Budget vs Actual, dll)
- Field `posted_at` menyimpan timestamp kapan transaksi di-posting (NULL saat masih draft)

**Semua hook laporan dan dashboard hanya memproses transaksi `posted`:**

```typescript
// useReportData.ts & useDashboard.ts
const transactions = useMemo(
  () => allTransactions.filter((t) => t.status === 'posted'),
  [allTransactions]
);
```

**Workflow:**
1. User buat transaksi → status `draft` (default)
2. User review dan posting → `postTransaction(id)` → `POST /api/transactions/[id]/post` (hanya dari `draft`, wajib `isPostableDraft`)
3. Bulk posting via `postTransactionsBulk()` → `POST /api/transactions/bulk-post` (draft belum lengkap di-skip)

**Kunci edit transaksi `posted` (migr 153, 28 Nov 2026):**

Transaksi yang sudah `posted` normalnya **tidak bisa diedit** (pesan: "Transaksi yang sudah di-posting tidak dapat diedit") — koreksi dilakukan dengan hapus & buat ulang. Satu-satunya perubahan yang selalu lolos adalah status-only `draft → posted`. Pengecualian:

| Siapa | Edit transaksi `posted` | Menembus period lock (§17.1.1) |
|---|---|---|
| Superadmin (`profiles.default_role`; di RPC: `user_business_roles.role='superadmin'`) | ✅ | ✅ |
| Creator bisnis (`businesses.created_by = user`) | ✅ | ❌ |
| Business manager lain | ❌ | ❌ |

- Creator sengaja **tidak** menembus period lock: kunci periode adalah keputusan tutup buku bisnis itu sendiri, dan creator bisa membukanya lewat `PeriodLockManager` bila memang perlu mengoreksi periode tertutup.
- Privilege ini **bukan** pengganti akses tulis — `canManageBusiness()` tetap wajib. Creator yang role-nya investor tetap 403.
- Ditegakkan di tiga titik yang harus selalu sinkron: helper `getTransactionEditPrivileges()` (`src/lib/supabase-server.ts`) yang dipakai `PUT /api/transactions/[id]` dan `PATCH /api/transactions/[id]/multi-line`, plus RPC `update_multi_line_transaction` (cek `v_is_creator`, migr 153). UI tidak memblokir tombol Edit untuk transaksi posted — penolakan datang dari server.

**"Save Draft" (Quick Entry) — draft belum lengkap:**
- Tombol **Save Draft** di `QuickTransactionForm` (menggantikan "Cancel"; batal/tutup form via tombol X modal) menyimpan apa yang sudah diisi **tanpa memaksa field mandatory** — akun boleh kosong. Tujuannya: user sudah mulai mengisi tapi mau melanjutkan nanti.
- Batas bawah tetap `amount > 0` (CHECK constraint DB + arti "sudah diisi"). Bila akun sudah dipilih & valid, tetap di-resolve jadi double-entry lengkap (`resolveQuickTransaction`); bila belum, disimpan sebagai **draft single-sided** (`is_double_entry=false`, `debit/credit_account_id` NULL, kategori placeholder `OPEX`, nama fallback `'Draft transaksi'`).
- **Guard posting:** draft belum lengkap **TIDAK bisa di-post**. `isPostableDraft()` (`src/lib/api/server/postableDraft.ts`) mensyaratkan `amount > 0` + `is_double_entry = true` + `debit_account_id` & `credit_account_id` terisi dan berbeda (flag ikut disyaratkan sejak Issue #46: tanpa flag, laporan tidak membaca akunnya sama sekali). Diberlakukan di route `POST /api/transactions/[id]/post` (tolak dgn pesan) dan `POST /api/transactions/bulk-post` (draft belum lengkap di-**skip**, bukan menggagalkan seluruh batch; jumlah `skipped` dikembalikan & ditampilkan sbg toast peringatan).
- **Invariant "posted ⇒ jurnal lengkap" (Issue #46):** `satisfiesPostedJournal(tx)` = `status !== 'posted' || isPostableDraft(tx)`, dengan pesan tunggal `INCOMPLETE_DRAFT_MESSAGE`. Ditegakkan di: skema `createTransactionSchema` & `bulkCreateTransactionsSchema` (error di field `status`), `PUT /api/transactions/[id]` dan update `sync/push` (dicek pada baris hasil patch `{ ...existing, ...patch }` — berlaku juga untuk superadmin), `/post`, bulk-post. Bot Telegram dengan status default `posted` menyimpan **draft** bila akun debit/kredit tidak terdeteksi, plus catatan ke user (`resolveBotStatus`).
- **Pengecualian multi-line (Issue #29):** row multi-line WAJIB `debit/credit_account_id` NULL (constraint `transactions_account_rules`, migr 036 — akunnya di `journal_lines`), jadi guard **tidak** mensyaratkan akun header untuk `is_multi_line=true`; cukup `amount > 0` (keseimbangan lines sudah divalidasi RPC saat create/update). Kedua route posting ikut men-select `is_multi_line`. Regression test: `tests/unit/isPostableDraft.test.ts`.
- **Stok terjual di draft (Issue #29):** Save Draft **menunda** konversi Persediaan→HPP (draft tidak boleh menyentuh ledger) tapi tetap menyimpan `meta.sold_stock_ids`. Konversi tertunda dijalankan saat draft **diposting** — `convertPendingSoldStock()` di `useTransactions` (single & bulk post), SEBELUM status flip; hanya draft yang lolos precheck `isPostableDraft` dan hanya stok yang masih debit akun ASSET (belum terkonversi) yang diupdate, jadi idempoten terhadap jalur submit penuh yang sudah konversi saat create. Lihat Section 13.0.

**UI:**
- Badge "DRAFT" ditampilkan di `TransactionList` untuk transaksi draft
- `TransactionDetailModal` menampilkan tombol "Post" jika status draft
- `useTransactions` menyediakan `draftCount` untuk badge counter

### 4.4 Flow: Full Transaction Lifecycle

```
                    ┌──────────────┐
                    │  User Input  │
                    └──────┬───────┘
                           │
              ┌────────────▼────────────┐
              │  Client-side Validation  │
              │  (TransactionValidator)  │
              │  • Amount > 0            │
              │  • Different accounts    │
              │  • Valid combination     │
              │  • Normal balance warns  │
              └────────────┬────────────┘
                           │
              ┌────────────▼────────────┐
              │  API: createTransaction  │
              │  (src/lib/api/)         │
              │  • Double-entry rules    │
              │  • Auth check            │
              │  • Account ownership     │
              └────────────┬────────────┘
                           │
              ┌────────────▼────────────┐
              │  Database INSERT         │
              │  • FK to accounts        │
              │  • check_different_accts │
              │  • set_created_by trigger│
              │  • Audit log trigger     │
              └────────────┬────────────┘
                           │
              ┌────────────▼────────────┐
              │  Reports Recalculated   │
              │  (client-side, on fetch)│
              └─────────────────────────┘
```

### 4.5 Audit Trail: `created_by` Enforcement

Sejak migrasi `080_ensure_created_by_transactions.sql` (19 Mei 2026), tabel `transactions` punya trigger `BEFORE INSERT set_created_by()` yang otomatis mengisi `created_by := auth.uid()` jika request datang dari context terautentikasi. Service-role insert tetap diizinkan dengan NOTICE (untuk jalur import/seed yang tidak punya `auth.uid()`). Backfill 937 transaksi lama dengan `created_by IS NULL` ke business manager dijalankan dalam migrasi yang sama. Jika populasi pasca-backfill bersih, constraint `NOT NULL` di-attach.

API route `/api/transactions` juga secara eksplisit mengisi `created_by` sebagai defense-in-depth, sehingga trigger jadi fail-safe untuk jalur lain (RPC, import bulk).

### 4.6 Multi-Currency Fields

Setiap baris transaksi membawa field FX (default IDR 1:1 untuk transaksi domestik):

| Field | Lokasi | Deskripsi |
|-------|--------|-----------|
| `businesses.base_currency_code` | header bisnis | Mata uang fungsional/pelaporan (default `IDR`) |
| `accounts.currency_code` | per akun | Mata uang denominasi akun (kas USD, piutang USD, dll) |
| `transactions.currency_code` | per transaksi | Mata uang sumber transaksi |
| `transactions.original_amount` | per transaksi | Nilai dalam currency sumber |
| `transactions.amount` | per transaksi | Nilai fungsional (= `original_amount × fx_rate`) — semua kalkulasi laporan pakai field ini |
| `transactions.fx_rate` | per transaksi | Kurs saat posting |
| `transactions.fx_rate_date` | per transaksi | Tanggal kurs yang diambil |
| `transactions.fx_gain_loss_amount` | per transaksi | Realisasi gain/loss FX (>0 gain, <0 loss) — diisi RPC `settle_transaction` |
| `journal_lines.currency_code` & `fx_rate` | per baris | Mirror field untuk konsistensi compound entries |

**Transaksi multi-line berdenominasi asing** (mis. trade crypto di exchange
yang di-settle dalam USDT) punya tiga aturan yang mudah keliru:

1. `amount` = **total sisi debit** (diisi route `PATCH /api/transactions/[id]/multi-line`
   dari `journal_lines`), bukan hasil `original_amount × fx_rate`. Angka FX
   header hanya dinormalisasi (`normalizeCurrencyFields`), tidak menimpa
   `amount` — jadi selisih pembulatan rupiah antar-baris tidak pernah membuat
   jurnal jadi tak balance.
2. `journal_lines` ditulis dalam **mata uang fungsional (IDR)**; field FX
   per-baris cuma mirror (ditulis, belum pernah dibaca UI mana pun). Kurs asli
   tiap kaki ditaruh di `journal_lines.description` supaya jejaknya tetap ada.
3. `meta.unit_breakdown.price_per_unit` dirender `TransactionDetailModal`
   memakai `transaction.currency_code`. Untuk transaksi USD, harga per unit
   WAJIB diisi dalam USD (mis. 77.500 USDT/BTC), bukan rupiah — kalau tidak,
   angka rupiah akan tampil berlabel `US$`.

Constraint DB: `currency_code ~ '^[A-Z]{3}$'`, `fx_rate > 0`. Helper di `src/lib/currency.ts` (`SUPPORTED_CURRENCIES`, `normalizeCurrencyFields`, `calculateBaseAmount`, `formatMoney`) dan `src/hooks/useFxRate.ts` (auto-fetch kurs ke `/api/market/fx` dengan cache 5 menit).

---

## 5. Financial Calculations

### 5.1 Category System

Setiap transaksi punya `category` field:

| Category | Arti | Accounting Nature |
|----------|-------|-------------------|
| EARN | Revenue / Pendapatan | Credit to Revenue |
| OPEX | Operating Expense | Debit to Expense |
| VAR | Variable Cost (COGS) | Debit to Expense |
| CAPEX | Capital Expenditure | Debit to Asset (Fixed) |
| TAX | Tax Expense | Debit to Expense |
| FIN | Financing | Debit/Credit to Liability/Equity |

### 5.2 Category Auto-Detection

Logic di `transactionHelpers.ts` → `detectCategory()`:

```
Priority 1: Non-cash account's default_category (akun kas dilewati — isCashAccount)
Priority 2: Other account's default_category (fallback)
Priority 3: Account type-based detection:
  ASSET←REVENUE      = EARN
  ASSET←LIABILITY    = FIN  (loan received)
  ASSET←EQUITY       = FIN  (capital injection)
  EXPENSE→ASSET      = OPEX (default expense)
  ASSET→ASSET        = CAPEX (asset purchase, unless default_category set)
  EQUITY→ASSET       = FIN  (owner withdrawal)
  LIABILITY→ASSET    = FIN  (loan payment)
  EXPENSE→LIABILITY  = OPEX (accrued expense)
  LIABILITY→REVENUE  = EARN (unearned revenue recognized)
  REVENUE→LIABILITY  = EARN (deferred revenue received)
  LIABILITY→LIABILITY = FIN  (liability reclassification)
  Fallback           = OPEX
```

Form mobile memakai fungsi yang sama, tetapi mengabaikan hasil `OPEX` bila tidak ada akun beban. Itu nilai fallback untuk pasangan yang tidak dikenal (mis. EQUITY→LIABILITY saat deklarasi dividen), dan `OPEX` akan menghitungnya sebagai beban di Laba Rugi.

### 5.3 Financial Summary

`calculateFinancialSummary()` di `calculations.ts`:

```
grossProfit    = totalEarn - totalVar
netProfit      = totalEarn - totalOpex - totalVar - totalTax - totalInterest - totalDepreciation
```

**PENTING — FIN vs Interest distinction:**
- `totalFin`: Semua transaksi FIN (termasuk equity/liability movements). Digunakan di Cash Flow.
- `totalInterest`: Hanya FIN yang debit ke EXPENSE account (bunga/biaya keuangan). Digunakan di Income Statement & Net Profit.
  - Double-entry: FIN di mana `debit_account.account_type === 'EXPENSE'`
  - Multi-line: baris debit EXPENSE (selain akun pajak) pada transaksi berkategori FIN
  - Transaksi tanpa jurnal tidak dihitung sama sekali (`hasJournal`, Issue #46)

CAPEX tidak masuk net profit karena bukan expense (beli aset). CAPEX hanya muncul di Cash Flow Statement (investing activities).

**Guard tipe akun pada jalur single double-entry** (audit 2026-06-11 — ACC-H3/H4 + ACC-M1):

| Kategori | Bentuk jurnal | Perlakuan |
|----------|---------------|-----------|
| EARN, Cr REVENUE | Dr Kas/Piutang / Cr Pendapatan | `totalEarn += amount` |
| EARN, Cr non-REVENUE, Dr REVENUE | Retur penjualan (Dr Pendapatan / Cr Kas) | **`totalEarn -= amount`** (contra-revenue) |
| EARN, Cr non-REVENUE lainnya | Settlement piutang (Dr Kas / Cr Piutang) | skip (bukan revenue) |
| OPEX/TAX, Cr EXPENSE | Reimbursement / restitusi (Dr Kas / Cr Beban) | **dikurangkan** dari bucket beban (contra-expense) |
| OPEX/TAX, Dr LIABILITY | Pelunasan beban/pajak akrual (Dr Hutang / Cr Kas) | skip — beban sudah diakui saat akrual |
| OPEX, Dr EXPENSE | Normal/akrual | tambah ke bucket sesuai `resolveExpenseSection()` |

Guard yang sama diterapkan di `extractIncomeStatementLineItems()` (drill-down per akun) —
retur penjualan tampil sebagai baris negatif di akun pendapatan, reimbursement sebagai baris
negatif di akun beban yang dikredit.

**Depresiasi di Dashboard P&L card:** `app/(dashboard)/dashboard/page.tsx` menghitung depresiasi periode (via `calculateDepreciationSummary()` + `applyDepreciationToSummary()`) berdasarkan rentang year/month filter yang aktif, sehingga KPI "PROFIT/LOSS" menampilkan Net Income yang konsisten dengan halaman Income Statement. Periode mengikuti filter: Yearly = 1 Jan – 31 Des, Monthly = 1 – akhir bulan terpilih.

### 5.4 Monthly Grouping

`groupTransactionsByMonth()` mengelompokkan transaksi per bulan dan menghitung per-month:
- earn, opex, var, capex, tax, fin, interest, netProfit
- Interest mengikuti logic yang sama (hanya FIN expense)
- Digunakan oleh Scenario Modeling untuk proyeksi

Sejak audit 2026-06-11 (ACC-H5/H6/M11), fungsi ini **memirror penuh guard
`calculateFinancialSummary`**:
- EARN single double-entry: settlement piutang di-skip, retur penjualan = contra-revenue
  (sebelumnya pelunasan piutang double-count revenue di chart vs IS)
- Baris bunga FIN multi-line masuk **hanya** ke `interest` (else-branch), tidak lagi
  additive ke opex/var/tax — netProfit bulanan tidak lagi mengurangkan beban bunga 2×
- Split COGS/OPEX baris beban multi-line pakai `resolveExpenseSection()` (hormati
  override `income_statement_section`), bukan `default_category` mentah
- OPEX/TAX: reimbursement dikurangkan, pelunasan akrual di-skip (sama dengan 5.3)

### 5.5 ROI & Invested Capital

#### Formula

```
ROI (%)                 = (netProfit / grossInvestedCapital) × 100
remainingCapitalROI (%) = (netProfit / remainingInvestedCapital) × 100
```

Formula sesuai praktik akuntansi standar (Return on Investment). `netProfit` di sini adalah akumulasi all-time, bukan per-period, dan **sudah dikurangi penyusutan**. Sumbernya satu fungsi, `calculateRoiSummary()`, dipakai dashboard web dan mobile:

```
netProfit = calculateFinancialSummary(transaksi sejak mulai).netProfit − penyusutan sejak mulai
mulai     = business.operations_start_date, atau transaksi pertama bila kosong
```

Tanpa `operations_start_date`, penyusutannya = akumulasi penyusutan di Neraca, sehingga laba di ROI = laba ditahan di Neraca sebelum dikurangi prive/dividen.

#### Invested Capital (`calculateInvestedCapital()`)

```
grossInvestedCapital     = sum kredit ke akun EQUITY ber-flag is_stock=true + fallbackContribution
ownerWithdrawals         = sum debit ke akun EQUITY ber-flag is_stock=true ATAU is_dividend=true
remainingInvestedCapital = max(0, grossInvestedCapital - ownerWithdrawals)
```

**Kenapa `is_stock` muncul di sisi withdrawal?**
Prive/penarikan owner bisa dijurnal dua cara yang sama-sama valid:
- `Dr 3100 Modal Owner (is_stock) / Cr Kas` — langsung kurangi akun modal disetor
- `Dr 3200 Prive (is_dividend) / Cr Kas` — pakai akun kontra ekuitas terpisah

Kode membedakan injeksi vs penarikan **bukan dari flag akun**, melainkan dari **sisi entry**: posting kredit (`getPostings`) untuk injeksi, posting debit untuk withdrawal — berlaku sama untuk double-entry maupun multi-line.

#### Fallback `business.capital_investment`

Untuk bisnis lama yang setup capital sebelum sistem double-entry, nilai `businesses.capital_investment` dipakai sebagai fallback. Sistem mendeteksi transaksi "Modal Awal" (nama/deskripsi mengandung "modal investasi awal", "modal awal", "owner capital", "owner's capital") dengan amount yang match — jika ditemukan, fallback **tidak** ditambahkan agar tidak double-count.

#### Tampilan Dashboard

Card ROI di `app/(dashboard)/dashboard/page.tsx` menampilkan:
1. **ROI utama** — % atas `grossInvestedCapital`
2. **Remaining ROI** (jika ada withdrawal) — % atas `remainingInvestedCapital`
3. **Konteks periode** — "Sejak {bulan tahun} · {n} bulan" dihitung dari tanggal transaksi paling awal **atau** dari `business.operations_start_date` jika di-set

Konteks periode wajib agar pembaca tidak salah interpretasi: ROI 50% dalam 3 bulan jauh berbeda dari ROI 50% dalam 5 tahun. Annualized ROI belum diimplementasi.

#### Operating ROI vs Holding-Period Return (`operations_start_date`)

Migrasi `076_add_operations_start_date.sql` menambah kolom `businesses.operations_start_date DATE NULL`. Field ini diatur manager via inline date picker di `/businesses/[id]/config`.

- **Jika `operations_start_date IS NULL`** → ROI dihitung dari tanggal transaksi paling awal (holding-period return). Cocok untuk bisnis yang langsung beroperasi sejak hari pertama.
- **Jika `operations_start_date` di-set** → ROI mode **operating ROI**: dashboard hanya menghitung net profit dari transaksi dengan `date >= operations_start_date`, dan penyusutan hanya sejak bulan itu. Harga perolehan asetnya tetap dari semua transaksi, karena aset biasanya dibeli sebelum mulai operasi. Label periode juga berubah menjadi "Sejak {operations_start_date} · {n} bulan".

Motivasi: untuk bisnis seperti property/Hillside Studio yang membeli aset berbulan-bulan sebelum mulai menyewa, holding-period return akan terlihat negatif sepanjang fase konstruksi karena ada CAPEX & OPEX tanpa revenue. Operating ROI memberikan denominator periode yang relevan dengan masa operasi aktif. Invested capital (numerator denominator) tetap dihitung kumulatif dari semua transaksi modal (termasuk yang sebelum operasi mulai).

#### Catatan ROI periodik

Tidak ada helper ROI bulanan (`calculateAverageMonthlyROI` dihapus 11 Des 2026 karena tidak pernah dipakai). Bila dibutuhkan: rata-rata sederhana = `roi / months`; annualized compound = `(1 + roi/100)^(12/months) - 1`.

### 5.6 Asal Angka Kartu KPI (popup dashboard)

Empat kartu KPI di `/dashboard` bisa diklik. Kartunya berputar jadi popup yang menunjukkan dari mana angkanya. Logikanya di [`src/lib/dashboardBreakdown.ts`](../src/lib/dashboardBreakdown.ts), tampilannya di `src/components/dashboard/KpiBreakdown.tsx`.

| Kartu | Langkah yang ditampilkan | Sumber |
|-------|--------------------------|--------|
| Laba/Rugi | Pendapatan − HPP − Beban Operasional − Penyusutan − Beban Pembiayaan − Pajak | `FinancialSummary` yang sama dengan kartunya |
| Saldo Kas | Pembiayaan + Investasi + Operasional sejak transaksi pertama, lalu saldo per rekening | `calculateCashFlow(semua transaksi)` + `calculateAccountBalances(isCashAccount)` |
| Pendapatan | Per akun pendapatan; kalau hanya ada satu akun, per nama di transaksinya | `extractIncomeStatementLineItems().revenue` |
| ROI | Laba (setelah penyusutan) ÷ modal ditanam, digambar sebagai 100 kotak | `calculateRoiSummary()` + `calculateInvestedCapital()` (§5.5) |

**Invarian:** jumlah langkah = angka di kartu. Modul ini tidak punya rumus sendiri; kalau rumus di `calculations.ts` berubah, popup ikut berubah. Dijaga `tests/unit/dashboardBreakdown.test.ts`.

Dua hal yang sengaja disebutkan di popup karena bisa membingungkan:

- **Modal yang hanya diisi di pengaturan bisnis** menambah saldo kas tanpa transaksi (fallback di `calculateBalanceSheet`, §6). Ditampilkan sebagai langkah "Modal awal", dan di daftar rekening sebagai "Belum dicatat di rekening mana pun".
- **"N transaksi masuk"** di kartu Pendapatan menghitung semua transaksi berkategori EARN, termasuk pelunasan piutang yang tidak menambah pendapatan. Selisihnya disebut di popup.

---

## 6. Balance Sheet Logic

> **Titik Waktu (asOfDate), Bukan Period Range**
> Balance Sheet menggunakan `asOfDate` (titik waktu tunggal), bukan `startDate`/`endDate` range.
> Semua transaksi berstatus `posted` dengan tanggal ≤ `asOfDate` diikutsertakan dalam kalkulasi (kumulatif).
> Ini sesuai PSAK/IFRS: Balance Sheet selalu mencerminkan posisi kumulatif pada tanggal tertentu.
> Default `asOfDate` = hari ini. Dikelola oleh `useBalanceSheet.ts` secara independen (tidak inherit dari `useReportData`).

### 6.1 Dual-Mode Processing

`calculateBalanceSheet()` hanya memproses transaksi berjurnal (double-entry & multi-line);
transaksi tanpa jurnal diabaikan (`hasJournal`, Issue #46).

**Double-Entry & Multi-line** — satu jalur lewat `getPostings(t)`

`getPostings(t)` (privat di `calculations.ts`) menyeragamkan bentuk jurnal menjadi
daftar `{ account, debit, credit }`: multi-line → setiap `journal_line` yang punya akun;
double-entry → `[Dr debit_account, Cr credit_account]` sebesar `amount`; tanpa jurnal → `[]`.
Helper yang sama dipakai `buildFixedAssetCostMap`, `calculateInvestedCapital`,
`calculateCapTable`, `accumulateStockMovements`, dan `accumulateDividendsByOwner`.
```
Untuk setiap posting, net = debit − credit:
  ASSET     → classifyAsset(acc, net) → cash/inventory/receivables/fixed/other
  LIABILITY → totalLiabilities −= net   (debit mengurangi, kredit menambah hutang)
  EQUITY    → totalEquityCredit += credit (suntik modal)
              debit akun is_stock          → totalStockDebit (tarik modal, kurangi CAPITAL)
              debit akun ekuitas lainnya   → totalNonStockEquityDebit (prive/dividen, kurangi RE)
  REVENUE   → totalRevenue −= net        (kredit menambah, debit = retur)
  EXPENSE   → totalExpenses += net       (debit menambah, kredit = koreksi)
```

> **Single capital injection (Issue #24).** `capital_investment` boleh masuk neraca **sekali saja**, dan sejak jalur legacy dihapus (Issue #46) satu-satunya jalannya adalah fallback di Section 6.3: dipakai hanya bila belum ada pergerakan ekuitas sama sekali dari jurnal (`totalEquityCredit`, `totalStockDebit`, `totalNonStockEquityDebit` semuanya 0) dan tidak ada transaksi multi-line. Bisnis baru otomatis membukukan "Modal Investasi Awal" (Dr Kas / Cr Ekuitas), jadi fallback ini praktis hanya untuk bisnis tanpa jurnal modal.

### 6.2 Asset Classification (Double-Entry)

Untuk double-entry transactions, asset di-classify berdasarkan:
- **Cash**: `isCashAccount(acc)` — ASSET dengan flag `is_cash_equivalent = TRUE`. Tanpa fallback kode sejak 11 Des 2026 (Issue #43): akun 1100/1200 tanpa flag (mis. "1100 Current Assets" di CoA custom) masuk Other Current Assets
- **Fixed Assets**: `default_category === 'CAPEX'`
- **Inventory**: `default_category === 'VAR'`
- **Receivables**: `default_category === 'EARN'`
- **Other Current Assets**: Semua ASSET lainnya

### 6.3 Equity Tracking

```
totalEquityCredit        = sum of credit movements to EQUITY accounts (suntik modal)
totalStockDebit          = sum of debit movements dari akun is_stock (tarik modal owner)
totalNonStockEquityDebit = sum of debit movements dari akun is_dividend + equity biasa (prive/dividen)
netEquityMovements       = totalEquityCredit - totalStockDebit
```

> **Split debit ekuitas (fix tie-out SCE, 11 Juli 2026).** Debit ke akun EQUITY dipecah dua
> bucket agar konsisten dengan cap table (`calculateCapTable`) yang dipakai Balance Sheet & SCE:
> - **Debit akun `is_stock`** (tarik modal / pengembalian setoran owner) → mengurangi **CAPITAL**
>   (`netEquityMovements`), sama seperti cap table `net = credit − debit`.
> - **Debit akun `is_dividend` + equity biasa** (prive/dividen, distribusi laba) → mengurangi
>   **RETAINED EARNINGS** (Section 6.4).
>
> Sebelumnya SEMUA debit ekuitas masuk `totalEquityDebit` dan mengurangi retained earnings,
> sementara SCE cap table juga mengurangkan debit akun stock dari kolom modal → tarik modal akun
> stock **dihitung dua kali** di SCE (`sceClosingEquity` lebih rendah dari equity neraca) sehingga
> tie-out gagal. Lihat Section 19. **`totalEquity` nilainya tidak berubah** oleh split ini —
> tarik modal hanya pindah dari garis RE ke garis Capital.

`equity.capital` yang dilaporkan = **net** (`totalEquityCredit − totalStockDebit`) supaya header
"Paid-in Capital" di neraca = Σ baris per-pemilik dari cap table (yang juga net).

Fallback: Jika tidak ada pergerakan ekuitas dari jurnal (double-entry maupun multi-line), tidak ada transaksi multi-line, DAN `capital_investment > 0`, gunakan `capital_investment` dari business settings.

#### Cap Table (Kepemilikan Dinamis)

Fungsi `calculateCapTable(transactions): CapTable` di `src/lib/calculations.ts` membangun **cap table dinamis** dari saldo akun EQUITY ber-flag `is_stock=true`.

```
Untuk setiap akun stock:
  net_kontribusi = sum(credit) - sum(debit)   // net karena penarikan kembali setoran (rare) ikut menyesuaikan

percentage = net_kontribusi / totalContributed × 100
```

Multi-line aware: iterasi `journal_lines` jika `is_multi_line=true`, fallback ke `debit_account`/`credit_account` untuk simple double-entry. Akun ber-flag `is_dividend=true` **sengaja tidak dihitung** — itu distribusi laba, bukan modal disetor.

**Konsumen:**
- **Balance Sheet** (`/balance-sheet`): breakdown per pemilik dengan kolom % di section Ekuitas. Header "Equity (Capital)" clickable → drill-down ke `/statement-of-changes-in-equity`.
- **Dashboard** (`CapTableWidget`): widget di samping AR Tracker, layout 2/3 + 1/3.
- **Statement of Changes in Equity** (`/statement-of-changes-in-equity`): saldo modal per pemilik + rekonsiliasi dividen (Section 23).

> **Catatan: % modal ≠ hak atas laba.** Cap table di atas adalah **% modal disetur**. Sejak migr 094, akun `is_stock` punya kolom `profit_share_pct` (hak atas laba, lepas dari modal) dan `contact_id` (link ke `business_contacts`). Akun `is_dividend` punya `owner_stock_account_id` (menunjuk akun stock pemiliknya). Dipakai SCE — lihat Section 23.

### 6.4 Retained Earnings (Auto-Calculate / Soft Close)

```
netIncome        = totalRevenue - totalExpenses - accumulatedDepreciation
retainedEarnings = netIncome - totalNonStockEquityDebit   // hanya prive/dividen, BUKAN tarik modal
totalEquity      = netEquityMovements + retainedEarnings
```

> **Tarik modal (debit akun `is_stock`) TIDAK mengurangi retained earnings** — itu pengembalian
> modal, dikurangkan dari CAPITAL (Section 6.3). Hanya prive/dividen (akun `is_dividend`) dan
> debit ke akun equity biasa yang mengurangi RE. (Fix tie-out SCE 11 Juli 2026, Section 19.)

> Depreciation dihitung on-the-fly (Section 16), bukan dari jurnal.
> Harus dikurangkan dari retained earnings agar sisi Equity turun seimbang
> dengan sisi Assets yang sudah menggunakan nilai buku (cost - depreciation).

**Model retained earnings = AUTO-CALCULATE, bukan jurnal penutup manual.**
Mengikuti pola QuickBooks/Xero/Wave: sistem menurunkan retained earnings
langsung dari akumulasi (revenue − expense), TIDAK membaca saldo akun "Laba
Ditahan" di CoA. Konsekuensinya:

- Akun Laba Ditahan (`is_retained_earnings` / kode 3200) **tidak diperlukan**
  agar neraca benar. Flag tersebut kini vestigial.
- **Closing entry / jurnal penutup manual DIHAPUS** (per 31 Mei 2026). Halaman
  `/closing-entry` dan `src/lib/accounting/closingEntry.ts` dihapus karena
  bertabrakan dengan model auto-calculate (lihat Section 19).
- `calculateBalanceSheet` **mem-filter** transaksi ber-`meta.entry_type.id ===
  'closing_entry'` di awal fungsi. Ini pengaman agar data closing entry historis
  (yang terlanjur dibuat sebelum fitur dihapus) tidak men-nol-kan revenue/expense
  dan salah-mengklasifikasi laba ke pos Modal/Prive.
- "Close period" yang valid = **Period Lock** (`businesses.closed_until_date`),
  yaitu soft-close: mengunci transaksi lama dari edit/hapus TANPA memindahkan
  saldo apa pun.

### 6.5 Balance Check

```typescript
// Di useBalanceSheet.ts
isBalanced = |totalAssets - (totalLiabilities + totalEquity)| < 0.01
```

### 6.6 Rincian per Akun (Kas & Bank, Liabilitas) — 3 Des 2026

`calculateBalanceSheet` hanya mengembalikan agregat (`assets.cash`,
`liabilities.loans`). Pemilik usaha tidak bisa menjawab "uang saya di rekening
mana?", dan seluruh liabilitas tampil sebagai satu baris berlabel "Pinjaman" —
termasuk hutang usaha & hutang pajak yang bukan pinjaman.

`calculateAccountBalances(transactions, predicate)` di `src/lib/calculations.ts`
menghitung saldo per akun yang lolos `predicate`:

```
Sumber: transaksi double-entry + baris multi-line; jurnal penutup diabaikan
        (aturan sama dengan calculateBalanceSheet). Transaksi tanpa jurnal tidak
        punya akun → tidak ikut.
Saldo:  ASSET/EXPENSE = Σdebit − Σkredit ; lainnya = Σkredit − Σdebit
Output: akun bersaldo ≠ 0, urut account_code (numeric)
```

Rincian kas memakai `isCashAccount` (`accounting/classification.ts`) — predikat yang
sama dengan cabang kas di `classifyAsset`, sehingga **Σ rincian kas
= `assets.cash`** dan **Σ rincian liabilitas = `totalLiabilities`** (diuji di
`tests/unit/calculateAccountBalances.test.ts`).

`useBalanceSheet` mengekspos `cashBreakdown` & `liabilityBreakdown` (dari
transaksi kumulatif s/d `asOfDate`). Di halaman Neraca:
- Baris "Kas & Bank" bisa dibuka → satu baris per rekening; terbuka otomatis via
  `/balance-sheet?focus=cash` (tujuan klik kartu Saldo Kas di dashboard).
- Liabilitas ditampilkan per akun (nama akun asli). Fallback satu baris
  berlabel "Kewajiban" bila rinciannya kosong (mis. masih memakai payload cache DB).
- Setiap baris rincian menaut ke `/general-ledger?account=<id>`.

Struktur `BalanceSheetData` & payload cache **tidak berubah** — rincian dihitung
di sisi klien saja, jadi cache lama tetap kompatibel.

---

## 7. Income Statement Logic

### 7.1 Struktur Income Statement (PSAK/IFRS Compliant)

```
Revenue (EARN)
─ Variable Costs / COGS (VAR)
─────────────────────────
= Gross Profit
─ Operating Expenses (OPEX)
─────────────────────────
= EBITDA  (Earnings Before Interest, Tax, Depreciation & Amortization)
─ Beban Penyusutan (totalDepreciation, PSAK 16 straight-line)
─────────────────────────
= Operating Income
─ Financing Costs (totalInterest, bukan totalFin)
─────────────────────────
= EBT (Earnings Before Tax)
─ Tax (TAX)
─────────────────────────
= Net Income
```

**EBITDA & ebitdaMargin** dihitung di `calculateIncomeStatementMetrics()` (`src/lib/calculations.ts`):

```
ebitda       = grossProfit - totalOpex
ebitdaMargin = totalEarn > 0 ? (ebitda / totalEarn) × 100 : 0
```

Kotak EBITDA muncul di halaman Income Statement di antara OPEX dan Beban Penyusutan; hanya ditampilkan kalau ada depreciation (kalau tidak, EBITDA == Operating Income jadi redundant). Juga muncul di waterfall summary di left panel.

**PENTING:** Financing Costs hanya menampilkan `totalInterest` (FIN yang debit EXPENSE account), bukan semua FIN. FIN yang menyentuh LIABILITY/EQUITY (loan received, capital injection, loan repayment) TIDAK masuk income statement.

CAPEX tidak muncul langsung di income statement. Namun, aset tetap yang memiliki setting depreciation akan memunculkan **Beban Penyusutan** di income statement (lihat Section 16). CAPEX tetap muncul di Cash Flow Statement (investing activities).

### 7.2 Margin Calculations

```
Gross Margin     = (grossProfit / totalEarn) × 100
Operating Margin = (operatingIncome / totalEarn) × 100
Net Margin       = (netProfit / totalEarn) × 100
```

### 7.3 Per-Account Breakdown (Multi-line Aware)

Income Statement menampilkan breakdown **per akun** di setiap section, bukan per transaksi. Ini penting karena satu transaksi multi-line bisa mengandung baris di beberapa section sekaligus (misalnya transaksi EARN yang juga mengandung debit ke akun beban/EXPENSE).

**Fungsi utama:** `extractIncomeStatementLineItems()` di `src/lib/calculations.ts`

Untuk setiap transaksi:
- **Multi-line (`is_multi_line`)**: Iterasi `journal_lines`, klasifikasi per line berdasarkan `account.account_type` dan `account.default_category`
- **Simple double-entry**: Klasifikasi berdasarkan `category` + `debit_account` / `credit_account`

**Output**: `IncomeStatementLineItems` — object berisi array `AccountLineItem[]` per section:
- `revenue`: Credit ke REVENUE account (debit ke REVENUE = contra-revenue)
- `cogs`: Debit ke EXPENSE account dengan `default_category === 'VAR'`
- `opex`: Debit ke EXPENSE account (bukan VAR, TAX, atau FIN interest)
- `tax`: Debit ke EXPENSE account dengan `default_category === 'TAX'`
- `interest`: Debit ke EXPENSE account dari transaksi `category === 'FIN'`

Setiap `AccountLineItem` berisi: `accountId`, `accountCode`, `accountName`, `total`, `transactions[]` (source untuk drill-down).

**Contoh:** Transaksi EARN multi-line:
```
Dr 1200 Bank          Rp 628.355  ← ASSET, tidak masuk income statement
Dr 5900 Komisi Platform Rp 21.645  ← EXPENSE → opex
Cr 4200 Short-term Rent Rp 650.000 ← REVENUE → revenue
```
Di income statement, akun 4200 muncul di Revenue section dan akun 5900 muncul di OPEX section.

### 7.4 Period Filtering

Income Statement menggunakan `filterTransactionsByDateRange()` → menunjukkan transaksi **dalam** periode tertentu (bukan kumulatif).

### 7.5 Export

- PDF via `jsPDF` + `jspdf-autotable` — menggunakan `lineItems` untuk breakdown per akun
- Excel via `xlsx` library

### 7.6 User Override: Income Statement Section

User dapat override klasifikasi default COGS vs OPEX per akun expense melalui Config Modal di halaman Income Statement (icon `Settings2` di header panel kanan).

**Kolom DB:** `accounts.income_statement_section` — TEXT, nullable
- `'cost_of_revenue'` → paksa masuk Cost of Revenue
- `'operating_expense'` → paksa masuk Operating Expenses
- `NULL` → pakai default logic (`default_category === 'VAR'` → COGS, else OPEX)

**Helper:** `resolveExpenseSection(account)` di `src/lib/calculations.ts` — dipanggil oleh:
- `calculateFinancialSummary()` — saat akumulasi `totalVar` vs `totalOpex`
- `extractIncomeStatementLineItems()` — saat routing line item ke `cogs` vs `opex` map

**Scope:** Hanya berlaku untuk EXPENSE account non-TAX. TAX dan FIN interest tidak ikut override (punya section terpisah).

**Migration:** `046_add_income_statement_section.sql`

**Komponen UI:** `src/components/reports/IncomeStatementConfigModal.tsx` — 3-panel (COGS | Detail+Controls | OpEx), klik akun → tombol pindah section + reset-to-default. Save via `bulkUpdateIncomeStatementSection()` di `src/lib/api/accounts.ts`.

---

## 8. Cash Flow Logic

### 8.1 Cash Flow Calculation

Cash flow melacak pergerakan kas nyata dari transaksi berjurnal (double-entry & multi-line). Transaksi tanpa jurnal diabaikan, baik di periode laporan maupun di saldo awal (`hasJournal`, Issue #46); fallback kategori untuk legacy dihapus.

**A. Double-Entry Transactions** — Track actual cash movement:
```
Cash detection: isCashAccount(acc) di accounting/classification.ts —
  ASSET && is_cash_equivalent = TRUE (flag DB, sejak migration 071).
  Predikat yang SAMA dipakai Neraca (classifyAsset), rincian kas, rekonsiliasi,
  Quick Entry, kontak, POS, dan agent. Tanpa fallback kode 1100/1200 (Issue #43);
  bisnis baru mendapat flag dari create_default_accounts() (dipulihkan migr 154).
  Caller wajib memuat akun lengkap (accounts(*)): select parsial tanpa
  is_cash_equivalent membuat semua akun terbaca non-kas (Issue #44).

Untuk setiap transaksi yang menyentuh akun kas/setara kas (flag is_cash_equivalent):

Cash MASUK (debit cash):
  Counter = REVENUE/EXPENSE              → Operating  (+amount)
  Counter = ASSET, trade receivable      → Operating  (+amount)  ← IAS 7.14
  Counter = ASSET, advance/talangan      → Financing  (+amount)
  Counter = ASSET, lainnya               → Investing  (+amount)
  Counter = LIABILITY, operating         → Operating  (+amount)  ← IAS 7.14
  Counter = LIABILITY, lainnya           → Financing  (+amount)
  Counter = EQUITY                       → Financing  (+amount)

Cash KELUAR (credit cash):
  Counter = REVENUE/EXPENSE              → Operating  (-amount)
  Counter = ASSET, trade receivable      → Operating  (-amount)  ← IAS 7.14
  Counter = ASSET, advance/talangan      → Financing  (-amount)
  Counter = ASSET, lainnya               → Investing  (-amount)
  Counter = LIABILITY, operating         → Operating  (-amount)  ← IAS 7.14
  Counter = LIABILITY, lainnya           → Financing  (-amount)
  Counter = EQUITY                       → Financing  (-amount)

Transaksi non-cash (tidak menyentuh akun is_cash_equivalent) → diabaikan
Bank transfer (kedua sisi cash) → net zero, diabaikan
```

**Sub-classification per IAS 7 / PSAK 2:**

Sentralisasi di `src/lib/accounting/classification.ts`. Strategi: **flag-first
dengan heuristic fallback** (sejak migration 085).

Counter ASSET dianggap **trade receivable** (→ Operating) jika:
1. `accounts.is_trade_receivable === TRUE` (DB flag — di-backfill saat migration 085, atau di-set user lewat toggle di AccountForm), ATAU
2. (Fallback heuristic) `default_category === 'EARN'`, ATAU `account_name`
   mengandung salah satu: "piutang usaha", "piutang dagang", "piutang pelanggan",
   "trade receivable", "account(s) receivable"
   — tapi BUKAN talangan/advance.

Counter ASSET dianggap **advance/talangan** (→ Financing) jika:
- TIDAK trade receivable (per aturan di atas), DAN
- `account_name` mengandung "talangan"/"advance", ATAU `default_category === 'FIN'`

Semua ASSET lainnya (fixed asset, inventory, dll) → **Investing**.

Counter LIABILITY dianggap **operating payable** (→ Operating) jika:
1. `accounts.is_operating_payable === TRUE` (DB flag — di-backfill saat migration 085, atau di-set user lewat toggle di AccountForm), ATAU
2. (Fallback heuristic) `default_category` ∈ `{'OPEX','VAR','TAX'}`, ATAU
   `account_name` mengandung "hutang usaha", "utang usaha", "hutang dagang",
   "trade payable", "account(s) payable", atau "accrued"
   — tapi BUKAN pinjaman bank (`default_category='FIN'` + nama
   "pinjaman"/"loan"/"kredit bank"/"hutang bank").

Semua LIABILITY lainnya (pinjaman bank, hutang jangka panjang) → **Financing**.

Counter EQUITY → selalu **Financing** (tidak ada sub-classification).

> **Catatan flag-first**: Untuk bisnis yang memakai nama akun non-standar
> (mis. "Tagihan Pelanggan", "Outstanding Bills"), heuristic fallback tidak
> akan match. User wajib mengaktifkan toggle "Akun Piutang Usaha" /
> "Akun Hutang Operasional" di AccountForm agar klasifikasi Cash Flow benar.

**Hasil akhir:**
```
Net Cash Flow = Operating + Investing + Financing
Opening Balance = sum of ALL net cash movements before startDate
Closing Balance = Opening + Net Cash Flow
```

> **Opening Balance** dihitung dari seluruh transaksi yang menyentuh akun kas/bank
> (`isCashAccount`) **sebelum** periode laporan — bukan hanya dari `capital_investment`.
>
> Logika:
> - Double-entry: Dr Kas = +amount, Cr Kas = -amount (termasuk modal, revenue, OPEX, CAPEX, dll)
> - Multi-line: Σ (debit − kredit) baris yang menyentuh akun kas
> - Jika tidak ada transaksi **berjurnal** sebelum periode → fallback ke `capital_investment` dari business settings (draft tanpa jurnal tidak menghalangi fallback ini)
>
> Ini memastikan opening balance benar untuk multi-period/multi-year reporting.

### 8.2 Uang Masuk/Keluar di Timeline Transaksi

`/transactions` punya dua tampilan: daftar dan Timeline. Judul tiap bulan di Timeline memuat uang masuk dan uang keluar bulan itu, dijumlah `buildTimeline()` ([`src/lib/transactionTimeline.ts`](../src/lib/transactionTimeline.ts)) dari `getNetCashChange()` (`accounting/classification.ts`).

| Transaksi | Ikut dijumlah |
|-----------|---------------|
| Menyentuh kas/bank | Ya, sebesar kas yang berpindah. Bukan `amount`: penjualan OTA Rp1,2 jt yang dipotong komisi Rp200 rb dihitung Rp1 jt |
| Penjualan atau beban yang belum dibayar | Tidak. Baru dihitung di tanggal transaksi pelunasannya, jadi tidak pernah dua kali |
| Pindah antar rekening kas sendiri | Tidak |
| Draft | Tidak |

**Invarian:** uang masuk − uang keluar = `calculateCashFlow().netCashFlow` untuk transaksi yang sama. Dijaga `tests/unit/transactionTimeline.test.ts`.

- **`getNetCashChange` untuk menjumlah, `getCashDirection` untuk tanda +/− satu baris.** Keduanya berbeda di satu kasus: double-entry Dr Bank / Cr Kas terbaca `'in'` oleh `getCashDirection` (sudut pandang rekening yang didebit, dipakai rekonsiliasi), tapi perubahan kas bersihnya nol.
- Timeline memakai daftar penuh (`getTransactions`), bukan halaman 50 baris: potongan halaman bisa membelah satu hari dan membuat total bulan tidak lengkap. Filternya `matchesTransactionFilters()`, cermin sisi klien dari filter di `getTransactionsPaginated()`. **Ubah salah satu = ubah keduanya**; tesnya membandingkan hasil keduanya.
- Saat filter aktif, total bulan mengikuti transaksi yang tersaring.
- **Panah di kolom Arus Kas pada tampilan daftar memakai `isInflowRow()`**, yang membaca `getNetCashChange()`: setoran modal dan pinjaman yang diterima tampil masuk ke rekeningnya. Kategori hanya dipakai bila kas tidak berubah (penjualan atau beban yang belum dibayar, pindah antar rekening sendiri, draft tanpa akun).

---

## 9. General Ledger Logic

### 9.1 Overview

File: `src/hooks/useGeneralLedger.ts`

General Ledger (Buku Besar) menampilkan per-account ledger dengan running balance. Hanya memproses transaksi berjurnal (double-entry & multi-line) dari `useReportData`, yaitu transaksi posted.

### 9.2 Transaction Index (Performance Optimization)

`buildTransactionIndex(transactions)` — pre-build index O(n) single pass:

```
Input:  Transaction[]
Output: Map<accountId, Transaction[]>

Single pass:
  - Multi-line: push ke index[account_id] untuk setiap journal line
  - Tanpa jurnal (is_double_entry = false, bukan multi-line) → dilewati
  - Double-entry: push ke index[debit_account_id] dan index[credit_account_id]

Benefit: calculateAccountLedger() melakukan O(1) lookup per akun
         alih-alih O(n) filter berulang untuk setiap akun
```

Digunakan di `useGeneralLedger` dan `useTrialBalance`.

### 9.3 Account Ledger Calculation

`calculateAccountLedger(account, transactions, txIndex?)`:

```
1. Jika txIndex diberikan: O(1) lookup dari pre-built index + deduplicate
   Jika tidak: fallback filter O(n) (backward compat)

2. Sort ascending by date, then by created_at

3. Untuk setiap transaksi:
   - Tentukan apakah account ini di sisi debit atau credit
   - Hitung running balance berdasarkan normal balance rule:
     DEBIT-normal (ASSET, EXPENSE):  balance += debit - credit
     CREDIT-normal (LIABILITY, EQUITY, REVENUE): balance += credit - debit

4. Return: entries[], totalDebits, totalCredits, closingBalance
```

### 9.4 Account Filtering

- Hanya sub-accounts (parent_account_id != null) yang ditampilkan
- Filter berdasarkan account type: ALL, ASSET, LIABILITY, EQUITY, REVENUE, EXPENSE
- allLedgers: Summary semua accounts yang di-filter

### 9.5 Transaksi Tanpa Jurnal

Buku Besar hanya menerima transaksi posted (`useReportData`), dan sejak Issue #46 setiap transaksi posted wajib berjurnal. Karena itu tidak ada lagi "transaksi lama" yang perlu dihitung: `legacyCount` dan peringatan di UI (yang menyebut transaksi itu "tetap dihitung di laporan keuangan", padahal sejak #46 tidak) dihapus 11 Desember 2026. Draft yang akunnya belum lengkap baru muncul di Buku Besar setelah dilengkapi dan diposting.

---

## 10. Trial Balance Logic

### 10.1 Overview

File: `src/hooks/useTrialBalance.ts`

Trial Balance (Neraca Saldo) menampilkan semua accounts dengan saldo debit/credit. Menggunakan `calculateAccountLedger()` dari General Ledger.

### 10.2 Calculation

```
Untuk setiap active sub-account:
  1. Hitung ledger via calculateAccountLedger()
  2. Skip jika tidak ada entries (account tidak aktif dalam periode)
  3. Tempatkan closing balance di kolom yang sesuai:

     Normal Balance = DEBIT:
       closingBalance ≥ 0 → debitBalance = closingBalance
       closingBalance < 0 → creditBalance = |closingBalance|  (contra account)

     Normal Balance = CREDIT:
       closingBalance ≥ 0 → creditBalance = closingBalance
       closingBalance < 0 → debitBalance = |closingBalance|  (contra account)

  4. totalDebits = sum of all debitBalance
     totalCredits = sum of all creditBalance
     isBalanced = |totalDebits - totalCredits| < 0.01
```

### 10.3 Sorting

Rows di-sort berdasarkan account_code secara ascending (1100, 1200, ..., 5100, 5200, ...).

---

## 11. Scenario Modeling Logic

### 11.1 Overview

File: `src/hooks/useScenarioModeling.ts`

Scenario Modeling memungkinkan simulasi perubahan asumsi keuangan terhadap baseline aktual.

### 11.2 Baseline

Baseline dihitung dari transaksi aktual dalam periode yang dipilih, **termasuk depreciation** (sama seperti Income Statement):

```
baseSummary    = calculateFinancialSummary(filteredTransactions)
periodDeprec   = calculateDepreciationSummary(accounts, costs, endDate, startDate).periodDepreciation
summary        = applyDepreciationToSummary(baseSummary, periodDeprec)
metrics        = calculateIncomeStatementMetrics(summary)

baseline = {
  revenue:         summary.totalEarn,
  cogs:            summary.totalVar,
  grossProfit:     summary.grossProfit,
  opex:            summary.totalOpex,
  depreciation:    periodDeprec,              ← NEW
  operatingIncome: metrics.operatingIncome,   (sudah include depreciation)
  interest:        summary.totalInterest,
  ebt:             metrics.ebt,
  tax:             summary.totalTax,
  netIncome:       summary.netProfit,
  + margins (gross, operating, net)
}
```

### 11.3 Scenario Assumptions

Setiap skenario memiliki 5 parameter asumsi:

| Parameter | Deskripsi | Satuan |
|-----------|-----------|--------|
| revenueGrowth | Perubahan revenue | % |
| cogsGrowth | Perubahan COGS | % |
| opexGrowth | Perubahan OpEx | % |
| taxRate | Tax rate sebagai % dari EBT | % (0 = gunakan aktual) |
| interestGrowth | Perubahan interest | % |

### 11.4 Scenario Calculation

```
applyScenario(baseline, assumptions):
  revenue         = baseline.revenue × (1 + revenueGrowth/100)
  cogs            = baseline.cogs × (1 + cogsGrowth/100)
  grossProfit     = revenue - cogs
  opex            = baseline.opex × (1 + opexGrowth/100)
  depreciation    = baseline.depreciation            ← FIXED, tidak kena growth
  operatingIncome = grossProfit - opex - depreciation
  interest        = baseline.interest × (1 + interestGrowth/100)
  ebt             = operatingIncome - interest
  tax             = taxRate > 0 ? max(0, ebt × taxRate/100) : baseline.tax
  netIncome       = ebt - tax
```

> **Depreciation tetap konstan** di semua skenario karena bergantung pada aset
> yang sudah dimiliki, bukan proyeksi revenue/expense.

### 11.5 Pre-configured Scenarios

| Skenario | Revenue | COGS | OpEx | Tax | Interest |
|----------|---------|------|------|-----|----------|
| **Optimistic** | +20% | +10% | +5% | 0% | 0% |
| **Pessimistic** | -10% | +15% | +10% | 0% | +5% |
| **Custom** | User-defined | User-defined | User-defined | User-defined | User-defined |

Semua parameter dapat di-adjust via slider (-50% to +50%).

### 11.6 Financial Projections

Proyeksi bulanan berdasarkan rata-rata performa historis:

```
avgRevenue = sum(monthly revenue) / jumlah bulan
avgNet     = sum(monthly net profit) / jumlah bulan

Untuk setiap bulan proyeksi (i = 1..N):
  growthFactor     = (1 + revenueGrowth/100/12)^i
  projectedRevenue = avgRevenue × growthFactor
  projectedNet     = avgNet × growthFactor
  cumulativeNet   += projectedNet
```

Periode proyeksi: 3, 6, atau 12 bulan ke depan.

---

## 12. Quick Transaction Resolver

### 12.1 Bagaimana Sistem Menentukan Debit/Credit

File: `src/lib/utils/quickTransactionHelper.ts`

```
User memilih SATU akun, system menentukan sisi:

Money OUT (Debit Selected, Credit Cash):
  • EXPENSE accounts          → Bayar beban
  • EQUITY "prive"/"drawing"/"dividen" → Penarikan pemilik
  • ASSET non-cash (bukan isCashAccount) → Beli aset

Money IN (Debit Cash, Credit Selected):
  • REVENUE accounts          → Terima pendapatan
  • LIABILITY accounts        → Terima pinjaman
  • EQUITY (non-prive)        → Suntik modal
```

### 12.2 Default Cash Account Selection

```
Filter: sub-akun aktif yang lolos isCashAccount (ASSET + flag is_cash_equivalent).
        → listCashAccounts(accounts), urut sort_order
Pilihan user: input.cashAccountId (opsional) — dipakai bila termasuk listCashAccounts
Fallback (tanpa pilihan / pilihan tidak valid):
  DEFAULT_BANK_CODE 1200 → DEFAULT_CASH_CODE 1100 → first cash-equivalent by sort_order
  (kode hanya urutan preferensi, bukan penentu kas. General Ledger memakai
  findDefaultCashAccount yang sama untuk akun default saat halaman dibuka.)
```

**Pilihan rekening di Entri Cepat (3 Des 2026).** Dulu akun lawan *selalu* hasil
`findDefaultCashAccount` dan hanya ditampilkan sebagai teks `→ Bank` — tanpa tombol
ganti. Pemilik usaha yang membayar tunai / e-wallet mencatat semuanya keluar dari
Bank, sehingga saldo Kas **dan** Bank sama-sama salah. Kini `QuickTransactionForm`
menampilkan chip "Masuk ke / Keluar dari" berisi `listCashAccounts()` (bila >1
rekening) dan mengirim `cashAccountId` ke `resolveQuickTransaction`. Pilihan terakhir
diingat per bisnis di `localStorage` (`katalis_quick_cash_account_<businessId>`).

- `cashAccountId` yang **bukan** rekening kas aktif (mis. Piutang, atau akun yang sudah
  dinonaktifkan sejak terakhir dipilih) diabaikan diam-diam → fallback ke default.
  Resolver tidak pernah memakai akun non-kas sebagai counter-account.
- Pemanggil lain (Telegram, AI, pelunasan) tidak mengirim `cashAccountId` → perilaku
  lama tidak berubah.
- Mode dividen *declare* tidak terpengaruh: counter-account-nya tetap Hutang Dividen.
- Test: `tests/unit/quickTransactionCashAccount.test.ts`.

Sejak migration 071, deteksi tidak lagi tergantung kode akun spesifik — bisnis yang
pakai CoA custom (mis. 1101 Kas Besar, 1210 BCA) bisa tandai akun via toggle
"Rekening Kas / Bank" (dulu "Akun Kas / Setara Kas") di Bagan Akun. Sejak 3 Des 2026
form akun **menyarankan** (tidak menyetel diam-diam) tanda ini bila nama akun mirip
rekening bank / e-wallet / kas — user menekan "Tandai" atau "Bukan".

### 12.3 Account Filtering untuk Quick Add

`getQuickAddAccounts()` mengecualikan:
- Parent accounts (tanpa parent_account_id)
- Inactive accounts
- Semua akun kas/setara kas (`isCashAccount`) — mereka jadi counter-account otomatis
- Akun Hutang Dividen (flag `is_dividend_payable`) — hanya dipakai lewat tombol "Bayar Dividen" di TransactionDetailModal

Akun piutang/receivable/talangan/advance **tetap ditampilkan** di Quick Add (sebelumnya dikecualikan). Quick Entry akan me-resolve counter-account Kas/Bank otomatis; bila user butuh pola piutang penuh (mis. Dr Piutang / Cr Pendapatan tanpa kas), gunakan **Full Double-Entry** atau **Multi-line Journal**.

### 12.4 Template Transaksi (`transaction_templates`)

Template menyimpan pola transaksi yang sering dipakai agar bisa dimuat ulang. Tabel `transaction_templates`, API `src/lib/api/transactionTemplates.ts`, type `TransactionTemplate`.

**Dua jenis template:**

| Jenis | Kolom yang dipakai | Dibuat dari |
|-------|--------------------|-------------|
| Single-line | `debit_account_id` + `credit_account_id` + `default_amount` | Quick/single-line form (Journal Entry & `/transactions`) |
| Multi-baris | `journal_lines` JSONB `[{ account_id, debit_amount, credit_amount, description, sort_order }]` (migr 093) | Mode multi-baris di Journal Entry |

**Perilaku saat memuat (`applyTemplate` di `app/(dashboard)/transactions/journal-entry/page.tsx`):**
- Jika `journal_lines` ada (≥2 baris) → form otomatis masuk mode multi-baris dan **mengganti seluruh baris** dengan isi template. Baris tetap bisa di-edit / dihapus / ditambah sebelum disimpan (template = titik awal, bukan kunci).
- Jika tidak → perilaku single-line lama (set debit/kredit + jumlah default).

**Catatan UI:**
- "Simpan sebagai Template" & "Gunakan Template" tersedia di kedua mode (single-line & multi-baris) di Journal Entry. Saat menyimpan dari multi-baris, field single-line (`debit_account_id`/`credit_account_id`/`default_amount`) di-set NULL.
- Item template multi-baris di dropdown menampilkan badge "N baris".
- Form single-line di `/transactions` (`TransactionForm`) **menyaring** template multi-baris dari daftar karena tidak punya UI multi-baris.

---

## 13. Matching Principle & Inventory (COGS)

### 13.1 Overview

File: `src/lib/accounting/guidance/matchingPrincipleWarning.ts`

Setelah user mencatat transaksi EARN (penjualan), sistem mendeteksi apakah perlu entry tambahan untuk HPP (Harga Pokok Penjualan) sesuai Matching Principle.

### 13.0 InventoryPicker — Link Penjualan ke Stok

Saat mencatat transaksi EARN, user dapat memilih stok/inventory yang terjual via `InventoryPicker` component. Stok yang dipilih disimpan di `meta.sold_stock_ids` (JSONB) pada transaksi EARN.

**Timing konversi Persediaan→HPP:**
- **Submit penuh** (Quick Entry "Save Transaction" / journal-entry): konversi dijalankan **saat create** — `handleConvertStockToCOGS()` mengubah `debit_account_id` transaksi stok dari Persediaan (ASSET) ke akun HPP (`findCogsAccount`).
- **Save Draft** (Issue #29): konversi **ditunda** — draft tidak boleh menyentuh ledger. Saat draft diposting, `convertPendingSoldStock()` (`useTransactions`, single & bulk post) menjalankan konversi yang tertunda sebelum status flip; hanya stok yang masih debit akun ASSET yang diupdate (idempoten). Konversi gagal (mis. tak ada akun HPP) = posting batal, bukan penjualan tercatat tanpa HPP.

```
TransactionDetailModal (section di src/components/transactions/detail/):
  → Baca meta.sold_stock_ids
  → SoldStockList: "Persediaan yang Terjual" — daftar transaksi stok terkait
  → Jika sold_stock_ids ada dan terisi: banner matching principle TIDAK ditampilkan
  → Jika sold_stock_ids kosong/tidak ada: banner warning ditampilkan
```

**COGS vs Inventory di Income Statement:**

| Kondisi transaksi VAR | Perlakuan |
|----------------------|-----------|
| `debit_account.account_type === 'ASSET'` | **Inventory purchase** — TIDAK masuk COGS, TIDAK masuk Income Statement |
| `debit_account.account_type === 'EXPENSE'` | **COGS** — masuk VAR di Income Statement |

Logic ini diterapkan di `calculations.ts` (`calculateFinancialSummary`, `groupTransactionsByMonth`) dan `useIncomeStatement.ts`.

### 13.2 Trigger Conditions

Warning ditampilkan jika **semua** kondisi terpenuhi:
1. Transaksi kategori `EARN`
2. Transaksi double-entry dengan credit account = REVENUE
3. Credit account bukan inventory account
4. Business memiliki inventory account di CoA (menunjukkan bukan service business)

### 13.3 Detection Logic

```
isInventoryAccount(account):
  - account_type === 'ASSET'
  - default_category === 'VAR'
  - ATAU nama mengandung: persediaan, inventory, stok, barang, bahan

detectMatchingPrincipleWarning(transaction, allAccounts):
  → Cek trigger conditions
  → Cari inventory account di CoA
  → Cari COGS/expense account (keyword: cogs, hpp, harga pokok, cost of, biaya pokok)
  → Return warning dengan journal hint: "Debit: HPP | Credit: Persediaan"
```

### 13.4 Kapan TIDAK Ditampilkan

- Bukan transaksi EARN
- Bukan double-entry
- Credit account adalah inventory (sudah handle inventory)
- Tidak ada inventory account di CoA (service business)

### 13.5 Auto-HPP saat Checkout POS — Jembatan Stok ke Ledger (migr 134)

**Masalah yang ditutup.** Checkout kasir POS mencatat sisi penjualan (Dr Kas / Cr
Pendapatan) lalu mengurangi `catalog_items.stock_qty` lewat RPC
`decrement_catalog_stock`. Pengurangan itu murni **kuantitas** — nilainya tidak pernah
dilepas dari akun Persediaan. Untuk bisnis yang mengkapitalisasi pembelian stok ke akun
ASSET, akibatnya dua-duanya salah arah: Persediaan di Neraca tetap penuh padahal barang
sudah keluar (aset overstated), dan HPP tak pernah diakui di periode penjualan (Laba Kotor
overstated).

Jembatan yang ada sebelumnya hanya `handleConvertStockToCOGS` (§13.0), yang **memutasi
`debit_account_id` transaksi pembelian lama** dari Persediaan ke HPP. Itu memindahkan beban
ke *periode pembelian*, bukan periode penjualan — melanggar matching principle dan mengubah
jurnal historis.

**Mekanisme.** `planCogsPosting()` (`src/lib/accounting/salesCheckout.ts`) merakit rencana
jurnal dari keranjang; `useCashier.checkout()` menyimpannya sebagai **transaksi VAR
tersendiri** bertanggal sama dengan penjualan:

```
Dr  HPP          (cost_price x qty, dijumlah seluruh item)
  Cr  Persediaan
```

Sumber angkanya `catalog_items.cost_price` — **standard cost** per satuan, input manual
(bukan moving average / FIFO; costing berbasis riwayat pembelian = fase berikutnya).

**Kenapa transaksi terpisah, bukan baris tambahan di transaksi penjualan.** `amount`
transaksi multi-line diisi server sebagai **total debit** (`app/api/transactions/route.ts`).
Menumpuk baris HPP di transaksi penjualan yang sama memang tetap seimbang dan tetap benar di
semua engine laporan (multi-line diturunkan dari `journal_lines`, bukan dari `category`) —
tapi `amount`-nya jadi harga jual + harga pokok, sehingga nominal penjualan terbaca salah di
mana pun `amount` ditampilkan.

**Tiga gerbang, semuanya harus lolos.** `planCogsPosting` mengembalikan `null` (= tidak
menjurnal apa-apa, dan itu jalur normal bukan kegagalan) bila:

| Gerbang | Alasan |
|---------|--------|
| Bisnis punya akun **Persediaan** (`resolveInventoryAccount`) | **Yang terpenting.** Tanpa akun Persediaan, pembelian stok sudah dibebankan langsung ke HPP saat beli — menjurnal HPP lagi saat jual = **dobel hitung**. Auto-HPP hanya benar untuk bisnis yang mengkapitalisasi pembelian ke aset. |
| Ada akun beban sah penampung HPP (`resolveCogsAccount`) | Resolusi **struktural**: `income_statement_section === 'cost_of_revenue'`, lalu `default_category === 'VAR'`, nama akun hanya cadangan terakhir. Sengaja **tidak** jatuh ke sembarang akun beban — HPP yang mendarat di akun OPEX diam-diam merusak Laba Kotor. |
| Item `track_stock = true` **dan** `cost_price > 0` | Opt-in per item. Default `cost_price` = 0 → fitur mati sampai pemilik mengisinya. |

**Efek di laporan** (transaksi VAR double-entry, Dr EXPENSE / Cr ASSET):
- **Income Statement**: `calculateFinancialSummary` — debit ke EXPENSE dengan seksi
  `cost_of_revenue` → `totalVar`. Laba Kotor akhirnya memotong harga pokok.
- **Balance Sheet**: kredit ke ASSET → `totalAssets -= amt` dan `classifyAsset(-amt)` →
  `totalInventory` turun.
- **Cash Flow**: tidak menyentuh akun kas → **tidak** muncul di arus kas mana pun, sesuai
  sifatnya sebagai jurnal non-kas.

**Penautan & kegagalan.** Entry HPP membawa `meta.cogs_of_transaction_id` (menunjuk
transaksi penjualan) + `meta.cogs_items[]` (rincian per item). Dibuat **sesudah** penjualan
supaya penautannya menunjuk transaksi yang sudah pasti ada — urutan sebaliknya berisiko
meninggalkan beban HPP yatim bila penyimpanan penjualan gagal. Bila entry HPP gagal,
`checkout()` mengembalikan `cogsWarning` dan kasir melihat toast peringatan; error
**tidak dilempar**, karena melempar setelah penjualan tersimpan membuat kasir mengira
checkout gagal lalu mengulang — dan itu menghasilkan penjualan dobel.

**Tidak ada backfill.** Migrasi 134 hanya menambah kolom dengan default 0; buku yang sudah
berjalan tidak berubah sama sekali.

**Urutan prasyarat — penting, salah urutan justru merusak.** Gerbang akun Persediaan bekerja
sebagai proksi untuk "pembelian dikapitalisasi". Begitu akun itu ada, proksinya bisa bohong:
akun boleh ada sementara pembelian masih dibebankan langsung ke HPP. Kalau `cost_price` diisi
dalam keadaan itu, tiap penjualan menambah HPP yang sudah diakui saat beli (**dobel hitung**)
dan mengkredit persediaan bersaldo nol (**persediaan minus**). Karena itu urutannya wajib:

1. Akun Persediaan ada (migrasi 135 atau dibuat sendiri lewat CoA),
2. **pembelian stok berikutnya didebit ke akun itu**, baru
3. `cost_price` per item diisi.

Teks bantuan field harga pokok di `CatalogItemForm` menyatakan syarat (2) secara eksplisit —
sebelumnya ia hanya menjelaskan apa yang akan dijurnal, bukan apa yang harus benar lebih dulu.
Saldo persediaan negatif sengaja **tidak** di-clamp, konsisten dengan §19 Issue #36: angka
minus menyingkap urutan yang terlanjur salah, menyembunyikannya tidak.

---

## 14. Receivable Settlement (Pelunasan Piutang)

### 14.0 Arsitektur — satu peta strategi untuk tiga jenis pelunasan (13 Des 2026)

Piutang, hutang, dan dividen dilunasi dengan mekanisme yang sama (RPC `settle_transaction`, meta `settled_by_transaction_id` / `partial_settlements` / `remaining_amount`). Sebelumnya mekanisme itu disalin tiga kali di setiap lapisan; sekarang:

| Lapisan | File | Isi |
|---|---|---|
| Inti | `settlementCore.ts` | `isSettled`, `isSettlementEntry`, `getPartialSettlementIds`, `getSettlementPaymentIds` (cicilan + pelunasan akhir), `computeOutstanding(t, total, payments?, paidOf?)`, `toOriginalCurrency`, `buildSettlementEntry` (bentuk transaksi pelunasan) |
| Aturan per jenis | `receivableSettlement.ts`, `payableSettlement.ts`, `dividendSettlement.ts` | deteksi, total baris (net, bukan gross), akun yang dilunasi, kategori, dan aturan `original_amount` |
| Strategi | `settlement.ts` | `SETTLEMENT_KINDS[kind]` = `{ matches, cashSide, getTotal, getOutstanding, getSettledAccount, buildFull, buildPartial }`; `getSettlementKind(t)` dengan urutan dividen → piutang → hutang (deklarasi dividen juga mengkredit LIABILITY) |
| Hook | `useSettlementActions` (dirangkai oleh `useTransactions`) | `handleSettle(kind, t)` (error → toast) & `handlePartialSettle(kind, t, amount)` (error dilempar ke panel); teks toast di `t.settlement` |
| UI | `SettlementPanel.tsx` | satu panel untuk modal detail; label per jenis dari `t.transactionDetail`. Modal hanya menerima `onSettle` / `onPartialSettle` |
| Picker | `OutstandingSettlementPicker.tsx` | `SETTLEMENT_KINDS[side]` untuk daftar, sisa, prefill & pratinjau akun |

**Aturan `original_amount` (valas) sengaja tidak diseragamkan** — refactor dibuktikan identik dengan uji diferensial (4.000 transaksi acak, modul lama vs baru): piutang & dividen sebagian mengonversi dengan kurs transaksi asal; hutang sebagian memakai jumlah rupiah apa adanya; pelunasan penuh memakai `original.original_amount` (hutang multi-baris: sisa). Belum ada pelunasan non-IDR di produksi (per 13 Des 2026), jadi perbedaan ini laten; menyeragamkannya perlu dicek bersama posting selisih kurs di RPC (§14.7 FX).

### 14.1 Overview

File: `src/lib/accounting/guidance/receivableSettlement.ts`

Ketika transaksi EARN mencatat piutang (Dr Piutang / Cr Pendapatan), piutang tersebut belum menghasilkan kas. Sistem menyediakan mekanisme pelunasan (settlement) yang menciptakan entry pembalik.

### 14.2 Deteksi Piutang

`isReceivableTransaction(transaction)` — **cek struktur multi-line DULU, baru double-entry single-line**:
```
1. Jika is_multi_line && journal_lines ada:
     return ada baris dengan debit_amount > 0 yang akunnya = receivable

2. Else jika is_double_entry:
     return isAnyReceivableAccount(debit_account)

3. Else → FALSE
```

> **Urutan cabang penting (Issue #25).** Transaksi multi-line punya `is_double_entry = TRUE`
> setelah diedit (RPC `update_multi_line_transaction` mem-promote-nya, lihat §3.2), **tapi**
> `debit_account`/`credit_account`-nya NULL karena akun tersimpan di `journal_lines`. Jika cabang
> `is_double_entry` dicek lebih dulu, detector membaca akun NULL → return FALSE → tombol pelunasan
> hilang setelah edit. Karena itu cabang `is_multi_line` **harus** dicek lebih dulu. Pola yang sama
> berlaku untuk `isTradeReceivableTransaction` dan `isPayableTransaction`.

Trade vs talangan (untuk `isTradeReceivableTransaction`, dipakai AR aging & invoice):
```
Trade receivable (piutang usaha) jika akun ASSET dan:
  - is_trade_receivable === true (flag-first), ATAU
  - default_category === 'EARN', ATAU nama mengandung "piutang usaha"/"receivable"
  - DAN nama TIDAK mengandung "talangan"/"advance"

Piutang Talangan (advance/FIN) → bukan trade receivable
  - default_category === 'FIN' atau nama mengandung "talangan"/"advance"
  - Kategori transaksi settlement: FIN (bukan EARN)
  - Tetap bisa dilunasi via isReceivableTransaction (ANY receivable)
```

### 14.2b Outstanding Amount (net, bukan gross)

`getOutstandingAmount(transaction)`:
```
1. Jika sudah lunas (settled_by_transaction_id) → 0
2. Jika ada meta.remaining_amount (partial) → remaining_amount
3. Else → getReceivableLineAmount(transaction)
```

`getReceivableLineAmount(transaction)` — **net piutang, bukan header amount**:
```
- Multi-line: Σ (debit_amount − credit_amount) pada baris akun receivable saja
              (fallback ke transaction.amount kalau tak ada baris receivable)
- Single double-entry: transaction.amount (baris piutang = seluruh amount)
```

> **Kenapa net, bukan header amount (Issue #26).** Pada penjualan OTA multi-line, `transaction.amount`
> = total debit = **gross revenue** (mis. 1.200.000), sedangkan yang menjadi piutang & akan masuk kas
> hanyalah **baris akun piutang** (net diterima, mis. 969.563) — baris beban komisi/biaya/pajak sudah
> memotong gross di muka. Settlement harus melunasi net, bukan gross.

### 14.3 Settlement Entry

`buildSettlementPrefill(original)` menghasilkan entry pelunasan dengan membalik debit/credit:

```
Original (pencatatan piutang):
  Dr Piutang (ASSET)  / Cr Pendapatan (REVENUE)

Settlement (pelunasan):
  Dr Kas/Bank (ASSET) / Cr Piutang (ASSET)
  date: hari ini di jam pengguna (`todayLocal()`), tidak bisa dipilih di layar
  category: EARN
  status: posted
  meta.settlement_of_transaction_id = original.id
```

Setelah settlement di-save, transaksi piutang asli ditandai:
```
meta.settled_by_transaction_id = settlement.id
```

### 14.4 Tracking di TransactionMeta

| Field | Deskripsi |
|-------|-----------|
| `meta.settled_by_transaction_id` | ID transaksi pelunasan (di piutang asli) |
| `meta.settlement_of_transaction_id` | ID piutang asli (di entry pelunasan) |
| `meta.sold_stock_ids` | ID stok yang terjual (di EARN) |
| `meta.tags` | Tag kategori bebas untuk filter |
| `meta.attachment` | Dokumen sumber (faktur, nota, kuitansi) — path, url, filename, size, mime_type |

### 14.5 Dampak ke Laporan

- **Balance Sheet**: Piutang asli menambah ASSET (piutang). Settlement memindahkan dari piutang ke kas — net ASSET tetap sama.
- **Cash Flow**: Piutang asli TIDAK muncul (non-cash). Settlement (Dr Kas / Cr Piutang) muncul sebagai **Operating (+)** karena counter-account piutang dikenali sebagai trade receivable (per IAS 7.14 sub-classification: `default_category='EARN'` atau nama mengandung "piutang"/"receivable").
- **Income Statement**: Revenue sudah diakui saat piutang dicatat. Settlement TIDAK menambah revenue lagi.

### 14.6 Dividend Settlement (Pelunasan Dividen)

File: `src/lib/accounting/guidance/dividendSettlement.ts`

Mirror dari receivable settlement, tapi untuk dividen yang di-declare (commitment) lalu dibayar terpisah.

**Penanda Akun (persistent flags di tabel `accounts`):**
- `is_dividend BOOLEAN` — menandai akun EQUITY sebagai Dividen / Prive / Drawing
- `is_dividend_payable BOOLEAN` — menandai akun LIABILITY sebagai Hutang Dividen (partial unique index: max 1 per bisnis)

User mengaktifkan flag ini lewat toggle di **AccountForm** (Chart of Accounts → Edit Akun).

**Dua Mode Pencatatan Dividen:**

| Mode | Jurnal | Kapan dipakai |
|------|--------|---------------|
| **Cashout langsung** | Dr Dividen / Cr Kas/Bank | Penarikan tunai langsung tanpa formal declaration |
| **Declare** (commitment) | Dr Dividen / Cr Hutang Dividen | RUPS putuskan bagi dividen tapi belum bayar |
| **Pay** (lunasi declaration) | Dr Hutang Dividen / Cr Kas/Bank | Bayar dividen yang sudah di-declare |

**Trigger Popup `DividendEntryModeModal`:**
- **QuickTransactionForm**: saat user pilih akun dengan `is_dividend=true` di dropdown kategori
- **Journal Entry (`/transactions/journal-entry`)**: saat user pilih akun dengan `is_dividend=true` sebagai Akun Debit (terutama via entry type `tarik_dividen`)

Kalau akun Hutang Dividen belum ada di CoA, opsi **Declare** disabled dengan instruksi user untuk membuat akun LIABILITY dan mengaktifkan toggle di Chart of Accounts.

**Detection di TransactionDetailModal:**
```
isDividendDeclaration(transaction) = true jika:
  - is_double_entry = true
  - debit_account.account_type = 'EQUITY' AND is_dividend = true
  - credit_account.account_type = 'LIABILITY' AND is_dividend_payable = true
```

Kalau true, render section "Pelunasan Dividen" dengan dua tombol:
- **Bayar Dividen Penuh** → `handleSettle('dividend', t)` → `Dr Hutang Dividen / Cr Bank`, mark settled via `meta.settled_by_transaction_id`
- **Bayar Sebagian** → `handlePartialSettle('dividend', t, amount)` → push ke `meta.partial_settlements[]` + decrement `meta.remaining_amount`

**Reuse meta fields yang sama dengan receivable settlement:**
- `meta.settled_by_transaction_id`, `meta.settlement_of_transaction_id`
- `meta.partial_settlements[]`, `meta.remaining_amount` *(Catatan: jika `remaining_amount` tidak ada pada data legacy, sistem otomatis menghitung sisa tagihan secara real-time dari total `partial_settlements` baik di sisi client maupun server RPC).*

**Dampak ke Laporan:**
- **Cashout langsung**: Equity berkurang, Kas berkurang (1 langkah)
- **Declare**: Equity berkurang, Liability bertambah (Income Statement & Balance Sheet langsung kena)
- **Pay setelah declare**: Liability berkurang, Kas berkurang — Equity TIDAK kena lagi (sudah berkurang saat declare)

### 14.7 Soft Delete dan Settlement Meta Cleanup
Sejak migrasi `108_cleanup_deleted_settlements_meta`, apabila user menghapus (soft delete) transaksi pelunasan melalui UI atau API, sistem database secara otomatis membersihkan jejak pelunasan tersebut dari transaksi asalnya.
- Jika pelunasan penuh dihapus: `meta.settled_by_transaction_id` akan dicabut dari tagihan asal, mengubah statusnya kembali menjadi belum lunas.
- Jika pelunasan parsial dihapus: ID transaksi dihapus dari `meta.partial_settlements`, dan `meta.remaining_amount` pada tagihan asal dikembalikan sebesar nilai pelunasan yang dihapus.

⚠️ **Common pitfall yang dicegah**: Kalau user pakai pola lama (Dr Dividen / Cr Bank) untuk pay setelah declare, equity akan berkurang 2× dan Hutang Dividen tetap tertinggal di neraca selamanya. Flow declare → pay yang benar adalah `Dr Hutang Dividen / Cr Bank`.

### 14.7 FX Gain/Loss saat Settlement (Multi-Currency)

Sejak migrasi 079, pelunasan piutang/hutang dalam mata uang asing dilakukan via RPC `settle_transaction(p_original_id, p_settlement_data, p_actual_base_amount, p_settlement_amount)`. RPC menghitung selisih kurs antara saat piutang/hutang dicatat (kurs historis) dan saat dilunasi (kurs spot):

```
v_fx_gain_loss =
  v_actual_base_amount - v_settlement_amount   (piutang)
  v_settlement_amount - v_actual_base_amount   (hutang)
```

Hasil ditulis ke `transactions.fx_gain_loss_amount` (>0 gain, <0 loss). RPC otomatis menambahkan baris journal:

- `v_fx_gain_loss > 0` → tambah baris `Cr 4200 FX Gain` ke entry settlement
- `v_fx_gain_loss < 0` → tambah baris `Dr 5400 FX Loss` ke entry settlement

Kalau akun 4200/5400 belum ada di bisnis, RPC akan raise exception (akun seharusnya di-provision otomatis oleh migrasi 079 untuk semua bisnis baru maupun lama).

**Contoh piutang USD yang menguat saat dilunasi:**
```
Asli (1 Mar):     Dr Piutang USD 1.000 (Rp 15.500.000) / Cr Revenue (Rp 15.500.000)   @ kurs 15.500
Settlement (1 Apr): Dr Bank IDR 16.000.000 / Cr Piutang USD (Rp 15.500.000)            @ kurs 16.000
                    Cr 4200 FX Gain Rp 500.000
```

Hasil: revenue tetap di Rp 15.500.000 (sesuai accrual basis saat transaksi), gain kurs Rp 500.000 muncul sebagai REVENUE line FX Gain di income statement, bukan inflate revenue operasional.

### 14.8 Payable Settlement (Pelunasan Hutang)

File: `src/lib/accounting/guidance/payableSettlement.ts`

Mirror sisi AP dari receivable settlement. Sejak 13 Agustus 2026 modul ini terpasang di UI (sebelumnya hanya dipakai AR/AP aging & tab "Belum Lunas", sehingga hutang tidak punya tombol pelunasan sama sekali).

**Deteksi** — `isPayableTransaction(transaction)`, cek multi-line dulu (alasan sama seperti §14.2):
```
1. Jika is_multi_line && journal_lines ada:
     return ada baris credit_amount > 0 yang akunnya isAnyPayableAccount()

2. Else jika is_double_entry:
     return isAnyPayableAccount(credit_account)
            DAN bukan penangguhan pendapatan (Dr REVENUE | Cr LIABILITY selain hutang usaha)

3. Else → FALSE
```

Kedua jalur memakai classifier yang sama, `isAnyPayableAccount()` di
`src/lib/accounting/classification.ts` — mirror dari `isAnyReceivableAccount()` di sisi
piutang. Classifier itu **sengaja tidak menguji nama akun**: sebuah liabilitas bisa dilunasi
karena `account_type`-nya LIABILITY, bukan karena kebetulan dinamai "hutang".

Sampai 27 Agustus 2026 jalur double-entry menambahkan tes nama `/hutang|utang|payable/i`
sementara jalur multi-line tidak, sehingga pinjaman ber-akun "Flexi Cash" atau "Credit Card"
hanya terdeteksi bila kebetulan dicatat multi-line — lihat Issue #38.

**Outstanding** — `getPayableOutstandingAmount()` memakai `getPayableLineAmount()`: net **credit** pada baris akun LIABILITY saja, bukan header `amount`. Penting untuk multi-line seperti pencairan pinjaman `Dr Bank 1.960.000 + Dr Fee 40.000 / Cr Hutang 2.000.000` — yang dilunasi adalah 2.000.000 (baris hutang), bukan angka lain.

**Settlement entry** — `buildPayableSettlementPrefill()`:
```
Original (pencatatan hutang):
  Dr Aset/Beban  / Cr Hutang (LIABILITY)

Settlement (pelunasan):
  Dr Hutang (LIABILITY) / Cr Kas/Bank
  category: FIN
  status: posted
  meta.settlement_of_transaction_id = original.id
```
Bukan pembalikan mentah jurnal asal — kas keluar dari akun kas default (`findDefaultCashAccount`, prioritas 1200 lalu 1100).

**UI — `TransactionDetailModal` → `SettlementPanel kind="payable"`:** tombol **Bayar Lunas** (`onSettle`) dan **Cicil** (`onPartialSettle`), plus riwayat pembayaran & sisa hutang.

Di riwayat pembayaran, tiap baris menampilkan **porsi pokok** (net debit ke akun hutang itu), bukan header amount. Cicilan pinjaman berisi pokok + bunga/ujrah — mis. cicilan KPA Rp 3.931.520 yang hanya Rp 2.206.520-nya mengurangi pokok. Memakai header amount membuat deret pembayaran tidak pernah menjumlah ke "Total dibayar" (yang memang dihitung dari baris pokok). Selisihnya ditampilkan sebagai keterangan kecil "dari total Rp …" supaya kas keluar yang sebenarnya tetap terlihat.

**Backfill data lama (migr 133).** Cicilan yang dicatat sebelum fitur ini ada berdiri sendiri tanpa `meta` penghubung — buku besarnya benar, tapi di UI pinjamannya tampil belum dibayar sepeser pun. Migrasi 133 menulis jejaknya tanpa membuat transaksi baru & tanpa mengubah angka jurnal: pencairan dapat `partial_settlements[]` + `remaining_amount`, tiap cicilan dapat `settlement_of_transaction_id`. Yang dihitung terbayar adalah **debit ke akun pinjaman** (pokok), bukan header amount. Trigger `USER` dimatikan sementara supaya `updated_by` tidak jadi NULL dan audit_log tidak banjir; versi cache di-bump manual sebagai gantinya. Handler-nya `handleSettlePayable` / `handlePartialSettlePayable` di `useTransactions` (sudah ada sejak awal, baru di-export ke halaman transaksi bersamaan dengan section ini). Keduanya lewat RPC `settle_transaction` yang sama dengan piutang, jadi meta & FX gain/loss (§14.7) berlaku identik.

Section ini **tidak** dirender untuk dividend declaration (punya section sendiri, §14.6) maupun transaksi piutang, walau akun kreditnya LIABILITY — supaya tidak ada dua panel yang berbagi state konfirmasi.

### 14.9 Journal Entry — pilih-dulu (list-first)

File: `app/(dashboard)/transactions/journal-entry/page.tsx`, `src/components/transactions/OutstandingSettlementPicker.tsx`, `src/components/transactions/CatalogQuickPicker.tsx`

Beberapa jenis transaksi di Journal Entry sebenarnya bukan entry baru, melainkan tindak lanjut atas data yang sudah ada. Mengetik ulang akun + nominal di form mentah membuat pelunasan **tidak pernah tertaut** ke transaksi asalnya (meta kosong → tagihan tetap tampil belum lunas). Karena itu jenis-jenis berikut menampilkan daftar lebih dulu:

| Jenis transaksi | Daftar yang ditampilkan | Aksi |
|-----------------|-------------------------|------|
| `bayar_hutang` | Hutang belum lunas (`isPayableTransaction` & belum settled, bukan entry pelunasan, bukan draft) | **Bayar Lunas** atau **Cicil** via `settle_transaction` |
| `terima_pelunasan` | Piutang belum lunas, dipisah 2 tab: **Piutang Usaha** & **Piutang Talangan** (`isAdvanceReceivableAccount` pada baris debit) | **Terima Lunas** atau **Sebagian** via `settle_transaction` |
| `tarik_dividen` | Dividen yang sudah di-declare tapi belum dibayar (`isDividendDeclaration` & belum settled) | **Bayar Lunas** atau **Cicil** via `settle_transaction` |
| `penjualan` | Katalog produk/jasa aktif (`catalog_items`, `asset_class` NULL) | Prefill form: nominal = harga × qty, deskripsi = nama item, akun kredit = `revenue_account_id` |

Penuh vs sebagian dipilih **di dalam baris** (dua tombol di setiap baris daftar), bukan lewat jenis transaksi terpisah — sebelumnya `bayar_hutang`/`cicil_hutang` dan `terima_kembali_talangan` adalah tiga kartu berbeda. Dari sisi user kejadiannya sama ("bayar ke kreditur" / "orang bayar balik ke saya"); yang membedakan hanya nominal, dan kategori jurnalnya (EARN untuk piutang usaha, FIN untuk talangan) sudah diturunkan otomatis oleh `getSettlementCategory()` dari akun piutang transaksi asal — user tidak pernah diminta memilih itu.

Tab default di sisi piutang jatuh ke tab yang ada isinya, supaya user tidak mendarat di daftar kosong padahal tab sebelah penuh.

Aturan fallback: kalau daftarnya kosong (belum ada hutang/piutang outstanding, atau katalog masih kosong), form manual langsung ditampilkan seperti sebelumnya. Tiap picker juga punya escape hatch **"Catat manual"** untuk kasus yang memang tidak ada di daftar.

Tiga jenis pertama menulis lewat RPC `settle_transaction` — bukan `createTransaction` — sehingga `meta.settled_by_transaction_id` / `partial_settlements` / `remaining_amount` konsisten dengan tombol pelunasan di modal detail.

Khusus `tarik_dividen`, di atas daftar juga tampil **panel Hak Bagi Hasil** (`ShareholderEntitlementPanel`): porsi tiap pemilik, nominal hak, yang sudah ditarik, dan sisa yang masih boleh ditarik untuk tahun berjalan. Angkanya bukan hitungan baru — memanggil `calculateStatementOfChangesInEquity()` yang sama persis dengan halaman SCE (§23), jadi kedua halaman tidak mungkin bercerita beda. Tujuannya menutup celah kepatuhan: porsi sudah disepakati di `accounts.profit_share_pct`, tapi tanpa panel ini penarikan dilakukan berdasarkan ingatan dan kelebihannya baru ketahuan di SCE setelah uangnya keluar. Klik baris pemilik → form terisi (akun debit = akun dividen pemilik itu lewat `owner_stock_account_id`, nominal = sisa haknya). Baris yang sudah kelebihan tarik ditandai merah, dan bila laba tahun berjalan ≤ 0 muncul peringatan bahwa penarikan menggerus modal, bukan membagi laba.

`tarik_dividen` sekaligus menutup pitfall yang dicatat di §14.6: kalau ada dividen ter-declare dan user memakai form mentah dengan pola `Dr Dividen / Cr Bank`, ekuitas berkurang **dua kali** dan Hutang Dividen nyangkut di neraca selamanya. Dengan daftar tampil lebih dulu, jalur default-nya jadi `Dr Hutang Dividen / Cr Kas` yang benar; cashout langsung (belum pernah di-declare) tetap bisa lewat "Catat manual" + popup `DividendEntryModeModal`.

Seluruh teks panel jenis transaksi + picker sudah dwibahasa (`t.journalEntry` di `src/lib/i18n/{id,en}.ts`); `ENTRY_TYPE_CONFIGS` hanya menyimpan konfigurasi non-teks (ikon, filter akun, kategori), label diambil lewat `buildEntryTypes(t)`. Form jurnalnya sendiri masih hardcoded Bahasa Indonesia.

**Panel jenis transaksi bisa dikustom per bisnis (13 Agt 2026).** Lima jenis di `DEFAULT_VISIBLE_ORDER` selalu tampil; sisanya dulu bersembunyi di balik toggle **"Tampilkan Lainnya"** yang sekadar buka-tutup semuanya sekaligus. Toggle itu diganti tombol **"Tambah Jenis"** (dashed + ikon plus, gaya sama dengan tombol "Buat Invoice") yang membuka modal berisi jenis-jenis sisanya. Klik kartu = jenis itu ikut tampil di panel; klik lagi = dilepas. Efeknya langsung (tanpa tombol simpan) dan disimpan di `localStorage` per bisnis (`katalis_journal_pinned_entry_types_{businessId}`) — kebutuhan tiap bisnis beda: trading butuh talangan, F&B butuh akrual. Toggle lama (`katalis_journal_entry_types_expanded`) dibaca sekali untuk migrasi: yang sebelumnya expand langsung mendapat semua jenis ter-pin. Melepas jenis yang sedang dipilih mengembalikan pilihan ke jenis pertama (`penjualan`); **menambah** jenis sengaja tidak ikut memilihnya supaya form yang sedang diisi tidak ter-reset. Ini menuntaskan TODO "make default visible types user-configurable per business".

---

## 15. Budget & Forecast Logic

### 15.1 Overview

Files:
- `src/lib/calculations.ts` (fungsi kalkulasi)
- `src/hooks/useBudget.ts` (hook)
- `src/lib/api/budgets.ts` (data access)

Budget memungkinkan user menetapkan target per akun per bulan, lalu membandingkan dengan realisasi (actuals) dari transaksi posted.

### 15.2 Budget Structure

```
Budget
├── id, name, status (draft|approved|locked)
├── start_date, end_date
└── BudgetLine[] (one per account per month)
    ├── account_id (REVENUE atau EXPENSE leaf account)
    ├── month (YYYY-MM-01)
    └── amount (target)
```

### 15.3 Actual Computation

`computeActualsByAccountAndMonth(transactions, accounts)`:

```
1. Filter hanya transaksi status = 'posted'
2. Untuk setiap transaksi:
   - Catat amount ke debit account+month dan credit account+month
3. Combine berdasarkan normal_balance:
   - DEBIT normal (ASSET, EXPENSE): actual = debits - credits
   - CREDIT normal (LIABILITY, EQUITY, REVENUE): actual = credits - debits
4. Return Map<"accountId:YYYY-MM", amount>
```

### 15.4 Budget vs Actual (Variance Analysis)

`calculateBudgetVsActual(budgetLines, transactions, accounts)`:

```
Untuk setiap budget line:
  actual = lookup dari actuals map

  Variance semantics:
    Revenue: variance = actual - budgeted  (positif = favorable)
    Expense: variance = budgeted - actual  (positif = favorable / under budget)

  variancePercent = (variance / budgeted) × 100
```

### 15.5 Summary KPIs

`calculateBudgetSummaryKPI(rows, budget)`:

```
Agregasi:
  totalBudgetedRevenue, totalActualRevenue
  totalBudgetedExpense, totalActualExpense

  revenueVariance = actualRevenue - budgetedRevenue
  expenseVariance = budgetedExpense - actualExpense

  burnRate = totalActualExpense / monthsElapsed
  budgetUtilization = totalActual / totalBudget × 100
```

### 15.6 Trend Projection

`projectBudgetTrend(budgetLines, transactions, accounts, projectionMonths)`:

```
1. Hitung trend factor = rata-rata (actual / budget) untuk bulan lampau
2. Untuk setiap bulan:
   - Past: projected = actual (sudah terjadi)
   - Current: blend actual progress dengan budget × trend factor
   - Future: projected = budget × trend factor
```

### 15.7 Relevant Accounts

Budget hanya untuk **leaf accounts** bertipe REVENUE atau EXPENSE (bukan parent accounts). Ini konsisten dengan prinsip bahwa budgeting dilakukan di level akun operasional.

---

## 16. Depreciation — Straight-Line (PSAK 16 / IAS 16)

### 16.1 Overview

File: `src/lib/accounting/depreciation.ts`

Aset tetap (CAPEX) didepresiasi menggunakan metode **straight-line** berdasarkan metadata yang disimpan di tabel `accounts`. Depreciation dihitung **on-the-fly** saat render laporan — BUKAN sebagai jurnal manual ke database.

### 16.2 Database Fields (Migration 026)

Kolom tambahan di tabel `accounts` (hanya relevan untuk ASSET + `default_category = 'CAPEX'`):

| Kolom | Tipe | Deskripsi |
|-------|------|-----------|
| `useful_life_months` | INTEGER | Masa manfaat dalam bulan |
| `residual_value` | NUMERIC (default 0) | Nilai residu setelah masa manfaat habis |
| `depreciation_method` | TEXT (default 'straight_line') | Metode penyusutan |
| `acquisition_date` | DATE | Tanggal perolehan aset |

### 16.3 Formula Straight-Line

```
monthlyDepreciation = (cost - residualValue) / usefulLifeMonths
effectiveReportDate = min(reportDate, today)   ← capped ke hari ini, tidak maju ke masa depan
monthsElapsed = (bulan dari acquisitionDate sampai effectiveReportDate) + 1   ← full-month convention
                 (capped di usefulLifeMonths)
accumulatedDepreciation = monthlyDepreciation × monthsElapsed
bookValue = cost - accumulatedDepreciation (min = residualValue)
```

**Penting**: `reportDate` di-cap ke hari ini (`today`) sehingga depresiasi bulan-bulan yang belum terjadi **tidak dihitung**. Jika filter periode = "Tahun Ini" (end date = 31 Des), hanya bulan Jan–Mei yang masuk (misalnya saat ini = Mei 2026).

**Konvensi full-month (audit 2026-06-11, ACC-H7)**: bulan akuisisi dihitung sebagai
**bulan ke-1** — aset langsung menyusut penuh di bulan perolehan. Konvensi ini identik
antara akumulasi (Neraca) dan beban periode (Laba Rugi, yang sejak awal memakai
`getMonthsElapsed + 1`). Sebelumnya akumulasi memakai bulan akuisisi = bulan 0, sehingga
IS dan Neraca selisih tepat 1 bulan depresiasi per aset dan net income tidak pernah
tie-out ke ΔLaba Ditahan selama ada aset tetap.

**Cost** dihitung dari total transaksi CAPEX yang mendebit akun tersebut (net debit balance).

### 16.4 Eligibility

Akun eligible untuk depreciation jika memenuhi SEMUA:
- `account_type === 'ASSET'`
- `default_category === 'CAPEX'`
- `is_active === true`
- `useful_life_months > 0` (terisi)
- `acquisition_date` terisi

Jika tidak eligible → depreciation = 0, backward compatible.

### 16.5 Dampak ke Laporan

**Balance Sheet** (`calculateBalanceSheet()`):
```
Aset Tetap:
  Nilai Perolehan (cost)                Rp XXX
  Akumulasi Penyusutan                  (Rp YYY)  ← contra-asset
  ──────────────────────────
  Nilai Buku Aset Tetap                Rp ZZZ

Total Assets menggunakan nilai buku (net), bukan cost.
Retained Earnings dikurangi akumulasi penyusutan.
→ Balance sheet tetap balanced: ΔAssets = ΔEquity (via retained earnings)
```

**Income Statement** (`useIncomeStatement` + `applyDepreciationToSummary()`):
```
  Operating Expenses (OPEX)
  Beban Penyusutan                      (Rp AAA)  ← periode saja
  ──────────────────────────
  = Operating Income (sudah dikurangi penyusutan)

periodDepreciation = monthlyDepreciation × jumlah bulan dalam periode laporan
netProfit = totalEarn - totalOpex - totalVar - totalTax - totalInterest - totalDepreciation
```

**Cash Flow** — TIDAK berubah. Depreciation adalah non-cash expense.

### 16.6 Suggested Useful Life

| Jenis Aset | Masa Manfaat | Sumber |
|------------|-------------|--------|
| Kendaraan | 96 bulan (8 tahun) | PSAK 16 / pajak |
| Peralatan Kantor | 48 bulan (4 tahun) | PSAK 16 / pajak |
| Bangunan | 240 bulan (20 tahun) | PSAK 16 / pajak |
| Furniture | 48 bulan (4 tahun) | PSAK 16 / pajak |
| Mesin | 96 bulan (8 tahun) | PSAK 16 / pajak |

### 16.7 UI

Form input depreciation settings tersedia di `AccountForm.tsx` — hanya muncul jika `account_type = 'ASSET'` dan `default_category = 'CAPEX'`. Fields:
- Tanggal Perolehan
- Masa Manfaat (bulan)
- Nilai Residu (Rp)

### 16.8 Fixed Asset Cost Source

`useIncomeStatement`, `useScenarioModeling`, dashboard, konteks AI, dan `calculateBalanceSheet` membangun map biaya akun aset tetap via **satu** helper `buildFixedAssetCostMap(transactions)` di `src/lib/calculations.ts` (harga perolehan = saldo debit bersih akun ASSET ber-`default_category` CAPEX). Helper membaca posting lewat `getPostings`, jadi jurnal **double-entry maupun multi-line** sama-sama terhitung — penting agar aset yang dibuat lewat journal entry multi-line tetap menghasilkan Beban Penyusutan. Sampai 11 Des 2026 `calculateBalanceSheet` menyalin logika ini secara inline; kini Akumulasi Penyusutan (Neraca) dan Beban Penyusutan (Laba Rugi) dihitung dari fungsi yang sama.

---

## 17. Validation Layers

### 17.1 Three-Layer Validation

```
Layer 1: Client-side (TransactionValidator)
  → Instant feedback di form
  → Indonesian language messages
  → Warnings untuk unusual patterns

Layer 2: API-side (app/api/transactions/)
  → Double-entry account pair validation
  → Auth check & role check
  → Period lock check: transaksi di periode terkunci ditolak (HTTP 423)
  → Postable-draft guard (isPostableDraft): draft belum lengkap tidak bisa
    di-post (butuh amount>0 + is_double_entry + akun debit & kredit terisi &
    berbeda; multi-line cukup amount>0 karena akun header wajib NULL — Issue #29) —
    /[id]/post tolak, /bulk-post skip (lihat Section 4.3)
  → Posted ⇒ jurnal lengkap (satisfiesPostedJournal, Issue #46): skema create &
    bulk, PUT, sync/push, bot Telegram — lihat Section 17.1.2

Layer 3: Database (PostgreSQL Constraints & Triggers)
  → transactions_account_rules: context-aware per tipe transaksi
    - is_multi_line=true → debit/credit account HARUS NULL (pakai journal_lines)
    - is_double_entry=true → debit/credit account WAJIB terisi dan BERBEDA
    - legacy (keduanya false) → NULL diizinkan (backward compat)
  → journal_line_one_side_nonzero: tepat satu sisi > 0 per baris
  → trg_check_journal_balance (CONSTRAINT TRIGGER, DEFERRABLE INITIALLY DEFERRED):
    - Total debit = total credit per transaction_id (tolerance 0.01)
    - Minimal 2 baris per multi-line journal entry
    - Hanya enforce untuk is_multi_line=true
    - DEFERRABLE agar batch INSERT tidak gagal prematur (fire saat COMMIT)
  → FK constraints ke accounts table
  → RLS policies per business
```

### 17.1.1 Period Lock Enforcement

`businesses.closed_until_date DATE` menyimpan batas periode terkunci. Semua jalur tulis web memakai satu helper di `src/lib/api/server/periodLock.ts`: `assertPeriodOpen(supabase, businessId, dates, action?)` untuk route, serta `getClosedUntilDate` + `isDateLocked` untuk jalur per item. Aturan:

| Jalur | Tanggal yang dicek |
|-------|--------------------|
| **POST** `/api/transactions` (double-entry & multi-line) | `date` transaksi baru |
| **POST** `/api/transactions/bulk` | semua `date` (satu terkunci → seluruh batch ditolak) |
| **POST** `/api/transactions/bulk-delete` | `date` semua transaksi yang dihapus |
| **PUT** `/api/transactions/[id]` & `/[id]/multi-line` | tanggal **lama dan baru**, sehingga transaksi tidak bisa dipindah ke periode terkunci (Issue #45) |
| **DELETE** `/api/transactions/[id]` | `date` transaksi |
| **POST** `/api/transactions/[id]/settle` | tanggal **pelunasan** saja. Transaksi asal boleh berada di periode terkunci, karena RPC hanya memperbarui meta-nya; entri jurnalnya adalah transaksi pelunasan. |
| `/api/sync/push` | aturan yang sama per item; pelanggaran menjadi `conflicts`, bukan 423 |
| Mobile: Tambah Transaksi | `date` transaksi baru, dicek di aplikasi oleh `createTransaction()` (Issue #53) |
| Mobile: Hapus | `date` transaksi, dicek di aplikasi sebelum RPC `soft_delete_transaction` (Issue #53) |

- HTTP response status: **423 Locked**
- Error message: "Periode hingga {date} sudah dikunci. {aksi}"
- **Fail-closed:** bila tanggal kunci gagal dibaca, tulisan ditolak (500), tidak diloloskan seolah periode terbuka.
- Edit (PUT & PATCH multi-line): hanya **superadmin** yang dikecualikan. Creator bisnis boleh mengedit transaksi `posted` (§4.3) tapi **tetap** tunduk pada period lock.
- Lapisan DB: RPC `create_/update_multi_line_transaction` memeriksa ulang (migr 082/153). Jalur double-entry **tidak** punya trigger, jadi helper di route (atau pengecekan di aplikasi mobile) adalah satu-satunya penjaganya.

UI:
- Ikon kunci amber menggantikan tombol Edit/Hapus pada baris transaksi yang terkunci
- Badge "s/d YYYY-MM-DD" pada BusinessCard
- Tombol kunci (ikon gembok) di header BusinessCard → buka modal `PeriodLockManager`
- Hanya `business_manager` atau `both` yang dapat mengatur/membuka kunci periode

### 17.1.2 Posted ⇒ Jurnal Lengkap (Issue #46)

Transaksi **posted** wajib punya jurnal: multi-line, atau double-entry dengan dua akun berbeda. Draft boleh belum lengkap (fitur "Simpan Draft" di Quick Entry, impor baris tanpa akun, draft recurring). Aturannya satu fungsi, `satisfiesPostedJournal(tx) = tx.status !== 'posted' || isPostableDraft(tx)` di `src/lib/api/server/postableDraft.ts`, dengan pesan tunggal `INCOMPLETE_DRAFT_MESSAGE`.

| Jalur | Cara ditegakkan |
|-------|-----------------|
| **POST** `/api/transactions` (single-line) & `/api/sync/push` (create) | refine `createTransactionSchema` → 400, error di field `status` |
| Mobile: Tambah Transaksi | refine `createTransactionSchema` yang sama, di aplikasi |
| **POST** `/api/transactions/bulk` | refine per baris `bulkCreateTransactionsSchema` → 400 |
| **PUT** `/api/transactions/[id]` | dicek pada `{ ...existing, ...patch }` → 400; berlaku juga untuk superadmin |
| `/api/sync/push` (update) | sama dengan PUT; pelanggaran menjadi `conflicts` |
| **POST** `/[id]/post` & `/bulk-post` | `isPostableDraft` (kini mensyaratkan `is_double_entry`) |
| Bot Telegram (`updateHandler.ts`) | akun tak terdeteksi → simpan **draft** walau default bot `posted`, plus catatan ke user (`resolveBotStatus`) |
| RPC multi-line, `settle_transaction`, sinkron Shopee, modal awal bisnis | selalu menulis `is_multi_line`/`is_double_entry = true` dengan akun lengkap |

Lapisan DB: migration `156_posted_requires_journal` (constraint `transactions_posted_requires_journal`: `deleted_at IS NOT NULL OR status <> 'posted' OR is_multi_line OR is_double_entry`, plus `is_double_entry SET NOT NULL`) **diterapkan 13 Des 2026**. Invariant kini dijaga di dua lapis: aplikasi (pesan ramah, 400) dan DB (`check_violation` sebagai jaring terakhir). Kolom `status` default `'posted'`, jadi jalur tulis baru tetap wajib mengisi flag jurnal — kalau lupa, insert/update ditolak DB, bukan lolos diam-diam. Baris soft-deleted dikecualikan; konsekuensinya, 4 transaksi uji bot Telegram tanpa akun (dibuat 9 Apr 2026 di Hillside Studio & TELYUFOLK, dihapus 9 Apr–2 Mei 2026) tidak bisa di-restore — buat ulang dengan akun lengkap bila perlu.

### 17.2 Client Validation Details

`TransactionValidator.validate()`:

| Check | Type | Message |
|-------|------|---------|
| amount ≤ 0 | Error | "Jumlah harus lebih dari 0" |
| debit = credit | Error | "Akun debit dan kredit tidak boleh sama" |
| Invalid combination | Error | "Pasangan akun ini tidak lazim… uangnya masuk ke akun mana (debit) dan berasal dari akun mana (kredit)?" — sejak 3 Des 2026 memberi arah perbaikan, bukan sekadar "tidak sesuai aturan" |
| Revenue di debit | Warning | "Mendebit pendapatan akan mengurangi..." |
| Expense di credit | Warning | "Mengkredit beban akan mengurangi..." |

### 17.3 Smart Warnings

Sistem memberikan warning kontekstual:
- **Capital sebagai Revenue**: "Jika ini setoran modal, gunakan akun Ekuitas"
- **Withdrawal sebagai Expense**: "Jika ini penarikan pribadi, gunakan akun Prive"
- Teks warning tidak lagi memuat istilah Inggris dalam kurung ("(Equity)", "(Revenue)") — 3 Des 2026.
- `useAccountingGuidance` memakai `ERROR_MESSAGES.ACCOUNT_NOT_FOUND`, bukan salinan teks sendiri.
- **Revenue di-debit**: "Ini biasanya untuk koreksi atau retur penjualan"

### 17.4 Category Consistency Warnings

`validateCategoryConsistency()` di `transactionValidator.ts` mendeteksi ketidakcocokan antara category yang dipilih user dengan account type pair. Warning ditampilkan di UI journal entry (amber banner) tapi **tidak memblokir** transaksi.

| Account Type Pair | Expected Category | Warning jika salah |
|---|---|---|
| ASSET ← LIABILITY | FIN | "Transaksi pinjaman biasanya menggunakan FIN" |
| ASSET ← EQUITY | FIN | "Setoran modal biasanya menggunakan FIN" |
| ASSET ← REVENUE | EARN | "Pendapatan biasanya menggunakan EARN" |
| EXPENSE → ASSET | OPEX/VAR/TAX | "Pembayaran beban biasanya OPEX, VAR, atau TAX" |
| EXPENSE → LIABILITY | OPEX/VAR/TAX | "Beban terutang biasanya OPEX, VAR, atau TAX" |
| LIABILITY → ASSET | FIN | "Pembayaran hutang biasanya FIN" |
| EQUITY → ASSET | FIN | "Penarikan modal biasanya FIN" |
| ASSET → ASSET | CAPEX/VAR | "Pembelian aset biasanya CAPEX atau VAR" |

**PENTING**: Ini hanya warning, bukan error. Income statement tetap mengandalkan category as-is. Jika user mengabaikan warning dan salah pilih category, income statement akan terdampak tapi balance sheet tetap benar (karena balance sheet menggunakan account types, bukan categories).

### 17.5 Transaction Pattern Detection

15 pola transaksi yang dikenali dari keyword di nama transaksi (via `detectPatternFromName()` di `transactionPatterns.ts`):

| Pattern | Keywords | Debit | Credit |
|---------|----------|-------|--------|
| Bayar Pajak | pajak, pph, pbb, ppn, retribusi | EXPENSE | ASSET |
| Suntik Modal | modal (tanpa "pinjam"), investasi pemilik, setoran | ASSET | EQUITY |
| Bayar OPEX | listrik, gaji, internet, asuransi, maintenance, bayar sewa, sewa kantor, bensin, bbm | EXPENSE | ASSET |
| Terima Pendapatan | sewa, rental, pendapatan, jual, pemasukan, fee | ASSET | REVENUE |
| Terima Pinjaman | pinjaman, kredit, kpr | ASSET | LIABILITY |
| Bayar Hutang | cicilan, angsuran; utang/pinjaman/kredit/kpr + bayar/lunas | LIABILITY | ASSET |
| Bayar Variable Cost | cleaning, supplies, komisi, bahan baku, persediaan, stok, packaging | EXPENSE | ASSET |
| Beli Aset | beli + furniture/komputer/ac/peralatan/kendaraan/motor/mobil; renovasi | ASSET | ASSET |
| Penarikan Prive/Dividen | prive, dividen, dividend, pribadi, penarikan | EQUITY | ASSET |
| Retur Pendapatan | (via account type match) | REVENUE | ASSET |
| Penggantian Biaya | (via account type match) | ASSET | EXPENSE |
| Beban Terutang | terutang, accrued, belum dibayar | EXPENSE | LIABILITY |
| Realisasi Pendapatan Dimuka | (via entry type selection) | LIABILITY | REVENUE |
| Pendapatan Diterima Dimuka | diterima dimuka, deposit, uang muka | ASSET | LIABILITY |
| Reklasifikasi Hutang | reklasifikasi, reclassif | LIABILITY | LIABILITY |

Aturan yang menentukan saat beberapa keyword bertemu:

- Nama yang **diawali** pajak, boleh didahului "bayar" atau "setoran", selalu Bayar Pajak ("pajak penjualan", "setoran PPN").
- "piutang", "harga pokok", dan "hpp" tidak punya pola, jadi hasilnya `null`.
- "beli", "pembelian", dan "komisi penjualan" menandai biaya, jadi "beli barang untuk dijual" bukan pendapatan.
- "bunga" bukan pinjaman dan bukan pelunasan, karena tidak mengubah sisa hutang.
- "setoran" diperiksa paling akhir, jadi "setoran penjualan" tetap pendapatan.
- Keyword pendek (`ac`, `fee`, `hpp`) harus kata utuh, lewat `hasWord()`: "snack" bukan AC, "coffee" bukan fee.

**Akun dari pola (`src/lib/import/smartResolver.ts`).** Dipakai Smart Import, AXION Agent, dan bot Telegram.

| Hal | Aturan |
|-----|--------|
| Akun yang boleh dipakai | Sub-akun aktif (`postableAccounts()`). Akun induk hanya judul kelompok, kecuali di bagan akun lama yang tidak memakai induk. |
| Memilih akun | Dari penandanya: `isCashAccount`, `is_stock`, `is_dividend`, `is_operating_payable`, dan `default_category`. Kode bawaan hanya urutan preferensi. |
| Akun tidak bisa dipastikan | Sisi itu dikosongkan, bukan diisi akun sembarang. Transaksinya menjadi draft. |
| Kategori sudah diputuskan AI atau user | `resolveForCategory()`: akunnya mengikuti kategori itu. Deskripsi hanya dipakai bila menunjuk kategori yang sama. |
| User mengganti kategori di pratinjau Smart Import | `accountsForCategory()`: akunnya mengikuti kategori baru, tapi kas atau banknya tetap yang tadi. Pasangan akun yang sudah cocok dengan kategori itu tidak diubah. |
| Label "Auto" (`high`) | Hanya bila polanya dikenali, kedua akunnya pasti, dan tidak ada kata yang membalik arti ("refund", "belum dibayar", "deposit"). |

---

## 18. Category-to-Report Matrix (Cross-Category Summary)

Tabel ini memetakan setiap kategori transaksi — **termasuk sub-tipe** — ke dampaknya di setiap laporan keuangan. Informasi ini sebelumnya tersebar di Section 5-8 dan 12-13. Section ini menjadi referensi cepat satu halaman.

### 18.1 Master Matrix

| Kategori | Sub-tipe | Debit | Credit | Income Statement | Balance Sheet | Cash Flow |
|----------|----------|-------|--------|------------------|---------------|-----------|
| **EARN** | Pendapatan tunai | ASSET (Kas/Bank) | REVENUE | `totalEarn` → Revenue (top line) | +Cash, +Revenue → Retained Earnings | Operating (+) |
| **EARN** | Realisasi pendapatan dimuka | LIABILITY | REVENUE | `totalEarn` → Revenue | -Liability, +Revenue → Retained Earnings | Tidak ada cash movement |
| **EARN** | Pelunasan piutang (settlement) | ASSET (Kas/Bank) | ASSET (Piutang) | **TIDAK MASUK** (revenue sudah diakui saat piutang) | +Cash, -Piutang (tukar aset) | **Operating (+)** ← IAS 7.14: trade receivable |
| **EARN** | Retur pendapatan | REVENUE | ASSET (Kas/Bank) | Mengurangi `totalEarn` | -Cash, -Revenue → Retained Earnings | Operating (-) |
| **OPEX** | Bayar tunai | EXPENSE | ASSET (Kas/Bank) | `totalOpex` → Operating Expenses | -Cash, +Expenses → kurangi Retained Earnings | Operating (-) |
| **OPEX** | Beban akrual | EXPENSE | LIABILITY | `totalOpex` → Operating Expenses | +Liability, +Expenses → kurangi Retained Earnings | **Tidak masuk** (non-cash) |
| **OPEX** | Bayar hutang usaha (settlement) | LIABILITY (Hutang Usaha) | ASSET (Kas/Bank) | **TIDAK MASUK** (expense sudah diakui saat akrual) | -Cash, -Liability | **Operating (-)** ← IAS 7.14: trade payable |
| **VAR** | **HPP / COGS** (Dr EXPENSE) | EXPENSE | ASSET (Kas/Bank) | `totalVar` → Cost of Goods Sold | -Cash, +Expenses → kurangi Retained Earnings | Operating (-) |
| **VAR** | **Beli Persediaan** (Dr ASSET) | ASSET (Inventory) | ASSET (Kas/Bank) | **TIDAK MASUK** (tetap di neraca) | -Cash, +Inventory | Investing (-) |
| **CAPEX** | Beli aset tetap | ASSET (Fixed) | ASSET (Kas/Bank) | **TIDAK MASUK** | -Cash, +Fixed Assets (tukar aset, total sama) | Investing (-) |
| **DEPR** | Beban Penyusutan (on-the-fly) | — | — | `totalDepreciation` → Operating Expenses (di bawah OPEX) | -Fixed Assets (contra-asset), -Retained Earnings | **Tidak masuk** (non-cash expense) |
| **TAX** | Bayar pajak | EXPENSE | ASSET (Kas/Bank) | `totalTax` → Tax Expense | -Cash, +Expenses → kurangi Retained Earnings | Operating (-) |
| **FIN** | **Suntik Modal** (Cr EQUITY) | ASSET (Kas/Bank) | EQUITY | **TIDAK MASUK** | +Cash, +Equity (modal disetor) | Financing (+) |
| **FIN** | **Prive / Dividen** (Dr EQUITY) | EQUITY | ASSET (Kas/Bank) | **TIDAK MASUK** | -Cash, -Equity (penarikan pemilik) | Financing (-) |
| **FIN** | **Terima Pinjaman** (Cr LIABILITY) | ASSET (Kas/Bank) | LIABILITY | **TIDAK MASUK** | +Cash, +Liability | Financing (+) |
| **FIN** | **Bayar Pinjaman** (Dr LIABILITY) | LIABILITY | ASSET (Kas/Bank) | **TIDAK MASUK** | -Cash, -Liability | Financing (-) |
| **FIN** | **Beban Bunga** (Dr EXPENSE) | EXPENSE | ASSET / LIABILITY | `totalInterest` → Financing Costs | +Expenses → kurangi Retained Earnings | Operating (-) |
| **FIN** | **Piutang Talangan** (Dr ASSET, `default_category='FIN'`) | ASSET (Talangan) | ASSET (Kas/Bank) | **TIDAK MASUK** (bukan pendapatan) | -Cash, +Piutang Talangan (tukar aset) | **Financing (-)** |
| **FIN** | **Pelunasan Talangan** (Cr ASSET, `default_category='FIN'`) | ASSET (Kas/Bank) | ASSET (Talangan) | **TIDAK MASUK** | +Cash, -Piutang Talangan | **Financing (+)** |
| **FIN** | Reklasifikasi hutang | LIABILITY | LIABILITY | **TIDAK MASUK** | Net zero (pindah antar liability) | **Tidak masuk** (non-cash) |

> **Catatan deteksi trade receivable / operating payable** (untuk klasifikasi Cash Flow): Sejak migration 085, klasifikasi dipakai dari flag eksplisit `accounts.is_trade_receivable` (ASSET) dan `accounts.is_operating_payable` (LIABILITY), dengan fallback ke heuristic nama akun + `default_category`. Detail di [Section 8](#8-cash-flow-logic). Helper terpusat di [`src/lib/accounting/classification.ts`](../src/lib/accounting/classification.ts).

### 18.2 Kategori dengan Split (Sub-tipe)

Tiga kategori memiliki perilaku berbeda tergantung **tipe akun** yang di-debit/credit:

#### VAR Split — Inventory vs COGS

```
VAR + Dr ASSET (Persediaan)  → Pembelian stok → TIDAK masuk Income Statement
VAR + Dr EXPENSE (HPP)       → Harga Pokok Penjualan → MASUK Income Statement

Konversi: Saat penjualan (EARN), stok yang dipilih via InventoryPicker
          diubah dari Dr Persediaan (ASSET) → Dr HPP (EXPENSE)
          Dilacak via meta.sold_stock_ids
```

Deteksi di `calculateFinancialSummary()`:
```typescript
case 'VAR':
  if (t.is_double_entry && t.debit_account?.account_type === 'ASSET') {
    break; // Inventory purchase — skip from income statement
  }
  summary.totalVar += amount; // COGS — masuk income statement
```

#### FIN Split — Interest vs Non-Interest

```
FIN + Dr EXPENSE  → Beban bunga → MASUK Income Statement (totalInterest)
FIN + Dr/Cr lain  → Modal/Hutang/Prive → TIDAK masuk Income Statement
```

Deteksi di `calculateFinancialSummary()`:
```typescript
case 'FIN':
  summary.totalFin += amount; // Semua FIN → untuk Cash Flow
  if (t.is_double_entry && t.debit_account?.account_type === 'EXPENSE') {
    summary.totalInterest += amount; // Hanya bunga → untuk Income Statement
  }
```

**Dampak ke formula:**
```
netProfit = totalEarn - totalOpex - totalVar - totalTax - totalInterest - totalDepreciation
                                                          ↑ bukan totalFin
```

#### EQUITY Split — Modal vs Prive/Dividen

Di **Balance Sheet**, EQUITY di-track terpisah:

```
Cr EQUITY → totalEquityCredit (suntik modal masuk)
Dr EQUITY → totalEquityDebit  (prive/dividen keluar)

totalEquity = (totalEquityCredit - totalEquityDebit) + retainedEarnings
            = netEquityMovements + (totalRevenue - totalExpenses - accumulatedDepreciation)
```

Di **Quick Entry**, arah transaksi ditentukan dari **keyword nama akun**:

```
EQUITY + nama mengandung "prive" / "drawing" / "dividen" / "dividend"
  → Dr EQUITY / Cr Kas  → Uang KELUAR (penarikan pemilik)

EQUITY lainnya (modal, setoran, investasi, dsb)
  → Dr Kas / Cr EQUITY  → Uang MASUK (suntik modal)
```

Di **Cash Flow**, keduanya masuk bucket **Financing**:
```
Dr Kas / Cr EQUITY  → Financing (+)  — modal masuk
Dr EQUITY / Cr Kas  → Financing (-)  — prive keluar
```

### 18.3 Quick Entry — Perilaku Per Tipe Akun

| Tipe Akun Dipilih | Keyword Khusus | Resolusi | Label UI | Arah Kas | Kategori |
|---|---|---|---|---|---|
| REVENUE | — | Dr Kas / Cr Revenue | "Uang Masuk" | IN | EARN |
| EXPENSE | — | Dr Expense / Cr Kas | "Uang Keluar" | OUT | OPEX* |
| EXPENSE | `default_category='VAR'` | Dr Expense / Cr Kas | "Uang Keluar" | OUT | VAR |
| EXPENSE | `default_category='TAX'` | Dr Expense / Cr Kas | "Uang Keluar" | OUT | TAX |
| ASSET (non-kas) | — | Dr Asset / Cr Kas | "Beli Aset" | OUT | CAPEX |
| ASSET (non-kas) | `default_category='VAR'` | Dr Asset / Cr Kas | "Beli Aset" | OUT | VAR |
| LIABILITY | — | Dr Kas / Cr Liability | "Terima Pinjaman" | IN | FIN |
| EQUITY | `prive/drawing/dividen` | Dr Equity / Cr Kas | "Penarikan Prive" | OUT | FIN |
| EQUITY | lainnya | Dr Kas / Cr Equity | "Suntik Modal" | IN | FIN |

*\*EXPENSE tanpa `default_category` = OPEX (fallback default)*

### 18.4 Formula Ringkasan

```
┌─────────────────────────────────────────────────────────┐
│                   INCOME STATEMENT                       │
│                                                         │
│  Revenue (EARN)                                         │
│  - COGS (VAR, dr EXPENSE only)                          │
│  ─────────────────────────────                          │
│  = Gross Profit                                         │
│  - Operating Expenses (OPEX)                            │
│  - Beban Penyusutan (PSAK 16, on-the-fly)               │
│  ─────────────────────────────                          │
│  = Operating Income                                     │
│  - Interest (FIN, dr EXPENSE only)                      │
│  ─────────────────────────────                          │
│  = EBT (Earnings Before Tax)                            │
│  - Tax (TAX)                                            │
│  ─────────────────────────────                          │
│  = Net Income                                           │
│                                                         │
│  TIDAK MASUK: CAPEX, VAR(inventory), FIN(modal/hutang)  │
└─────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────┐
│                    BALANCE SHEET                          │
│                                                         │
│  Assets = Cash + Inventory + Fixed Assets + Other        │
│  Liabilities = Hutang                                    │
│  Equity = (Modal - Prive) + Retained Earnings            │
│         = (ΣCr EQUITY - ΣDr EQUITY)                     │
│           + (Revenue - Expenses - Acc. Depreciation)     │
│                                                         │
│  CHECK: |Assets - (Liabilities + Equity)| < 0.01        │
└─────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────┐
│                    CASH FLOW                              │
│                                                         │
│  Operating  = EARN - OPEX - VAR(cogs) - TAX - Interest   │
│             + Pelunasan Piutang (trade receivable)        │
│             - Bayar Hutang Usaha (trade payable)          │
│  Investing  = -CAPEX - VAR(inventory) ± aset non-cash    │
│  Financing  = +Modal + Pinjaman - Bayar Hutang Bank      │
│             - Prive                                      │
│  ─────────────────────────────                          │
│  Net Cash Flow = Operating + Investing + Financing       │
│  Closing = Opening + Net Cash Flow                       │
│                                                         │
│  Sub-classification (IAS 7 / PSAK 2):                    │
│    Counter ASSET → Operating jika piutang usaha          │
│                  → Investing jika lainnya                 │
│    Counter LIABILITY → Operating jika hutang usaha       │
│                      → Financing jika lainnya             │
└─────────────────────────────────────────────────────────┘
```

---

## 19. Audit Findings & Known Issues

### All Previously Reported Issues — RESOLVED

| Issue | Description | Status | Fixed |
|-------|-------------|--------|-------|
| #1 | CAPEX dalam Net Profit | RESOLVED | Net profit formula: `EARN - OPEX - VAR - TAX - totalInterest` |
| #2 | Label EBITDA Misleading | RESOLVED | Label diganti "OPERATING INCOME" |
| #3 | EBIT Includes CAPEX | RESOLVED | EBIT dihapus, Operating Income → EBT → Net Income |
| #4 | Legacy FIN Math.abs | RESOLVED → jalur dihapus (#46) | Menggunakan raw value, bukan Math.abs |
| #5 | Revenue Debit di Balance Sheet | RESOLVED | Handle REVENUE debit dan EXPENSE credit |
| #6 | detectCategory Priority Salah | RESOLVED | Cash/Bank accounts di-skip saat priority check |
| #7 | Legacy FIN selalu masuk totalInterest | RESOLVED → jalur dihapus (#46) | Hanya keyword "bunga"/"interest" yang masuk interest (via `isInterestKeyword`) |
| #8 | calculateInitialCapital range 1200 = Bank | RESOLVED | Diganti `default_category === 'CAPEX'` |
| #9 | detectCategory EXPENSE hardcode OPEX | RESOLVED | Deteksi kode akun: 52xx→VAR, 53xx→TAX, sisanya OPEX |
| #10 | Legacy FIN semua masuk totalLiabilities | RESOLVED → jalur dihapus (#46) | `classifyLegacyFin()` heuristik: equity/liability_in/liability_out/interest |
| #11 | Legacy FIN opening balance selalu +amount | RESOLVED → jalur dihapus (#46) | Opening balance menggunakan `classifyLegacyFin()` untuk arah cash |
| #7 | Fixed Asset Code Range Fragile | RESOLVED | Logic berbasis account_type, bukan hardcoded range |
| #8 | Cash Flow Tidak Double-Entry Aware | RESOLVED | Dual-mode: double-entry + category fallback |
| #9 | Inventory Purchase Masuk COGS | RESOLVED | VAR + debit ASSET = inventory, di-skip dari Income Statement |
| #10 | Account Code Keluar Range (e.g. 6000) | RESOLVED | Smart auto-code generation: selalu dalam range parent |
| #11 | RLS Infinite Recursion | RESOLVED | SECURITY DEFINER functions: `get_my_business_ids()`, `is_business_manager()` |
| #12 | Creator Bisnis Tidak Terlihat di Members | RESOLVED | `getBusinessMembers()` fetch `created_by` dari tabel `businesses` jika tidak ada di `user_business_roles` |
| #13 | Non-Creator Bisa Klik Edit Bisnis | RESOLVED | Tombol Edit/Archive/Restore hanya muncul jika `created_by === user.id` |
| #14 | Views bypass RLS (SECURITY DEFINER default) | RESOLVED | Migration 021: Recreate semua views dengan `security_invoker = true` |
| #15 | Cash Flow: Piutang usaha masuk Investing | RESOLVED | Sub-classification per IAS 7: trade receivable → Operating, trade payable → Operating |
| #16 | Tidak ada depreciation untuk aset tetap | RESOLVED | Straight-line depreciation (PSAK 16) on-the-fly — Section 16 |
| #17 | Cash Flow Opening Balance hanya pakai capital | RESOLVED | Multi-year aware: hitung dari semua cash movements sebelum startDate |
| #18 | Scenario Modeling baseline tidak include depreciation | RESOLVED | Baseline include periodDepreciation, constant di scenarios |
| #19 | Docs: Retained Earnings formula tidak include depreciation | RESOLVED | Code sudah benar, docs diupdate: `retainedEarnings = revenue - expenses - accumulatedDepreciation` |
| #20 | VAR-Inventory double-count di dashboard charts (Monitoring, ExpenseBreakdown, KPI sparkline, avgMonthlyExpense) | RESOLVED | Lihat detail di bawah |
| #21 | Label UI `is_stock` ambigu (stock = inventory atau saham?) + DB tidak proteksi flag salah lokasi | RESOLVED | Lihat detail di bawah |
| #22 | Trade Receivable/Payable detection via keyword heuristic (fragile) | RESOLVED | Migration 085 — flag `is_trade_receivable` & `is_operating_payable` di tabel `accounts`. Helper `src/lib/accounting/classification.ts` flag-first dengan heuristic fallback. Toggle eksplisit di AccountForm. |
| #23 | Closing entry manual merusak presentasi ekuitas Balance Sheet | RESOLVED | Lihat detail di bawah |
| #24 | `capital_investment` double-count di Neraca saat data legacy bercampur dgn transaksi modal otomatis | RESOLVED | Legacy branch hanya menyuntik `capital` bila ekuitas belum dibukukan dari double-entry/multi-line. Lihat detail di bawah |
| #25 | Tombol pelunasan (settlement) hilang setelah transaksi piutang/hutang multi-line diedit | RESOLVED | Detector `is*Transaction` mengecek cabang `is_double_entry` lebih dulu, padahal multi-line punya `is_double_entry=TRUE` + akun NULL. Urutan dibalik: cek `is_multi_line` dulu. Lihat detail di bawah |
| #26 | Outstanding/settlement amount piutang multi-line memakai header `amount` (gross), bukan baris piutang (net) | RESOLVED | Client: `getOutstandingAmount` hitung net debit baris receivable via `getReceivableLineAmount`. **Server (migr 100):** RPC `settle_transaction` kini hitung `v_outstanding` net dari `journal_lines` untuk multi-line — sebelumnya gross → settlement multi-line ditolak/over-book. Lihat detail di bawah |
| #27 | Batch fix audit 2026-06-11: IS tidak tie-out ke Neraca (retur, reimbursement, akrual, depresiasi off-by-one), chart bulanan double-count, settlement payable gross, salah pilih akun piutang penjualan campuran | RESOLVED | Lihat detail di bawah (ACC-H1–H7, ACC-M1, ACC-M11) + hardening keamanan migr 102 |
| #28 | DB drift: RPC `settle_transaction` ter-deploy adalah versi lama/rusak — referensi kolom `accounts.is_trade_payable` (tidak ada; benar `is_operating_payable`) → SEMUA pelunasan crash `column a.is_trade_payable does not exist`; juga hilang auth-check role, `settlement_of_transaction_id`, & logika FX/multi-line | RESOLVED | Migr 110 me-`CREATE OR REPLACE` `settle_transaction` agar PERSIS = repo migr 107. Lihat detail di bawah |
| #29 | Bug-hunt 03 Juli 2026: (a) guard `isPostableDraft` memblokir SEMUA draft jurnal multi-line (akun header wajib NULL by constraint); (b) draft ber-`sold_stock_ids` diposting tanpa konversi Persediaan→HPP; (c) BookingModal "Tandai Lunas" mencatat snapshot booking lama, bukan nilai form yang tampil | RESOLVED | (a) guard sadar `is_multi_line`; (b) `convertPendingSoldStock()` saat posting; (c) simpan form dulu lalu mark paid. Lihat detail di bawah |
| #30 | Hardening kalender (lanjutan bug-hunt): (a) `unitsCount` KPI & dropdown unit memakai SEMUA item katalog aktif — rate plan/add-on menggelembungkan denominator occupancy/RevPAR; (b) proteksi double-booking hanya client-side (debounced, rawan race); (c) `markBookingPaid` non-atomik — gagal tautkan = transaksi EARN orphan, retry menggandakan pendapatan | RESOLVED | Migr 115: flag `catalog_items.is_bookable_unit` + exclusion constraint `bookings_no_double_booking`; re-fetch + kompensasi soft-delete di `markBookingPaid`. Lihat detail di bawah |
| #31 | Bug-hunt ronde 2 (03 Jul 2026): (a) PRIVASI — hapus riwayat sesi agent hanya menghapus copy Supabase; ringkasan sesi + embedding di GCP `agent_memories` tetap bisa di-recall via `recall_memory`; (b) POS checkout tanpa `sales_channel`; (c) `skipped` bulk-post menghitung id non-draft sebagai "belum lengkap"; (d) banner "Tarik ke kalender" tidak menghitung txn ber-`check_in` tanpa `nights`; (e) URL feed iCal di-fetch server-side tanpa validasi (SSRF) | RESOLVED | (a) `deleteSessionMemories()` di semanticMemory dipanggil dari `deleteSession` (best-effort, log bila gagal) — **tidak berlaku lagi sejak 19 Agt 2026**: seluruh semantic memory dicabut (§26.8), jadi tidak ada lagi copy GCP yang bisa tertinggal dan Supabase kembali jadi satu-satunya store; (b) `sales_channel: 'offline'`; (c) skipped = hanya draft gagal `isPostableDraft`; (d) kriteria banner = `reconcileStayTransactions` (nights ATAU check_in, exclude settlement); (e) `isSafeFeedUrl()`: wajib https, tolak host lokal/privat. Dead code `getUpcomingBookings` dihapus |
| #33 | **Sumber input booking salah** (keputusan produk user 05 Jul 2026): booking diinput manual di kalender ("+ Booking"), padahal kalender = tampilan owner/investor, bukan pintu input. Booking seharusnya mengalir dari sumber nyata (transaksi EARN yang di-flag & inquiry omnichannel) | RESOLVED | Migr 118: `check_in/out` nullable (penampungan) + channel 'website'. Grid booking read-only (hapus "+ Booking"/klik-buat). `AddToCalendarButton` di TransactionDetailModal → `createBookingFromTransaction` (LUNAS, ke penampungan bila tanpa tanggal); `HoldingPanel` "Perlu tindak lanjut" utk isi tanggal. `/api/public/booking-inquiry` + hook OmnichannelWidget (TENTATIF, channel website). `BookingModal` edit-only (harga/channel terkunci utk lunas, tanggal editable). Lead→Booking dihapus. Bonus: chip `meta.catalog_item` di Quick Entry. Section 27.5 |
| #34 | **SCE tidak tie-out ke Neraca — tarik modal akun `is_stock` dihitung dua kali** (11 Jul 2026, data real Hillside Studio): transaksi `Dr Modal Papah (is_stock) / Cr Bank, Rp 2jt` ("Tarik modal renov"). `calculateBalanceSheet` melempar SEMUA debit ekuitas ke `totalEquityDebit` → mengurangi retained earnings; sementara SCE cap table (`accumulateStockMovements`) juga mengurangkan debit akun stock dari kolom modal pemilik. Karena `sceClosingEquity = totalClosingCapital + retainedClosing` (RE dibaca dari neraca yang sudah dikurangi 2jt), tarik modal dikurangi **dua kali** → SCE lebih rendah Rp 2jt dari equity neraca → warning "Does not match Balance Sheet" (padahal neraca sendiri balance). | RESOLVED | `calculateBalanceSheet` memecah debit ekuitas: debit akun `is_stock` → `totalStockDebit` (kurangi CAPITAL, `netEquityMovements = totalEquityCredit − totalStockDebit`); debit `is_dividend`/equity biasa → `totalNonStockEquityDebit` (kurangi RE). `equity.capital` kini net. `totalEquity` nilainya identik (hanya pindah garis) → neraca tetap balance & SCE tie-out. `netIncome` SCE kini murni laba operasi (tak tercemar tarik modal → entitlement dividen lebih akurat). Efek tampilan: Retained Earnings naik sebesar tarik modal (mis. −29.970.383 → −27.970.383), owner capital turun; total tetap. Section 6.3/6.4/23.4. Regression test di `calculateBalanceSheet.test.ts` & `calculateStatementOfChangesInEquity.test.ts` |
| #35 | **Bug-hunt bundle Calendar↔Service↔Omnichannel pasca migr 124** (23 Jul 2026, data real: Hillside punya base weekday/weekend; Kosanku & elvéa punya unit tapi 0 item main): 3 tempat masih memakai `business_units.rate_item_id`/`unit.rate_item` yang DEPRECATED sejak migr 124 → harga salah / config diabaikan. (1) `BookingModal` auto-quote booking belum-lunas: `rateQuoteActive = !!unit.rate_item_id` + `quoteStay(default_price flat)` → utk unit tanpa rate_item auto-quote mati; utk yang punya (Unit 1026 masih menunjuk item weekday lama) → semua malam dihitung 350k, weekend 450k diabaikan. (2) `markBookingPaid` pilih akun pendapatan dari `unit.rate_item.revenue_account_id` → item weekday host dg akun pendapatan kustom diabaikan (jatuh ke 4100). (3) `CatalogPanel` catch semua unique-violation → toast "SKU dipakai", padahal migr 124 menambah index `idx_catalog_items_unit_rate_kind` (dobel weekday/weekend/monthly per unit) → pesan menyesatkan. | RESOLVED | (1) `BookingModal` terima prop `baseRates` (dari `CalendarLauncher`) + pakai `quoteStayV2` (weekday/weekend by hari + monthly >27 mlm). (2) helper `resolveUnitRevenueAccountId(unitId)` di `bookings.ts`: query item `service_role='main'` unit (weekday→weekend→any) yg punya `revenue_account_id`, fallback default 4100. (3) handler bedakan `msg.includes('unit_rate_kind')` → `tc.errorRateKindTaken`, selain itu SKU. Verifikasi: unit tanpa base (Kosanku/elvéa) degradasi mulus (grid sembunyikan harga, publik skip blok, booking-inquiry total 0 tanpa crash) — 3+3 unit test resolver/widget. `unit.rate_item` tak lagi jadi dependensi fungsional di mana pun. |
| #32 | **Model kalender salah** (ditemukan via review user 05 Jul 2026): migr 113/115 memperlakukan `catalog_items` (layanan/rate plan — data real Hillside: "Weekday/Weekend Daily Rent", "Cleaning Service", "Monthly Rent") sebagai UNIT FISIK yang dibooking. Akibat: (a) proteksi double-booking `EXCLUDE` di-scope per `catalog_item_id` — booking rate plan berbeda pada tanggal sama TIDAK saling blok padahal properti fisik sama; (b) `unitsCount` occupancy/RevPAR dihitung dari jumlah catalog item, bukan unit fisik; (c) tidak ada cara merepresentasikan bisnis dengan benar-benar >1 properti | RESOLVED | Migr 117: tabel baru `business_units` (properti fisik, `rate_item_id` per-unit menunjuk 1 catalog_item sbg sumber harga). `bookings.unit_id` menggantikan `catalog_item_id`; `unit_daily_rates` direkey ke `unit_id`. Backfill: 1 unit default/bisnis akomodasi, seluruh booking existing ditaut. `catalog_items.is_bookable_unit`+`ical_import_url` dihapus (pindah semantik ke `business_units`); `businesses.calendar_rate_item_id` dihapus (pindah ke `business_units.rate_item_id`, per-unit). Exclusion constraint di-scope ulang ke `unit_id`, dikecualikan juga `date_estimated=true` (2 pasang booking legacy ternyata beririsan setelah ditaut unit fisik — tanggal tebakan, bukan bukti >1 unit). UI: >1 unit aktif → pemilih unit (`<Tabs>`), board/KPI/kalender-harga/BookingModal semua di-scope ke unit terpilih; `UnitManagerModal` baru (tambah/rename/hapus unit, set rate_item + iCal per unit). AI concierge & halaman publik disesuaikan (quote per unit; publik = unit pertama, MVP). Lihat Section 27.5/27.6 |
| #36 | **Card "Business Capital" salah label, bukan salah hitung** (13 Agt 2026, laporan user data real Ventures): sejak migr 077 card diisi `capital_investment + CAPEX` — CAPEX = belanja modal (aset tetap), jauh lebih sempit dari "modal usaha" yang mencakup modal kerja (kas, piutang, **persediaan**). Migr 128 memperketat definisi CAPEX dengan benar dan justru menyingkap mismatch-nya: bisnis yang seluruh modalnya berputar di persediaan tampil **Rp 0** (Ventures 432,1jt → 0; isinya 407jt persediaan + 25,5jt piutang) | RESOLVED | Migr 132: RPC baru `get_total_assets_by_business()` → **total aset** (kas + piutang + persediaan + aset tetap neto), meniru `calculateBalanceSheet()` termasuk `journal_lines`, filter posted, `isClosingEntry`, & penyusutan. `capital_investment` turun jadi fallback (hanya bila bisnis belum punya transaksi) — modal awal sudah dibukukan otomatis, senada Issue #24. Nilai negatif tidak di-clamp: More&Tea −6,3jt menyingkap belanja tercatat tanpa sumber dana. Lihat detail di bawah |
| #38 | **Deteksi hutang masih keyword-based di satu jalur — kambuhnya Issue #22** (27 Agt 2026, laporan user data real Ventures): `isPayableTransaction()` jalur multi-line hanya menguji `account_type === 'LIABILITY'`, tapi jalur double-entry sederhana menambah tes nama `/hutang|utang|payable/i`. Pinjaman Jenius Flexi Cash yang dicatat 2 baris (`Dr Bank / Cr 2100 Flexi Cash`) gagal tes nama → hilang dari picker "Pilih hutang yang mau dibayar", padahal pencairan sejenis yang dicatat 3 baris (Crisis 1/2, PaCCko) muncul normal. Migrasi 085 (Issue #22) memasang flag `is_operating_payable` tapi tidak menjangkau detektor settlement ini | RESOLVED | `isAnyPayableAccount()` baru di `classification.ts` (mirror `isAnyReceivableAccount()`), dipakai kedua jalur `isPayableTransaction()` + `getPayableAccountId()`. Regression test `tests/unit/isPayableTransaction.test.ts` mengunci kesetaraan kedua jalur. Lihat detail di bawah |
| #39 | **Tiga lubang hak akses di lapisan RLS** (17 Sep 2026, audit mandiri via Supabase advisor — bukan laporan user). (a) `transactions` punya policy tangkap-semua `Users can manage transactions` (FOR ALL, hanya menguji keanggotaan tanpa filter role) yang membatalkan tiga policy RBAC di sebelahnya → **investor bisa UPDATE/DELETE transaksi** lewat PostgREST; UI & route handler menahan, RLS tidak. (b) `user_business_roles` punya dua policy INSERT yang syaratnya hanya `user_id = auth.uid()` — tanpa batasan business_id maupun role → **siapa pun yang terdaftar bisa mengangkat diri jadi `superadmin` di bisnis mana pun**; tidak ada trigger penjaga (`prevent_default_role_self_promotion` hanya menempel di `profiles.default_role`). (c) `businesses` punya dua policy SELECT selimut (`USING (true)` dan `USING (is_archived = false)`) yang membatalkan `businesses_read` → tiap user yang login membaca SELURUH kolom SEMUA bisnis, termasuk `ical_feed_token`, `qris_image_url`, `property_address`, `registered_address` | RESOLVED | Migr 148 & 149. (a) policy tangkap-semua dicabut; aman karena peran `'both'` tidak bisa ada (CHECK constraint + `normalizeRole()` memetakannya ke `superadmin`), jadi ketiga policy tersisa sudah mencakup semua peran. (b) kedua policy self-insert dicabut, diganti `Creator can claim own business` yang mensyaratkan `businesses.created_by = auth.uid()`; jalur gabung yang sah tidak terpengaruh karena `use_invite_code()` SECURITY DEFINER menembus RLS dan mengambil role dari kode undangan. (c) kedua policy selimut dicabut; daftar untuk `/join-business` pindah ke `GET /api/businesses/discoverable` (admin client, hanya `id`/`business_name`/`logo_url`/`capital_investment`). Lihat detail di bawah |
| #41 | **Kuantitas crypto tidak ikut transaksi beli/jual** (4 Des 2026, laporan user data real AXION Ventura): BTC tampil 0,000006 Coin, avg Rp439 miliar/coin, P/L −99,78%, padahal posisi riil 0,00262337. Unit crypto diambil dari `catalog_items.asset_lot_size` yang diisi manual, bukan SUM transaksi. Dugaan awal "transaksi USD diabaikan" ternyata keliru | RESOLVED | Override dicabut: crypto memakai SUM transaksi seperti kelas lain, rasio lot dikunci 1. Lihat detail di bawah |
| #42 | **Pendapatan piutang bertanggal ke depan hilang dari chart dashboard** (4 Des 2026, laporan user data real Hillside Studio): KPI Revenue Desember Rp5.168.461 tapi titik Dec di Monitoring Overview Rp0 dan Expense Breakdown hanya Subscription. Dua bug terpisah — lihat detail di bawah | RESOLVED | `buildMonitoringDataPoints` tanpa batas "hari ini"; `ExpenseBreakdownChart` membaca `journal_lines` |
| #43 | **CoA default kehilangan flag & akun sejak migr 090 — Arus Kas bisnis baru kosong** (11 Des 2026, audit clean code — bukan laporan user): redefinisi `create_default_accounts` di migr 090 menyalin versi lama, sehingga 1100/1200 tanpa `is_cash_equivalent`, 3100 tanpa `is_stock`, tanpa 3200, tanpa 4200/5400. Satu bisnis aktif punya 206 baris jurnal di Cash/Bank tanpa flag | RESOLVED | Migr 154–155: fungsi dipulihkan + backfill. Lihat detail di bawah |
| #44 | **Laporan PDF Telegram membaca akun parsial — Arus Kas kosong, jurnal multi-baris tak terhitung** (11 Des 2026, audit clean code — bukan laporan user): `reportGenerator.ts` mengambil transaksi dari view `active_transactions` dengan kolom akun parsial (tanpa `is_cash_equivalent`, `default_category`, `is_stock`) dan tanpa `journal_lines` | RESOLVED | `postedTransactionsQuery()`: tabel `transactions` + `accounts(*)` + `journal_lines`, hanya posted. Lihat detail di bawah |
| #45 | **PUT transaksi double-entry bisa memindahkan transaksi ke periode terkunci** (11 Des 2026, audit clean code — bukan laporan user): `PUT /api/transactions/[id]` hanya mengecek tanggal **lama** terhadap `closed_until_date`, padahal `updateTransactionSchema` mengizinkan `date` berubah. Jalur multi-line (RPC) dan sync sudah mengecek tanggal lama & baru. Laten: belum ada bisnis yang mengunci periode (0/15). | RESOLVED | Lihat detail di bawah |
| #46 | **Transaksi posted tanpa jurnal masih bisa tercipta, lalu dibaca lewat heuristik kata kunci** (11 Des 2026, audit clean code — bukan laporan user): bot Telegram dengan status default `posted` menyimpan transaksi posted tanpa akun saat resolver gagal; `PUT {status:'posted'}` dan update `sync/push` melewati guard `/post`; `isPostableDraft` tidak mengecek flag `is_double_entry`. Laporan membaca baris seperti itu lewat `classifyLegacyFin` (mis. "Pinjaman modal kerja" → ekuitas karena kata "modal"). Laten: 0 dari 1.879 transaksi aktif. | RESOLVED (aplikasi 11 Des; constraint DB migr 156 diterapkan 13 Des 2026) | Lihat detail di bawah |
| #47 | **Kolom rekonsiliasi tidak pernah ada di DB produksi — aksi `/reconciliation` pasti error** (11 Des 2026, ditemukan saat mengukur tipe Supabase hasil generate — bukan laporan user): migr `033_bank_reconciliation.sql` (kolom `is_reconciled`, `reconciled_at`, `reconciled_by` + index) tidak pernah diterapkan; riwayat migrasi MCP baru mulai 20 Apr 2026. Laten: 0 mutasi bank, fitur belum dipakai. | RESOLVED (migr 033 diterapkan 13 Des 2026) | Lihat detail di bawah |
| #48 | **Panel pelunasan menyimpang antar-jenis — "Total terbayar" piutang multi-baris memakai gross** (13 Des 2026, audit clean code Batch 3 — bukan laporan user): tiga panel pelunasan di modal detail adalah salinan yang berbeda-beda. Piutang multi-baris (penjualan OTA) menampilkan Total terbayar = header gross − sisa (mis. Rp1.200.000, padahal pembayarannya Rp969.563) dan pratinjau jurnal dengan akun Cr kosong; panel dividen punya teks "Batal" tanpa i18n; `getOutstandingAmount` mencetak 11 `console.log` debug. Tampilan saja — ledger benar. 8 piutang OTA lunas di Hillside Studio terdampak. | RESOLVED (13 Des 2026) | Lihat detail di bawah |
| #49 | **Nilai yang lolos validasi app tapi ditolak constraint NOT NULL di DB** (13 Des 2026, ditemukan saat client Supabase diberi tipe hasil generate, audit clean code Batch 5b — bukan laporan user): skema Zod transaksi menerima `fx_rate: null` & `fx_gain_loss_amount: null` padahal keduanya NOT NULL (default 1 / 0), dan mapper sinkron Shopee tidak mengisi `transactions.account` (NOT NULL tanpa default). Laten: 0 koneksi Shopee; klien app tidak mengirim `null` untuk kolom FX. Ledger tidak terdampak. | RESOLVED (13 Des 2026) | Lihat detail di bawah |
| #50 | **Laporan terpotong diam-diam di atas 1.000 transaksi** (17 Des 2026, review kode — bukan laporan user): Supabase memotong tiap response di 1.000 baris tanpa error, dan `getTransactions()` tidak dipaginasi. Dashboard, Neraca, Laba Rugi, Arus Kas, AXION Agent, dan PDF Telegram akan dihitung dari sebagian transaksi; cek duplikat impor akan meloloskan pesanan lama. Laten: bisnis terbesar punya 550 transaksi aktif. | RESOLVED (17 Des 2026) | `fetchAllRows()` di semua jalur. Lihat detail di bawah |
| #51 | **Draft ikut terhitung di saldo buku rekonsiliasi** (17 Des 2026, ditemukan saat mengerjakan #50 — bukan laporan user): `useReconciliation` berbagi kunci cache dengan halaman lain tetapi mengisinya dengan data berbeda, jadi hasilnya bergantung pada halaman mana yang dibuka lebih dulu. 3 draft aktif di 3 bisnis. | RESOLVED (17 Des 2026) | Lihat detail di bawah |
| #52 | **Aplikasi mobile tidak bisa di-build, dan laporannya tidak pernah menampilkan angka yang benar** (17 Des 2026, ditemukan saat menerapkan Issue #50 ke mobile — bukan laporan user): build patah sejak 27 Mei 2026, ledger terpotong di 1.000 baris, akun diambil parsial, dan layar laporan membaca field yang tidak ada di engine. | RESOLVED (17 Des 2026) | Lihat detail di bawah |
| #53 | **Form Tambah Transaksi di mobile selalu ditolak database** (17 Des 2026, ditemukan saat mengerjakan #52 — bukan laporan user): tanggal dikirim sebagai angka, dua kolom wajib kosong. Di baliknya, kategori tidak mengikuti akun, kunci periode tidak dicek, dan layar lain tidak memuat ulang. | RESOLVED (17 Des 2026) | Lihat detail di bawah |
| #54 | **Template recurring membuat dua draft untuk tanggal yang sama** (20 Des 2026, laporan user data real Hillside Studio): template "Tenant Relation GCA 2" menghasilkan TXN-2026-0203 dan TXN-2026-0204 bertanggal 20 Des, selisih 0,7 detik. Dua putaran generator berjalan bersamaan di browser. | RESOLVED (kode); migr 158 menunggu diterapkan | Lihat detail di bawah |
| #55 | **Laba di ROI belum dikurangi penyusutan** (21 Des 2026, ditemukan saat membuat popup asal angka — bukan laporan user): kartu ROI memakai ringkasan tanpa penyusutan, jadi labanya lebih besar daripada di Laba Rugi dan Neraca. | RESOLVED (21 Des 2026) | Lihat detail di bawah |
| #56 | **Arah di kolom Arus Kas ditebak dari kategori** (24 Des 2026, ditemukan saat merapikan daftar transaksi — bukan laporan user): setoran modal, pinjaman masuk, penggantian biaya, dan retur tampil terbalik. Hanya tampilan. | RESOLVED (24 Des 2026) | Lihat detail di bawah |
| #57 | **Periode awal Rekonsiliasi geser sehari** (24 Des 2026, ditemukan saat memeriksa nama bulan — bukan laporan user): bawaannya 30 Nov – 30 Des, bukan 1 – 31 Des, jadi saldo buku melewatkan transaksi di hari terakhir bulan. | RESOLVED (24 Des 2026) | Lihat detail di bawah |
| #58 | **Kasir, pembayaran booking, dan invoice mundur sehari sebelum pukul 07.00 WIB** (24 Des 2026, ditemukan saat memeriksa Issue #57 — bukan laporan user): tanggalnya dihitung dalam UTC, jadi penjualan 1 Januari pagi tercatat 31 Desember. | RESOLVED (24 Des 2026) | Lihat detail di bawah |
| #59 | **Pelunasan, AXION Agent, bot Telegram, dan modal awal mundur sehari sebelum pukul 07.00 WIB** (24 Des 2026, lanjutan Issue #58 — bukan laporan user): "hari ini" dihitung dalam UTC, di browser dan di server. 19 pelunasan lama masih bertanggal sehari lebih awal. | RESOLVED (kode); data lama menunggu keputusan | Lihat detail di bawah |
| #60 | **Tanggal dari file impor salah, dan impor TikTok/Tokopedia yang berhasil tampil gagal** (24 Des 2026, sisa dari Issue #59 — bukan laporan user): tanggal di CSV dan Excel tersimpan sehari lebih awal, 05/01/2026 di CSV terbaca 1 Mei, dan pesanan Shopee sebelum pukul 07.00 WIB bertanggal kemarin. | RESOLVED (24 Des 2026) | Lihat detail di bawah |
| #61 | **Nominal dari file impor salah besarnya** (24 Des 2026, sisa dari Issue #60 — bukan laporan user): di `/transactions`, 1.500.000,00 terbaca 150.000.000; di chat AXION Agent, 1.500.000 terbaca 1.500. | RESOLVED (24 Des 2026) | Lihat detail di bawah |
| #62 | **Smart Import memilih akun yang salah, dan mutasi bank CSV/Excel salah baca** (25 Des 2026, sisa dari Issue #60 — bukan laporan user): jurnal jatuh ke akun induk 1000/2000/3000 dengan label "Auto", kategori dari AI tidak mengubah akunnya, dan di Rekonsiliasi 1.500.000 terbaca 1,5. | RESOLVED (25 Des 2026) | Lihat detail di bawah |
| #63 | **Transaksi kembar di mutasi bank hilang saat diimpor** (26 Des 2026, sisa dari Issue #62 — bukan laporan user): dua mutasi yang persis sama di hari yang sama dianggap duplikat, jadi hanya satu yang tersimpan. Di layar pencocokan, transaksi yang sudah terpakai masih bisa dipilih lagi. | RESOLVED (26 Des 2026) | Lihat detail di bawah |
| #64 | **Bot Telegram menyimpan satu transaksi dua kali** (26 Des 2026, dari pemeriksaan data bot — bukan laporan user): konfirmasi yang dikirim ulang Telegram tersimpan lagi, dan bot bisa menyuruh user mengulang transaksi yang sudah masuk. Di foto struk, tombol Simpan bisa menyimpan struk yang lain. | RESOLVED (26 Des 2026) | Lihat detail di bawah |
| #65 | **Sisa bug Smart Import** (26 Des 2026, sisa dari Issue #62 — bukan laporan user): mengganti kategori di pratinjau tidak mengganti akunnya, file di atas 2.000 baris baru ditolak setelah pratinjau, dan impor yang gagal tidak menyebut apa yang sudah tersimpan. Klik ganda di chat menyimpan dua kali. | RESOLVED (26 Des 2026) | Lihat detail di bawah |
| #67 | **Huruf seperti "é" dan "–" rusak di file CSV** (30 Des 2026, sisa dari Issue #60 — bukan laporan user): "Café" di CSV dari Google Sheets terbaca "CafÃ©", dan tanda kutip di CSV dari Excel hilang. Kena di impor Transaksi, chat AXION Agent, mutasi bank, dan impor channel. | RESOLVED (30 Des 2026) | Lihat detail di bawah |
| #68 | **Harga storefront tidak mengikuti kalender** (1 Jan 2027, laporan user): override harga Januari sudah ada di kalender, tapi widget booking di `/hillside-studio` tetap menampilkan 400rb. | RESOLVED (1 Jan 2027) | Lihat detail di bawah |
| #69 | **Penangguhan pendapatan dianggap hutang** (2 Jan 2027, dari pemeriksaan data Hillside Studio): TXN-2026-0237 (Dr Short-term Rent / Cr Pendapatan Diterima Dimuka) menampilkan kartu "Hutang belum dibayar" beserta tombol pelunasan. | RESOLVED (2 Jan 2027) | Lihat detail di bawah |


### Issue #67 — Huruf di file CSV (30 Desember 2026)

**Gejala.** Ditemukan saat mengerjakan Issue #60, belum dilaporkan user. Contoh untuk keterangan "Café – “Kopi”":

| File | Yang terbaca |
|------|--------------|
| CSV dari Google Sheets atau Numbers (UTF-8) | "CafÃ© â âKopiâ" |
| CSV biasa dari Excel di Windows (Windows-1252) | "Café  Kopi": garis dan tanda kutipnya hilang |
| CSV biasa dari Excel di Mac (Mac Roman) | "Caf Ð ÒKopiÓ" |
| Ekspor TikTok/Tokopedia atau Airbnb yang disimpan ulang di Excel, dan tabel web `.xls` dalam Windows-1252 | "Caf� � �Kopi�" |
| Ekspor Airbnb yang disimpan ulang di Excel di Mac, bila barisnya dipisah CR | Ditolak sebagai file kosong |
| File UTF-16 | Filenya tidak bisa dibuka |

Buku kerja Excel (`.xlsx`, `.xls`) dan "CSV UTF-8" dari Excel sudah benar sejak awal.

**Penyebab.** File CSV tidak menyebut cara hurufnya disimpan. Library `xlsx` menganggapnya Latin-1 kecuali ada BOM, dan `/api/agent/import-csv` menganggap semuanya UTF-8.

**Perbaikan.**

- `decodeImportText()` di `src/lib/import/importText.ts` membaca UTF-8. Bila isinya bukan UTF-8 yang sah, file dibaca sebagai Windows-1252 dan sebagai Mac Roman, lalu dipilih yang lebih sedikit janggalnya. Yang dihitung janggal misalnya huruf besar setelah huruf kecil ("CafŽ").
- Fungsi itu dipakai `readFirstSheet()` (impor di `/transactions`, chat AXION Agent, dan mutasi bank) dan `/api/agent/import-csv` (TikTok/Tokopedia dan Airbnb).
- Pembaca Airbnb mengenali baris yang dipisah CR saja.
- Laporan error yang diunduh dari halaman impor diberi BOM, supaya hurufnya benar saat dibuka di Excel di Windows.

**Keputusan.**

| Kasus | Keputusan |
|-------|-----------|
| Huruf 0x80–0x9F di Windows-1252 | Memakai tabel sendiri, karena `TextDecoder('windows-1252')` di Node 24 membacanya sebagai karakter yang tidak terlihat. |
| Janggalnya sama banyak | Dianggap Windows-1252, yang lebih umum. File dari Mac bisa salah dikenali bila huruf khususnya hanya satu dan bisa berarti dua hal, misalnya "ñ" di "Señor" yang di Windows berarti "–". Tanggal dan nominalnya tetap benar. |

**Dampak.** Tidak ada data yang perlu diperbaiki. Per 30 Des 2026 tidak ada transaksi dengan huruf rusak di data produksi, dan belum ada mutasi bank yang diimpor.

**Verifikasi.** `tests/unit/imporHuruf.test.ts` membaca CSV dan tabel web dalam lima cara penyimpanan, dan `tests/unit/imporMarketplace.test.ts` menguji file TikTok/Tokopedia dan Airbnb. Pengenal Mac Roman diukur dengan nama negara, bahasa, dan mata uang dalam 18 bahasa: tidak ada file Windows-1252 yang salah dikenali dari 1.837 file berisi satu kata, dan 97% file Mac berisi lima kata beraksen dikenali. File Mac-nya dibuat di kode uji, belum dari Excel di Mac sungguhan. Uji browser di `/transactions` dan `/reconciliation` dari memilih file sampai data tersimpan. 72 bentuk file tanpa huruf khusus terbaca sama persis dengan pembaca lama.

### Issue #69 — Penangguhan pendapatan dianggap hutang (2 Januari 2027)

**Gejala.** Jurnal yang menangguhkan pendapatan ke periode berikutnya ditawari "Bayar Lunas"
dan "Cicil", serta ikut terhitung di daftar Belum Lunas dan AP aging. Bila diklik, tercatat
kas keluar yang tidak pernah terjadi.

**Penyebab.** `isPayableTransaction()` menganggap setiap kredit ke LIABILITY sebagai hutang.
Pendapatan diterima dimuka selesai dengan pengakuan pendapatan (Dr LIABILITY / Cr REVENUE),
bukan dengan pembayaran.

**Perbaikan.** Jurnal dua baris Dr REVENUE / Cr LIABILITY dikecualikan, kecuali akun kreditnya
hutang usaha (`isOperatingPayableAccount()`), karena itu refund ke pelanggan yang belum dibayar.
Angka laporan keuangan tidak berubah.

**Batas.** Uang muka yang diterima tunai (Dr Kas / Cr Pendapatan Diterima Dimuka) dan jurnal
multi-baris masih terdeteksi sebagai hutang: bentuknya sama dengan pinjaman, dan belum ada
penanda akun untuk membedakannya.

### Issue #68 — Harga kalender di storefront (1 Januari 2027)

**Gejala.** Override Januari dimasukkan langsung ke `unit_daily_rates` pukul 05:36 UTC. Sembilan menit kemudian halaman publik masih menampilkan 400rb untuk semua tanggal.

**Penyebab.** Bukan pencarian override-nya; itu sudah ada sejak migr 116. Harga ikut tersimpan di cache halaman `/[slug]` (`unstable_cache`, 60 detik), dan entri yang lewat 60 detik **tetap disajikan** sekali lagi sambil diperbarui di belakang. Halaman yang jarang dibuka karena itu menampilkan harga dari kunjungan sebelumnya. Menurut log Supabase, sebelum kunjungan itu data halamannya terakhir diambil 31 Des 19:06 UTC, sepuluh jam sebelum override-nya ada.

Ditemukan saat memeriksa jalur yang sama:

| Keadaan | Yang terjadi |
|---------|--------------|
| Harga diubah di kalender admin | Halaman publik tidak diberi tahu, jadi kena masalah cache yang sama. |
| Widget Storefront di landing page | Tidak membaca kalender sama sekali. Hillside flat 350rb dari `business_omni_channels.default_price`. |
| Query kalender gagal | Override-nya hilang tanpa error, harga dasar yang tampil. |

**Perbaikan.** Kedua permukaan publik memakai satu sumber harga, `withStorefrontPricing()` (aturannya di §27.6):

- Cache harga dipisah dari cache halaman, dan menit berjalan ikut jadi kuncinya. Harga yang tampil paling lama berumur 60 detik, juga kalau diubah lewat SQL.
- Mengubah atau mereset harga di kalender admin langsung membuang cache itu.
- Kalender gagal dibaca → estimasi disembunyikan, bukan diganti angka lain.
- Harga yang dipajang = NET × markup booking langsung. Kalender admin, booking, dan transaksi tetap NET.

**Verifikasi.** `tests/unit/storefrontPricing.test.ts`: angka Januari lewat fungsi hitung widget yang asli, dan cache tiruan yang menyajikan entri basi seperti Next.js.

### Issue #65 — Sisa bug Smart Import (26 Desember 2026)

**Gejala.** Tiga yang pertama sisa dari Issue #62, selebihnya ditemukan saat mengerjakannya. Belum dilaporkan user.

| Keadaan | Yang terjadi |
|---------|--------------|
| Kategori diganti di pratinjau | Akunnya tertinggal. Penjualan yang diganti menjadi OPEX tetap dijurnal Dr 1100 / Cr 4100. |
| File berisi 2.001–5.000 baris | Pratinjaunya terbuka, lalu server menolak dengan "Validation failed". Di atas 5.000 baris, dialognya kosong tanpa penjelasan. |
| Impor di chat ditolak server | Tampil hijau, "0 tersimpan, 4 gagal", tanpa alasan |
| Tombol impor di chat diklik dua kali | Semua baris tersimpan dua kali |
| Jawaban server hilang di jalan | Semua baris sudah masuk, tapi layar menyebut gagal. Mengulanginya menyimpan dua kali. |
| Database berhenti di tengah | Sebagian baris tersimpan, tapi layar hanya menyebut "Import failed" |
| Satu baris di atas Rp100 miliar | Pratinjau menerimanya, server menolak seluruh file |
| Layar HP yang pendek | Tombol Import di dialognya terpotong, jadi tidak bisa ditekan |

**Penyebab.**

- `updateSmartRow()` hanya mengganti kolom yang diubah user.
- Batas baris dan nominal ditulis sendiri-sendiri di layar dan di server, dengan angka yang berbeda.
- Id transaksi dibuat database, jadi kiriman ulang tidak bisa dikenali.
- Setelah satu kelompok baris gagal, server tetap melanjutkan ke kelompok berikutnya dan hanya mengirim jumlahnya. Layar tidak tahu baris mana yang belum masuk.
- Isi dialog dipaksa setinggi minimal 480px.

**Perbaikan.** Aturan akunnya di §17.5. Batas dan cara menyimpannya di §23.1 (Import Batch History).

**Keputusan.**

| Kasus | Keputusan |
|-------|-----------|
| Batasnya 2.000 atau 5.000 baris | 2.000. Dengan 30 akun, pratinjau 5.000 baris butuh 16 detik untuk terbuka dan 10 detik setiap kali satu kategori diganti. |
| Id dihitung dari isi file, supaya mengunggah ulang juga aman | Tidak dipakai. Transaksi yang sudah dihapus lalu diimpor lagi akan dilewati tanpa pesan. |
| Kategori diganti ke FIN, dan deskripsinya tidak menyebut apa-apa | Kedua akun dikosongkan, seperti di Issue #62. |

**Dampak.** Tidak ada. Per 26 Des 2026 impor di `/transactions` belum pernah dipakai di data produksi, dan tidak ada transaksi kembar dari impor chat.

**Belum diubah.** `generate_transaction_number()` memeriksa nomor satu per satu, termasuk nomor transaksi yang sudah dihapus. Di bisnis dengan 206 transaksi aktif dan 2.792 yang dihapus, tiap baris impor butuh sekitar 36 md, jadi 2.000 baris sekitar 72 detik. Impor transaksi tetap selesai karena dikirim bertahap, tapi impor channel di §26.7 masih satu permintaan dengan batas 60 detik.

**Verifikasi.** `tests/unit/imporMassal.test.ts` dan `tests/unit/smartImportAkun.test.ts`. Uji browser untuk tiap baris di tabel gejala, dari memilih file sampai data tersimpan. SQL-nya dijalankan di PostgreSQL terpisah dengan trigger penomoran dan aturan akses yang sama dengan produksi.

### Issue #64 — Bot Telegram menyimpan dobel (26 Desember 2026)

**Gejala.** Ditemukan saat memeriksa transaksi bot di data produksi, belum dilaporkan user.

| Keadaan | Yang terjadi |
|---------|--------------|
| Server lambat atau berhenti di tengah jalan, lalu Telegram mengirim ulang "ya" atau ketukan Simpan | Tersimpan dua kali |
| Pesan transaksi diedit setelah tersimpan, lalu dikonfirmasi lagi | Tersimpan dua kali |
| "ya" diketik dua kali | Tersimpan sekali, tapi "ya" kedua dibalas "Tidak bisa membaca transaksi", seolah gagal |
| Simpan diketuk dua kali di draft struk | Tersimpan sekali, tapi pesannya berubah menjadi "Kirim ulang foto struknya" |
| Dua struk dikirim berturut-turut, lalu Simpan ditekan di struk pertama | Yang tersimpan struk kedua |
| Transaksi sudah masuk, tapi jawaban database hilang di jalan | Dibalas "Gagal menyimpan transaksi. Coba lagi nanti." |

**Penyebab.**

- Transaksi disimpan dulu, baru `pending_transaction` dikosongkan. Selama jeda itu konfirmasi yang sama masih diterima, dan Telegram mengirim ulang update yang tidak dijawab dengan sukses.
- Tidak ada tanda bahwa sebuah pesan sudah menjadi transaksi.
- Tombol draft struk tidak menyebut struknya, padahal pending hanya memuat yang terakhir.

**Perbaikan.** Id transaksi dihitung dari pesan asalnya, jadi penyimpanan kedua ditolak kunci utama tabel `transactions`. Tombol struk memuat id yang sama. Rinciannya di §26.5.

**Keputusan.**

| Kasus | Keputusan |
|-------|-----------|
| Mencatat `update_id` yang sudah diproses | Tidak dipakai. Itu hanya menangkap kiriman ulang, bukan pesan yang diedit atau ketukan kedua, dan butuh tabel baru. |
| Galat `23505` saat menyimpan | Tidak langsung dianggap "sudah tersimpan". Nomor transaksi yang bentrok (`uq_transaction_number_per_business`) memakai kode yang sama, jadi datanya dicek dulu. |
| Dua pembelian yang isinya sama, dikirim sebagai dua pesan | Dua transaksi. |
| Pesan diedit setelah tersimpan | Transaksinya tidak ikut berubah. Bot mengarahkan user ke aplikasi. |
| Beberapa struk dikirim sekaligus | Hanya yang terakhir bisa disimpan, seperti sebelumnya. Tombol di struk lain kini meminta fotonya dikirim ulang. |

**Dampak.** Per 26 Des 2026 ada 6 transaksi bot aktif. Sepasang di antaranya, 18 April 2026, isinya sama dan berjarak 12 detik. Itu bisa berasal dari jalur ini, bisa juga dua pembelian sungguhan. Datanya tidak cukup untuk memastikan, jadi tidak diubah.

**Verifikasi.** `tests/unit/telegramSimpanDobel.test.ts`. Uji lewat webhook asli dengan Telegram tiruan yang memutus sambungan lalu mengirim ulang update yang sama.

### Issue #63 — Transaksi kembar di mutasi bank (26 Desember 2026)

**Gejala.** Sisa dari Issue #62, belum dilaporkan user.

| Tempat | Yang terjadi |
|--------|--------------|
| Import Mutasi | Dua biaya admin Rp6.500 di hari yang sama tersimpan satu. Yang lain dihitung sebagai "duplikat di-skip". |
| Cocokkan Mutasi | Setelah satu mutasi dicocokkan, transaksi buku besarnya masih tampil di daftar kanan dan bisa dipilih lagi untuk mutasi kembarannya. |

Di PDF BCA ini lebih sering terjadi, karena keterangan tiap baris disederhanakan menjadi jenisnya. Dua transfer BI-FAST ke bank yang sama menghasilkan dua baris biaya Rp2.500 yang persis sama.

**Penyebab.**

- `dedup_hash` dihitung dari isi baris saja, jadi dua transaksi yang isinya sama tidak bisa dibedakan dari satu transaksi yang diunggah dua kali.
- `match` dan `unmatch` di `useBankTransactions.ts` hanya memuat ulang daftar mutasi, padahal keduanya juga mengubah `transactions.is_reconciled`.

**Perbaikan.**

- `computeDedupHashes()` di `src/lib/bankStatements/importer.ts` memberi nomor urut pada baris yang isinya sama di satu file. Rinciannya di §25.5.
- `match` dan `unmatch` juga memuat ulang transaksi buku besar.

**Keputusan.**

| Kasus | Keputusan |
|-------|-----------|
| Saldo berjalan sebagai pembeda | Tidak dipakai, seperti sebelumnya. Kalau bank mengoreksi saldo, unggah ulang akan menyimpan semuanya dua kali. |
| Satu hari terbagi di dua file, mis. dua tangkapan layar | Kembaran di file kedua tetap dianggap duplikat, karena tidak ada bedanya dengan unggah ulang. Terlihat di jumlah "duplikat di-skip". |
| Baris yang sama tertulis dua kali di file, mis. dua ekspor digabung manual | Dianggap dua transaksi. |

**Dampak.** Tidak ada. Per 26 Des 2026 belum ada mutasi bank di data produksi. Sidik jari baris pertama tidak berubah, jadi baris yang sudah tersimpan tetap dikenali.

**Verifikasi.** `tests/unit/mutasiBankKembar.test.ts` untuk CSV dan PDF BCA: impor, unggah ulang, dan ekspor susulan di hari yang sama. Uji browser dari memilih file sampai kedua kembaran dicocokkan ke dua transaksi yang berbeda.

### Issue #62 — Akun di Smart Import, dan mutasi bank CSV/Excel (25 Desember 2026)

**Gejala.** Sisa dari Issue #60, belum dilaporkan user.

Pemilihan akun di Smart Import, AXION Agent (teks, struk, impor file), dan bot Telegram:

| Yang terjadi | Contoh |
|--------------|--------|
| Jurnal memakai akun induk, dengan label "Auto" | "Beli AC untuk kantor baru" menjadi Dr 1000 Assets, bukan 1300 Fixed Assets. Setoran modal, pinjaman, cicilan, dan prive juga kena. |
| Debit dan kredit sama-sama 1100, lalu server menolak seluruh file | Beli aset di bagan akun lama yang tidak memakai akun induk |
| Kategori yang sudah diputuskan tidak menentukan akunnya | Baris yang dinilai AI sebagai EARN tetap dijurnal Dr 5100 / Cr 1200. Koreksi "hpp" di bot Telegram hilang saat disimpan. |
| Keyword cocok dengan potongan kata lain | "snack" dibaca AC, "coffee" dibaca fee |
| Artinya terbalik | "Harga pokok penjualan" dan "Pajak penjualan" menjadi pendapatan, "Pelunasan piutang" menjadi bayar hutang |
| Baris yang akunnya tidak ketemu dilewati tanpa pesan | Impor file di chat |

Mutasi bank CSV/Excel di Rekonsiliasi:

| Di file | Yang terbaca |
|---------|--------------|
| 1.500.000 tanpa desimal, atau sel Excel berformat `#,##0` | 1,5 |
| 5 Januari di sel tanggal bawaan Excel (m/d/yy) | 1 Mei |
| Kolom DEBET (BRI) | Uang keluarnya hilang tanpa pesan |
| Judul kolom di bawah info rekening (BCA, BNI) | Seluruh file ditolak |
| Transaksi terbaru di atas | Saldo awal dan akhir salah |

**Penyebab.**

- `smartResolver.ts` mencari kode akun bawaan. Kalau tidak ketemu, ia mengambil akun pertama dari jenis yang sama, dan yang pertama itu akun induk.
- Kode kategori dari AI dan bot ("EARN", "VAR") tidak dikenali sebagai petunjuk, jadi hasilnya kembali ke OPEX.
- `csvExcel.ts` punya pembaca nominal dan tanggal sendiri, dan hanya mencari judul kolom di baris pertama.

**Perbaikan.**

- Akun dipilih dari penandanya, dengan aturan di §17.5.
- Pratinjau Smart Import menandai baris yang akun debit dan kreditnya sama, dan tombol impornya mati sampai diperbaiki. Akun induk tidak lagi ada di pilihan.
- Di chat, baris yang akunnya belum lengkap ikut tersimpan sebagai draft dengan sisi yang sudah diketahui, dan jumlahnya disebut di pratinjau.
- `csvExcel.ts` ditulis ulang di atas pembaca yang sama dengan impor transaksi (`readFirstSheet`, `parseImportAmount`, `parseImportDate`). Rinciannya di §25.7.

**Keputusan.**

| Kasus | Keputusan |
|-------|-----------|
| Kategori FIN tanpa petunjuk lain | Kedua sisi dikosongkan, karena modal, pinjaman, cicilan, dan prive sama-sama FIN. |
| "piutang" di deskripsi | FIN dengan akun kosong. Pelunasan piutang tetap lewat tombol pelunasan, supaya transaksi asalnya ikut lunas. |
| Mutasi tanpa tanda DB/CR atau minus | Tetap dibaca sebagai uang masuk, dengan peringatan. |
| Baris mutasi yang tanggal atau jumlahnya tidak terbaca | Dilewati, dan nomor barisnya disebut di peringatan. |

**Dampak.** Belum ada mutasi bank yang diimpor di data produksi, dan Smart Import di `/transactions` belum pernah dipakai (lihat Issue #60). Dua transaksi bot Telegram 29 Juni 2026 tersimpan sebagai OPEX di akun 5100. User lalu mengganti kategorinya menjadi VAR, tetapi akunnya tetap 5100. Keduanya juga punya kembaran yang dicatat manual sehari kemudian, jadi kemungkinan tercatat ganda. Menunggu pemeriksaan user.

Pada 1.671 transaksi produksi, dibaca ulang dari deskripsinya saja: jurnal ke akun induk turun dari 63 ke 0, dan label "Auto" yang kategorinya salah turun dari 95 (dari 377) ke 52 (dari 293). Sisanya kata yang artinya memang ganda, seperti "sewa", "fee", "stok", dan "bensin".

**Menyusul.** Transaksi kembar di mutasi bank di Issue #63. Kategori yang diganti di pratinjau, batas baris, dan impor chat yang ditolak server di Issue #65.

**Verifikasi.** `tests/unit/smartImportAkun.test.ts`, `tests/unit/telegramKoreksiKategori.test.ts`, dan `tests/unit/mutasiBank.test.ts`, yang membaca CSV dan Excel dengan susunan ekspor BCA, Mandiri, BRI, dan BNI. Susunan itu diambil dari contoh publik, belum dari file milik user. Uji browser dari memilih file sampai data tersimpan, untuk Smart Import, chat, dan mutasi bank, ditambah webhook bot Telegram.

### Issue #61 — Nominal dari file impor salah besarnya (24 Desember 2026)

**Gejala.** Belum dilaporkan user.

| Tempat | Tertulis di file | Terbaca |
|--------|------------------|---------|
| Impor `/transactions` | 1.500.000,00 atau 1,500,000.00, termasuk sel Excel berformat `#,##0.00` | 150.000.000 (100 kali lipat) |
| Impor file di chat AXION Agent | 1.500.000 atau 1,500,000 | 1.500 (seperseribu) |

**Penyebab.** Dua pembaca nominal terpisah. `sanitizeAmount()` membuang semua titik dan koma, termasuk pemisah desimal. `sanitizeAmountFlexible()` hanya membuang satu titik bila tidak ada desimalnya.

**Perbaikan.** Keduanya diganti `parseImportAmount()` di `src/lib/import/importAmount.ts`, juga untuk kuantitas dan harga satuan. `excelParser.ts` memakai teks asli untuk angka di CSV dan tabel HTML, dan nilai sel Excel bila teks yang tampil bisa salah terbaca.

**Keputusan.**

| Kasus | Keputusan |
|-------|-----------|
| Satu pemisah diikuti tepat tiga angka ("1.500", "1,500") | Ribuan, seperti sebelumnya. "0,125" tetap desimal. |
| Angka yang disingkat ("1,5 juta", "500rb") atau pemisah yang tidak jelas ("1.500.00") | Barisnya ditolak, bukan ditebak. |
| Sel Excel yang menyembunyikan desimal (33.333,33 tampil 33,333) | Memakai angka yang tampil, seperti sebelumnya. |

**Dampak.** Impor `/transactions` belum pernah dipakai di data produksi (lihat Issue #60). Data produksi diperiksa 24 Des 2026: tidak ada transaksi aktif yang rusak karena impor file di chat. Yang cocok dengan jejak impor itu hanya tiga kali impor pada 6–7 Juni 2026 (33 baris), nominalnya wajar dan semuanya sudah dihapus.

**Verifikasi.** `tests/unit/imporNominal.test.ts`, termasuk file CSV, Excel, dan tabel HTML sungguhan.

### Issue #60 — Tanggal dari file impor, impor TikTok/Tokopedia, dan sinkron Shopee (24 Desember 2026)

**Gejala.** Sisa dari Issue #59, belum dilaporkan user.

| Tempat | Yang terjadi |
|--------|--------------|
| Impor CSV/Excel di `/transactions` | Sebagian besar format tanggal tersimpan sehari lebih awal, jam berapa pun diimpor. Tanggal 1–12 di CSV juga tertukar dengan bulannya: 05/01/2026 terbaca 1 Mei, lalu tersimpan 30 April. Yang benar hanya DD/MM/YYYY dan YYYY-MM-DD di Excel, serta DD/MM/YYYY di CSV untuk tanggal 13 ke atas. Pratinjau tidak membantu karena menampilkan teks seperti "5/1/26", bukan tanggal yang akan disimpan. |
| Impor TikTok/Tokopedia di `/agent` | Pesanan tersimpan, tapi layar menampilkan "Bianca berhenti" dan "network error". |
| Sinkron Shopee | Pesanan sebelum pukul 07.00 WIB bertanggal kemarin. |

**Penyebab.**

- **Impor:** teks tanggal dibaca `new Date(teks)` sebagai tengah malam waktu lokal, lalu disimpan lewat `toISOString()` yang memakai UTC. Pola yang sama dengan Issue #40. Untuk CSV, library `xlsx` lebih dulu menebak tanggalnya dengan urutan Amerika.
- **TikTok/Tokopedia:** aliran SSE ditutup dua kali. Penutupan kedua melempar error, dan event yang belum terkirim ikut terbuang.
- **Shopee:** `toISOString()` di server.

**Perbaikan.**

- `src/lib/import/importDate.ts` membaca tanggal di file sebagai tanggal kalender, tanpa zona waktu. Dipakai impor di `/transactions` dan impor file di chat AXION Agent. Tanggal dari Google Sheets ikut terbaca benar, tapi impornya belum tersambung ke layar mana pun.
- `excelParser.ts` mengambil tanggal Excel dari nilai selnya, bukan dari teks yang tampil, dan tanggal CSV dari teks aslinya.
- Pratinjau di `/transactions` menampilkan tanggal yang akan disimpan.
- `/api/agent/import-csv` menutup aliran di satu tempat. Bila akun pendapatan atau kas/bank tidak ada, impor berhenti dan menyebut akun yang kurang. Sebelumnya route meminta konfirmasi akun, padahal layarnya tidak punya pilihan itu.
- Tanggal pesanan Shopee memakai `toWibDateString()`.

**Keputusan.**

| Kasus | Keputusan |
|-------|-----------|
| Tanggal yang bisa dibaca dua arah (05/01/2026) di `/transactions` | Hari dulu, seperti kebiasaan Indonesia. Satu file dibaca bulan dulu hanya bila ada baris yang angka keduanya di atas 12, dan tidak ada yang angka pertamanya di atas 12. |
| Tanggal yang sama di chat AXION Agent | Tetap bulan dulu, karena file yang masuk lewat chat umumnya dari Airbnb. |
| Tanggal yang tidak ada di kalender (31/02/2026) | Barisnya ditolak. Sebelumnya tersimpan sebagai 3 Maret. |
| Waktu yang menyebut zonanya sendiri (2026-01-14T23:30:00Z) | Memakai hari di jam pengguna. |

**Dampak.** Tidak ada data yang perlu diperbaiki. Saat diperiksa, belum ada transaksi hasil impor `/transactions` atau sinkron Shopee di data produksi. Pesanan TikTok/Tokopedia sendiri tersimpan dengan benar, dan impor ulang melewati pesanan yang sudah ada.

**Menyusul.** Nominal berdesimal di Issue #61. Akun beli aset di Smart Import dan tanggal di mutasi bank Excel di Issue #62. Huruf di file CSV di Issue #67.

**Verifikasi.** `tests/unit/imporTanggal.test.ts` membaca file CSV, Excel, dan tabel web sungguhan di WIB, WITA, dan WIT. `tests/unit/imporMarketplace.test.ts` menguji aliran impor, dan `tests/unit/tanggalServerWib.test.ts` menguji Shopee. Uji browser dari memilih file sampai data dikirim ke server. Nominal dari 188 baris uji (CSV, Excel, dan tabel web) sama persis dengan hasil pembaca lama.

### Issue #59 — Pelunasan, AXION Agent, bot Telegram, dan modal awal mundur sehari (24 Desember 2026)

**Gejala.** Sisa dari Issue #58, belum dilaporkan user. Sebelum pukul 07.00 WIB (08.00 WITA, 09.00 WIT), yang berikut ini tercatat di tanggal kemarin: pelunasan piutang, hutang, dan dividen; catatan AXION Agent yang tanggalnya tidak disebut; transaksi dari bot Telegram, kecuali struk yang tanggalnya terbaca; dan "Modal Investasi Awal". Pada 1 Januari pagi, pencatatannya ditolak bila buku tahun lalu sudah ditutup, dan "laba rugi bulan ini" di bot membuka bulan Desember.

Impor Excel lewat chat AXION Agent salah sepanjang hari, bukan hanya pagi: tanggal yang ditulis sebagai teks seperti "25 Dec 2026" atau "2026/12/25" tersimpan sehari lebih awal.

**Penyebab.** Pola yang sama dengan Issue #40: `toISOString()` memakai UTC. Jam server (Vercel) juga UTC, jadi `new Date()` di sana masih menunjuk kemarin sampai pukul 07.00 WIB.

**Perbaikan.**

| Dihitung di | Memakai | Tempat |
|-------------|---------|--------|
| Browser | `todayLocal()`, `toLocalDateString()` | `buildSettlementEntry()`, `AIChatPanel` |
| Server | `todayWib()`, `startOfTodayWib()` | Bot Telegram, `/api/ai/parse-transaction`, `buildFinancialContext()`, impor marketplace (`src/lib/agent/`), pembaca struk (`src/lib/ocr/parser.ts`), modal awal di `/api/businesses` |

**Keputusan.** Server tidak tahu zona waktu pengguna, jadi semua bisnis memakai WIB. Untuk pengguna di WITA dan WIT, tanggal dari server baru berganti pukul 01.00 WITA atau 02.00 WIT.

**Dampak.** Dari 97 pelunasan aktif di data produksi, 23 tersimpan sehari lebih awal. Empat sudah dibetulkan user, sisanya 19, satu di antaranya jatuh di bulan sebelumnya. Data ini belum diubah karena tanggalnya bisa saja sudah benar bila uangnya diterima malam sebelumnya. Data dari bot Telegram dan modal awal tidak terdampak.

**Belum diubah.** Impor CSV/Excel, impor Google Sheets, dan sinkron Shopee menyusul di Issue #60. Sisanya:

| Tempat | Catatan |
|--------|---------|
| Hasil scan struk tanpa tanggal, mode multi-baris (`multiLineBuilder.ts`) | Tanggal bawaannya masih UTC, tapi tampil di form dan bisa diganti. |
| Generator recurring (`recurring.ts`) | Hanya menentukan kapan draft dibuat, bukan tanggalnya (lihat Issue #54). |
| Concierge (`leadAssistant.ts`) | Hanya membaca ketersediaan unit, tidak mencatat transaksi. |

**Verifikasi.** `tests/unit/tanggalServerWib.test.ts` untuk bagian server dan `tests/unit/tanggalLokalPencatatan.test.ts` untuk pelunasan. Uji browser di WIB, WITA, dan WIT, dan uji server dengan jam 00.05, 06.30, 14.00, dan 1 Januari 06.30, termasuk buku tahun lalu yang sudah ditutup. Panggilan ke Telegram dan AI disimulasikan.

### Issue #58 — Kasir, pembayaran booking, dan invoice mundur sehari (24 Desember 2026)

**Gejala.** Ditemukan saat mencari pola Issue #57 di tempat lain, belum dilaporkan user. Penjualan Kasir, booking yang ditandai lunas, dan tanggal awal invoice memakai tanggal kemarin bila dibuat sebelum pukul 07.00 WIB (08.00 WITA, 09.00 WIT). Penjualan tanggal 1 pagi masuk ke bulan sebelumnya. Kalau bulan itu sudah ditutup, penjualannya malah ditolak.

**Penyebab.** Tanggal "hari ini" diambil dari `new Date().toISOString()`, yang memakai UTC. Pola yang sama dengan Issue #40.

**Perbaikan.** `useCashier`, `markBookingPaid()`, `InvoiceForm`, dan `buildInvoicePrefill()` memakai `todayLocal()`. Kasir mengambil tanggalnya sekali, jadi penjualan dan jurnal HPP-nya tetap bertanggal sama walau checkout melewati tengah malam.

**Dampak.** Tidak ada data yang perlu diperbaiki. Saat diperiksa, belum ada transaksi aktif dari Kasir atau pembayaran booking, dan semua invoice dibuat setelah pukul 07.00 WIB.

**Belum diubah.** Pelunasan, AXION Agent, bot Telegram, dan modal awal menyusul di Issue #59, beserta daftar sisanya.

**Verifikasi.** `tests/unit/tanggalLokalPencatatan.test.ts`, dan uji browser dengan jam 00.05 sampai 23.50 di WIB, WITA, dan WIT, termasuk 1 Januari pagi dan buku tahun lalu yang sudah ditutup.

### Issue #57 — Periode awal Rekonsiliasi geser sehari (24 Desember 2026)

**Gejala.** Ditemukan saat memeriksa nama bulan di `/reconciliation`, belum dilaporkan user. Halaman terbuka dengan periode 30 Nov – 30 Des, bukan 1 – 31 Des.

**Penyebab.** Awal dan akhir bulan dibuat sebagai tengah malam waktu lokal, lalu dijadikan teks lewat `toISOString()` yang memakai UTC. Di WIB, WITA, dan WIT keduanya mundur sehari.

**Perbaikan.** `useReconciliation` memakai `firstDayOfMonthLocal()` dan `lastDayOfMonthLocal()` dari `src/lib/utils/date.ts`.

**Dampak.** Selama periodenya tidak diganti sendiri, saldo buku melewatkan transaksi di hari terakhir bulan ini dan ikut menghitung transaksi di hari terakhir bulan lalu. Jurnal dan status `is_reconciled` tidak berubah. Dua sesi lama (April dan Mei 2026) tersimpan dengan periode yang geser. Isinya hanya saldo bank, tanpa transaksi yang dicentang, jadi tidak dimigrasikan.

**Verifikasi.** `tests/unit/localDate.test.ts` untuk kedua fungsi, dan uji browser di WIB, WITA, WIT, dan UTC: label, isian tanggal, transaksi yang tampil, serta periode yang tersimpan.

### Issue #56 — Arah di kolom Arus Kas ditebak dari kategori (24 Desember 2026)

**Gejala.** Ditemukan saat merapikan daftar `/transactions`. Setoran modal ke Bank (kategori FIN) tampil dengan panah keluar dan nama akun "Modal Pemilik", padahal Timeline menampilkan transaksi yang sama sebagai uang masuk. Pinjaman yang diterima, penggantian biaya, dan retur penjualan terbalik dengan cara yang sama.

**Penyebab.** `getAccountDisplay()` di `TransactionList.tsx` menganggap EARN selalu masuk dan kategori lain selalu keluar, lalu mengambil nama akun dari sisi jurnal yang salah. Jurnal multi-baris tidak terdampak karena sudah membaca baris kasnya.

**Perbaikan.** Arahnya dari `isInflowRow()` di `classification.ts` (§8.2). Baris yang kasnya tidak berubah tampil seperti sebelumnya.

**Dampak.** Hanya panah dan nama akun di daftar dan kartu HP. Tidak ada saldo, laporan, atau data yang berubah.

**Verifikasi.** `tests/unit/classification.test.ts` (`isInflowRow`).

### Issue #55 — Laba di ROI belum dikurangi penyusutan (21 Desember 2026)

**Gejala.** Ditemukan saat membuat popup asal angka (§5.6). Laba di kartu ROI lebih besar daripada laba di Laba Rugi dan Neraca untuk periode yang sama, pada bisnis yang punya aset tetap dengan masa manfaat terisi.

**Penyebab.** Kartu ROI (web dan mobile) memakai `calculateFinancialSummary()` mentah. Fungsi itu tidak tahu penyusutan, karena penyusutan dihitung dari metadata akun (§16), bukan dari jurnal. Laporan lain menambahkannya lewat `applyDepreciationToSummary()`, ROI tidak.

**Perbaikan.** `calculateRoiSummary()` di `calculations.ts` menghitung laba dan penyusutan di rentang yang sama. `useDashboard` web dan mobile memakainya. AXION Agent tidak berubah: definisi laba bersihnya memang sudah termasuk depresiasi.

**Dampak.** ROI dan ROI "Tertanam" turun untuk bisnis yang punya aset disusutkan, dan tidak berubah untuk yang lain. Tidak ada data yang diubah; ROI dihitung ulang setiap dashboard dibuka.

**Verifikasi.** `tests/unit/calculateRoiSummary.test.ts`, termasuk kecocokan dengan laba ditahan di Neraca.

### Issue #54 — Template recurring membuat dua draft untuk tanggal yang sama (20 Desember 2026)

**Gejala.** Dilaporkan user. Template "Tenant Relation GCA 2" (Hillside Studio) membuat dua draft bertanggal 20 Des 2026: TXN-2026-0203 (07:20:33,83 UTC) dan TXN-2026-0204 (07:20:34,54 UTC). Template "Indihome" yang jatuh tempo di hari yang sama hanya membuat satu. Hanya ini satu-satunya dobel di seluruh data; dobelnya sudah di-soft-delete user.

**Penyebab.** Generator (`generateDueRecurringTransactions` di `src/lib/api/recurring.ts`) berjalan di browser dan dipanggil dari dua tempat, `useDashboard` dan `useRecurringTransactions`. Penanda `sessionStorage` baru diisi setelah putaran selesai, jadi putaran kedua bisa mulai saat putaran pertama masih berjalan. Log Supabase menunjukkan daftar template jatuh tempo dibaca dua kali, pukul 07:20:31,4 dan 07:20:33,97. Pembacaan kedua terjadi setelah transaksi GCA pertama dibuat (33,83) tetapi sebelum template GCA dimajukan (34,00), sehingga putaran kedua membuat transaksi lagi (34,53). PATCH templatenya (34,64) memang tidak mengubah apa pun karena `.eq('next_due_date', ...)`, tetapi penjaga itu hanya melindungi UPDATE template, bukan INSERT transaksinya.

**Perbaikan.**
1. Migr 158: index unik parsial `uq_transactions_recurring_template_date` pada `(meta->>'recurring_template_id', date)` untuk transaksi yang belum dihapus. Database menolak transaksi kedua dari template + tanggal yang sama, termasuk dari dua tab, dua perangkat, atau versi app lama.
2. Bila insert gagal, generator mengecek apakah transaksi untuk template + tanggal itu sudah ada. Bila ada, template tetap dimajukan (dengan penjaga `next_due_date` yang sama), sehingga putaran yang sempat terhenti setelah insert tidak membuat template macet. Error lain membiarkan template di tanggal itu supaya dicoba lagi.
3. Pemanggilan bersamaan untuk bisnis yang sama di satu tab memakai satu putaran (`inFlightRuns`).

**Verifikasi.** `tests/unit/recurringGeneration.test.ts` meniru dua putaran yang bersilangan. Kode lama pada skenario dua tab menghasilkan 4 transaksi untuk 2 template; kode baru menghasilkan 2, dan `total_generated` hanya naik satu.

**Belum diubah.** Tanggal "hari ini" generator masih dihitung dalam UTC, sementara penanda `sessionStorage` di `useDashboard` memakai tanggal lokal.

### Issue #53 — Form Tambah Transaksi di mobile selalu ditolak (17 Desember 2026)

**Gejala.** Ditemukan saat mengerjakan Issue #52, belum dilaporkan user. Form mobile menulis langsung ke tabel `transactions`, tidak lewat `POST /api/transactions`, dan tidak pernah berhasil menyimpan.

| Penyebab | Akibat |
|----------|--------|
| Tanggal dikirim sebagai angka milidetik, `account` tidak diisi, dan `description` dikirim `null` bila dikosongkan | Database menolak setiap transaksi |
| Kategori default Revenue, tidak mengikuti akun | Bila hanya penolakan di atas yang dibetulkan, beban tersimpan sebagai `EARN` dan hilang dari Laba Rugi |
| Kunci periode transaksi double-entry hanya dijaga di route web (§17.1.1) | Transaksi bisa masuk ke periode yang sudah ditutup |
| Layar tab lain tetap terpasang dan tidak memuat ulang | Transaksi baru tidak tampil di daftar, dashboard, dan laporan |
| "+" di Dashboard membuka form tanpa daftar di bawahnya | Tab Transaksi tersangkut di form yang masih berisi transaksi tersimpan; menekan simpan lagi membuat duplikat |
| Cek platform di pemilih tanggal terbalik | Android: dialog tanggal muncul lagi setiap kali mengetik. iOS: roda tanggal menutup setelah satu putaran |

**Perbaikan.**
1. `createTransaction()` memvalidasi dengan `createTransactionSchema` web, mengecek `closed_until_date`, dan mengisi `original_amount` serta `fx_rate_date`. `add.tsx` mengisi `account` dan `description` seperti form web.
2. Kategori mengikuti pasangan akun (§5.2). Kategori yang diganti manual dan tidak cocok diberi peringatan, tidak diblokir.
3. Setiap tulisan memanggil `notifyLedgerChanged()` di `ledger.ts`, lalu daftar, dashboard, dan laporan memuat ulang. Jawaban untuk bisnis sebelumnya yang datang terlambat diabaikan; tanpa itu, angka bisnis A bisa tampil di bawah nama bisnis B (celah di perbaikan #52).
4. Daftar transaksi selalu berada di bawah form dan detail: `anchor` di `transactions/_layout.tsx` dan `withAnchor` di Dashboard.
5. Pemilih akun hanya menawarkan sub-akun aktif milik bisnis yang sedang dibuka, dan pilihannya kosong lagi saat bisnis diganti.

6. Tombol Hapus juga mengecek kunci periode sebelum memanggil `soft_delete_transaction` (18 Des 2026). Sebelumnya transaksi di periode tertutup bisa dihapus dari HP.

**Belum diubah.** Draft hanya bisa di-posting dari web.

**Verifikasi.** Form diisi lewat layar di browser dengan Supabase tiruan yang memakai kolom, constraint, dan aturan RLS `transactions` hasil query produksi: 56 dari 56 pengecekan benar, termasuk periode terkunci, jaringan putus, ketuk ganda, pindah bisnis, dan user yang hanya investor. Form lama ditolak di pengujian yang sama. Isi kiriman form baru juga dicocokkan dengan tipe dan constraint database produksi lewat SELECT, tanpa menyimpan. Bundel iOS dan Android berhasil dibuat. Belum dicoba di perangkat atau simulator.

### Issue #52 — Angka di aplikasi mobile tidak pernah benar (17 Desember 2026)

**Gejala.** Ditemukan saat menerapkan Issue #50 ke `mobile/`, belum dilaporkan user. Mobile memakai engine kalkulasi web (`mobile/shared/` meng-import `src/lib/calculations.ts`), tetapi data dan tampilannya menyimpang:

| Penyebab | Akibat |
|----------|--------|
| `@/` di file engine web diarahkan ke `mobile/src/`. Sejak 27 Mei 2026 engine meng-import `classification.ts` yang tidak ada di sana | Aplikasi tidak bisa di-build sama sekali |
| Query tanpa paginasi di `useDashboard`, `useReports`, `useTransactions`, `syncManager` | Terpotong di 1.000 transaksi terbaru (Issue #50) |
| Akun diambil parsial, tanpa `is_cash_equivalent`, dan tanpa `journal_lines` | Kas Rp0, Arus Kas kosong, transaksi multi-line tidak terhitung (kelas bug yang sama dengan Issue #44) |
| Layar laporan membaca field yang tidak pernah ada di tipe engine, mis. `balanceSheet.totalAssets` (seharusnya `assets.totalAssets`), `metrics.revenue`, `cashFlow.operatingActivities` | Neraca dan Laba Rugi tampil "RpNaN", Arus Kas Rp0, sejak versi pertama |
| Tanggal periode dibuat dengan `toISOString()` (UTC) | Di WIB, "Desember" berarti 30 Nov – 30 Des |
| Penyusutan tidak dihitung, dan ROI = laba tahun berjalan ÷ `capital_investment` | Laba dan aset tetap terlalu besar; ROI 0% untuk 5 bisnis yang modalnya dicatat lewat jurnal, bukan di pengaturan bisnis |

**Perbaikan.**
1. `mobile/babel.config.js`: file di `src/` web me-resolve `@/` ke `src/` web. Import baru di engine tidak lagi butuh file perantara di mobile; tiga perantara lama dihapus.
2. `mobile/src/lib/ledger.ts` adalah satu-satunya query ledger mobile. Memakai `fetchAllRows()` dan akun lengkap, seperti web. `fetchReportInputs()` menambahkan akun aktif dan modal, dan melempar error bila salah satunya gagal dimuat.
3. Laba rugi lewat `computeSummary()` yang dipakai AXION Agent, sehingga penyusutan ikut dihitung. Neraca kumulatif s/d tanggal laporan. ROI mengikuti §5.5, termasuk `operations_start_date`, dengan keterangan "Sejak {bulan tahun}".
4. Layar laporan memakai field engine yang sebenarnya dan menampilkan pesan error bila gagal dimuat, bukan layar kosong.

**Belum diubah.** Form Tambah Transaksi diperbaiki terpisah, lihat Issue #53. Salinan offline (`syncManager`) menyimpan transaksi tanpa bisnis dan akunnya, karena nama field yang ditulis tidak cocok dengan modelnya; belum ada layar yang membacanya.

**Verifikasi.** Aplikasi mobile dijalankan di browser dengan Supabase tiruan yang memotong di 1.000 baris: 2.592 transaksi, termasuk multi-line, aset yang disusutkan, draft, transaksi terhapus, dan transaksi di ujung bulan/tahun. Semua angka di Dashboard, Transaksi, Neraca, Laba Rugi, dan Arus Kas cocok dengan hitungan terpisah dari posting mentah; kode lama salah di 35 dari 36 pengecekan. Bundel iOS dan Android berhasil dibuat. Belum dicoba di perangkat atau simulator.

### Issue #51 — Draft ikut terhitung di saldo buku rekonsiliasi (17 Desember 2026)

**Gejala.** Ditemukan saat mengerjakan Issue #50, belum dilaporkan user. Semua halaman menyimpan transaksi di kunci cache yang sama, `['transactions', businessId]`, selama 5 menit. `useReconciliation` memakai kunci itu juga, tetapi mengisinya dengan query sendiri yang hanya mengambil transaksi posted. Akibatnya:
1. Dashboard dibuka lebih dulu → halaman rekonsiliasi membaca cache yang berisi draft, dan draft kas/bank ikut dijumlah ke saldo buku.
2. Rekonsiliasi dibuka lebih dulu → halaman Transaksi membaca cache tanpa draft, sehingga jumlah draft tampil 0.

**Dampak.** Kecil: 3 draft aktif di 3 bisnis, dan rekonsiliasi belum rutin dipakai.

**Perbaikan.** `useReconciliation` memakai `getTransactions()` yang sama dengan halaman lain, lalu menyaring `status === 'posted'` sendiri.

### Issue #50 — Laporan terpotong diam-diam di atas 1.000 transaksi (17 Desember 2026)

**Gejala.** Ditemukan lewat review kode, belum dilaporkan user. Supabase (PostgREST) memotong tiap response di setelan "Max rows" (1.000) dengan status sukses, dan `.limit()` yang lebih besar tidak menaikkannya. `getTransactions()` tidak dipaginasi. Begitu satu bisnis punya lebih dari 1.000 transaksi, semua laporan dihitung dari 1.000 transaksi **terbaru** saja. Yang hilang justru yang tertua, termasuk setoran modal awal.

**Jalur yang terdampak:**

| Jalur | Akibat bila terpotong |
|-------|-----------------------|
| `getTransactions()` → Dashboard, semua laporan, Budget | Angka laporan salah |
| AXION Agent (`/api/ai/chat`, `/api/ai/agent-query`, `/tanya`) | `.limit(3000)` tetap dipotong di 1.000, jawaban AI menyimpang dari laporan |
| Tool agent `get_financial_summary`, `get_contacts`, `get_business_info` | Total per periode, per kontak, dan cap table kurang |
| PDF Telegram & `/saldo` | Urutannya tanggal naik, jadi yang hilang transaksi terbaru |
| Rekonsiliasi, Asset Console (posisi & venture) | Saldo buku, kuantitas, dan cost basis salah |
| Cek duplikat: impor TikTok/Tokopedia, sync Shopee, backfill booking | Pesanan atau booking lama dicatat **dua kali** |
| `GET /api/transactions`, `GET /api/sync/pull` | Data yang dikirim tidak lengkap |

**Dampak.** Laten. Bisnis terbesar punya 550 transaksi aktif dan bertambah 216 dalam 90 hari terakhir, jadi baru akan kena sekitar Juni 2027.

**Perbaikan.** `fetchAllRows()` di `src/lib/api/fetchAllRows.ts`, dipakai semua jalur di atas:
1. Halaman disambung lewat `id` terakhir, bukan nomor baris (`.range()`). Transaksi yang ditambah, dihapus, atau diganti tanggalnya di tengah pemuatan tidak membuat baris lain terlewat atau terhitung dua kali.
2. Selesai hanya bila jumlah baris yang diterima sudah sama dengan `count: 'exact'`. Jadi tidak bergantung pada nilai "Max rows", dan bisnis di bawah 1.000 transaksi tetap cukup satu request.
3. Kegagalan di halaman mana pun melempar error, tidak pernah mengembalikan data separuh. Query yang lupa `count` atau urutan `id` juga ditolak.

`fetchPostedTransactions()` (`src/lib/api/server/postedTransactions.ts`) menggantikan lima salinan query "semua transaksi posted" di kode server. `getTransactionsForExport()` dan `getTransactionsWithAttachments()`, yang tadinya punya loop `.range()` sendiri, ikut memakai `fetchAllRows()`.

Aplikasi `mobile/` punya pola yang sama dan diperbaiki terpisah, lihat Issue #52.

**Verifikasi.** `tests/unit/fullLedgerFetch.test.ts`: client Supabase asli di atas PostgREST tiruan yang memotong di 1.000 baris. Diuji juga ke Supabase produksi (hanya membaca): query lama dan `.limit(3000)` sama-sama mengembalikan 1.000 dari 1.881 transaksi aktif, `fetchAllRows()` mengembalikan 1.881 dengan total yang sama persis dengan `SUM(amount)`. Untuk 11 bisnis yang punya transaksi, baris, neraca, dan ringkasan keuangannya identik sebelum dan sesudah.

### Issue #49 — Nilai yang lolos validasi app tapi ditolak DB (13 Desember 2026)

**Gejala.** Ditemukan saat ketiga client Supabase (`createClient`, `createServerClient`, `createAdminClient`) diberi tipe hasil generate `src/types/database.types.ts` (audit clean code Batch 5b), belum dilaporkan user. Tipe insert/update hasil generate menolak dua jalur tulis:
1. `currencyFields`/`optionalCurrencyFields` di `src/lib/validations.ts` menerima `fx_rate: null` dan `fx_gain_loss_amount: null`. Kedua kolom NOT NULL (default `1` / `0`). Klien yang mengirim `null` lewat POST bulk, PUT, atau `sync/push` (yang menyebar `validation.data` langsung ke insert) akan ditolak DB dengan error 23502, bukan ditangani.
2. `mapOrderToTransaction` (`src/lib/ecommerce/shopee/mapper.ts`) tidak mengisi `account` — kolom teks lama yang NOT NULL **tanpa** default. Setiap batch insert sinkron Shopee pasti gagal.

**Dampak.** Laten. Klien app tidak mengirim `null` untuk kolom FX; per 13 Des 2026 ada 0 koneksi Shopee dan 0 log sinkron. Ledger tidak terdampak.

**Perbaikan.** (1) Kedua field FX memakai `.nullish().transform(nullToUndefined)`: `null` dianggap tidak diisi — insert memakai default DB, update membiarkan nilai lama. (2) Mapper Shopee mengisi `account: ''`, seperti jalur insert lain (settlement, Telegram, impor Excel). Sekalian route sinkron e-commerce menolak koneksi yang token/shop-nya belum lengkap (kolomnya nullable) dengan 400, bukan crash saat dekripsi.

**Verifikasi.** `tests/unit/dbBoundary.test.ts` (null FX → undefined, nilai FX terisi diteruskan, mapper mengisi `account`). `npx tsc --noEmit` dengan client bertipe: 0 error di jalur tulis transaksi.

### Issue #48 — Panel pelunasan menyimpang antar-jenis (13 Desember 2026)

**Gejala.** Ditemukan saat menyatukan pelunasan (audit clean code Batch 3), belum dilaporkan user. Modal detail punya tiga panel pelunasan (piutang, hutang, dividen) hasil salin-tempel yang lalu berkembang sendiri-sendiri:
1. Piutang multi-baris (penjualan OTA: Dr Piutang + Dr Komisi / Cr Pendapatan) menghitung **Total terbayar = `transaction.amount − sisa`** memakai header gross. Penjualan OTA Rp1.200.000 yang piutangnya Rp969.563 dan sudah lunas menampilkan "Total terbayar Rp1.200.000" di bawah daftar pembayaran yang menjumlah Rp969.563. Panel hutang sudah benar (memakai `getPayableLineAmount`) — perbaikan Issue #26 tidak pernah sampai ke panel piutang.
2. Pratinjau jurnal konfirmasi pelunasan piutang membaca `transaction.debit_account`, yang NULL untuk multi-baris → "Cr  – " kosong. Picker Journal Entry sudah benar.
3. Panel dividen: tombol "Batal" ditulis langsung (tidak ikut bahasa Inggris).
4. `getOutstandingAmount` (piutang) mencetak 11 `console.log` debug di setiap pemanggilan, termasuk dari laporan aging dan dashboard.

**Dampak.** Tampilan saja; jurnal pelunasan & ledger benar (prefill sudah memakai baris piutang sejak #26). Per 13 Des 2026: 8 piutang OTA multi-baris yang lunas di Hillside Studio menampilkan Total terbayar yang salah.

**Perbaikan.** Satu `SettlementPanel` untuk ketiga jenis (§14.0): Total terbayar = `strategy.getTotal(t) − sisa`, pratinjau jurnal memakai `strategy.getSettledAccount(t)` (akun yang sama dengan yang benar-benar diposting), semua teks lewat i18n, porsi pokok per pembayaran berlaku untuk semua jenis. `console.log` dihapus. Perubahan tampilan kecil: tombol panel dividen kini bergaya sama dengan piutang/hutang, dan pembayaran dividen tampil sebagai kas keluar (−, abu-abu) seperti hutang.

**Verifikasi.** `tests/unit/settlementStrategy.test.ts` (total OTA = 969.563, akun yang dilunasi = baris piutang, urutan `getSettlementKind`). Uji diferensial sementara (tidak di-commit) — deteksi, sisa, dan prefill modul lama vs baru atas 4.000 transaksi acak: identik; mutasi satu aturan `original_amount` langsung menggagalkannya.

### Issue #47 — Kolom rekonsiliasi tidak pernah ada di DB produksi (13 Desember 2026)

**Gejala.** Ditemukan 11 Des 2026 saat mencoba client Supabase bertipe hasil generate (audit clean code), belum dilaporkan user. Kode memakai `transactions.is_reconciled`, `reconciled_at`, `reconciled_by`, tetapi kolom itu tidak ada di tabel produksi.

**Akar masalah.** `database/migrations/033_bank_reconciliation.sql` ada di repo tetapi tidak pernah diterapkan ke DB produksi (lebih tua dari riwayat migrasi MCP, yang mulai 20 Apr 2026).

**Dampak.** `reconcileSelected`/`unreconcile` di `src/hooks/useReconciliation.ts` serta `app/api/bank-transactions/[id]/match` & `/unmatch` gagal saat dipakai, dan daftar "belum direkonsiliasi" menganggap semua transaksi belum. Laten: per 11 Des 2026 ada 0 `bank_statement_imports`, 0 `bank_transactions`, tanpa jejak di log — fitur belum dipakai. Laporan keuangan tidak terdampak (tidak ada kalkulasi yang membaca kolom ini).

**Perbaikan.** Migr 033 diterapkan apa adanya 13 Des 2026 (aditif, `IF NOT EXISTS`): 3 kolom (`is_reconciled` default `false`) + index parsial `idx_transactions_reconciled (business_id, is_reconciled) WHERE deleted_at IS NULL`. Opsi lain — menurunkan status rekonsiliasi dari `bank_transactions.matched_transaction_id` — ditolak karena rekonsiliasi manual (tanpa baris mutasi bank) butuh flag di transaksi.

**Verifikasi.** `information_schema`: 3 kolom ada, index ada, semua 1.879 transaksi aktif bernilai `is_reconciled = false`.

### Issue #46 — Transaksi posted tanpa jurnal & jalur legacy di kalkulasi (11 Desember 2026)

**Gejala.** Ditemukan saat menghapus jalur legacy (audit clean code), belum dilaporkan user. Sejak migrasi data 15 Mei 2026 DB tidak punya transaksi aktif tanpa jurnal, tetapi empat jalur masih bisa membuatnya berstatus posted:
1. Bot Telegram dengan pengaturan status `posted`: bila `smartResolveTransaction` gagal menemukan pasangan akun, transaksi tetap disimpan posted dengan `is_double_entry=false` (dua tempat: pesan teks & struk OCR).
2. `PUT /api/transactions/[id]` dengan body `{ status: 'posted' }` mem-posting draft tanpa akun — guard `isPostableDraft` hanya ada di `/[id]/post` & `/bulk-post`.
3. Update `sync/push` — sama dengan PUT, tanpa cek apa pun.
4. `isPostableDraft` tidak mengecek flag: draft `is_double_entry=false` yang kebetulan membawa dua akun lolos ke posted, padahal laporan tidak membaca akunnya.

Baris seperti itu lalu masuk laporan lewat jalur legacy: kategori + heuristik kata kunci `classifyLegacyFin` (mis. "Pinjaman modal kerja" → ekuitas karena kata "modal" diperiksa lebih dulu), modal disuntik ulang dari `capital_investment`, dsb.

**Dampak.** Laten. Per 11 Des 2026: 0 transaksi aktif tanpa jurnal (posted maupun draft), 4 posted tanpa jurnal yang sudah soft-deleted — pesan uji bot Telegram 9 Apr 2026 (jalur bug 1 di atas), dihapus 9 Apr–2 Mei 2026.

**Perbaikan.**
- Satu aturan, `satisfiesPostedJournal`, ditegakkan di semua jalur tulis (tabel §17.1.2). `isPostableDraft` kini mensyaratkan `is_double_entry`. Telegram menurunkan status ke draft dan memberi tahu user.
- `POST /api/transactions` memverifikasi kepemilikan akun setiap kali ada akun yang dikirim, tidak hanya saat `is_double_entry=true`, supaya akun bisnis lain tidak ikut ter-posting lewat draft.
- `TransactionForm`: input akun teks bebas "format lama" dihapus; akun debit & kredit wajib di semua mode.
- `calculations.ts`: `classifyLegacyFin`, `isInterestKeyword`, dan cabang legacy di `calculateFinancialSummary`, `extractIncomeStatementLineItems`, `groupTransactionsByMonth`, `calculateBalanceSheet`, `calculateOpeningBalance`, `calculateCashFlow` dihapus (−246 baris). Transaksi tanpa jurnal kini konsisten **diabaikan** di semua laporan (`hasJournal`) — sebelumnya laba rugi menghitungnya per kategori sementara neraca memakai heuristik.
- Buku Besar (`useGeneralLedger`): `legacyCount` dan peringatan "transaksi lama" dihapus (§9.5); `buildTransactionIndex` kini mengembalikan `Map` langsung.
- Migration `156_posted_requires_journal` (constraint DB) diterapkan 13 Des 2026 setelah disetujui user. Diverifikasi: 0 baris melanggar sebelum penerapan; uji negatif (UPDATE `is_double_entry=false` pada transaksi posted di dalam blok yang di-rollback) ditolak dengan `check_violation`.

**Verifikasi.** `tests/unit/postedJournalGuard.test.ts`: PUT `{status:'posted'}` pada draft tanpa akun dan PUT superadmin `{is_double_entry:false}` pada transaksi posted **lolos (200) terhadap route versi lama** dan ditolak (400) terhadap route baru; skema create/bulk menolak posted tanpa akun di field `status`. Tes legacy (`classifyLegacyFin.test.ts` dan kasus legacy di tes neraca/arus kas/ringkasan) diganti tes "transaksi tanpa jurnal diabaikan", termasuk saldo awal yang tetap jatuh ke `capital_investment`.

### Issue #45 — PUT transaksi bisa memindahkan transaksi ke periode terkunci (11 Desember 2026)

**Gejala.** Ditemukan saat menyatukan cek period lock (audit clean code), belum dilaporkan user. Manager (bukan superadmin) bisa mengedit transaksi double-entry bertanggal di periode terbuka lalu mengganti tanggalnya ke periode yang sudah tutup buku. Route menerima perubahan itu, sehingga isi periode terkunci berubah.

**Akar masalah.** Cek period lock ditulis ulang di 9 tempat (7 file route) dengan variasi masing-masing. `PUT /api/transactions/[id]` hanya menguji `existing.date <= closed_until_date`. Dua jalur lain sudah benar: RPC multi-line (migr 082/153) menguji tanggal lama **dan** tanggal efektif, dan `/api/sync/push` sejak audit SEC-M1 juga. Di DB tidak ada trigger period lock pada `transactions`, jadi tidak ada lapisan lain yang menahan.

**Dampak.** Laten. Per 11 Des 2026 belum ada bisnis yang memakai kunci periode (0 dari 15), jadi tidak ada data yang terdampak.

**Perbaikan.** Helper `assertPeriodOpen` (`src/lib/api/server/periodLock.ts`) dipakai di semua jalur tulis (lihat tabel §17.1.1). PUT kini mengirim `[existing.date, parsed.data.date ?? existing.date]`. Helper juga menyeragamkan perilaku saat query tanggal kunci gagal: sebelumnya 8 dari 9 jalur meloloskan tulisan (fail-open; hanya bulk-delete yang menolak), kini semuanya menolak dengan 500 (fail-closed).

**Verifikasi.** `tests/unit/periodLock.test.ts`: kasus "pindah ke periode terkunci" gagal (200) terhadap route versi lama dan lulus (423) terhadap route baru; superadmin tetap dikecualikan.

### Issue #44 — Laporan PDF Telegram membaca akun parsial (11 Desember 2026)

**Gejala.** Ditemukan saat menyatukan predikat kas (Issue #43), belum dilaporkan user. Laporan PDF dari bot Telegram (`src/lib/telegram/reportGenerator.ts`: Laba Rugi, Neraca, Arus Kas) dihitung dari data yang tidak lengkap. 1 koneksi Telegram aktif.

**Akar masalah.** Query-nya berbeda dari jalur laporan aplikasi:
1. Akun di-select parsial (`id, account_code, account_name, account_type, normal_balance`). `calculateCashFlow` membaca flag `is_cash_equivalent` yang tidak ikut terambil, sehingga **tidak ada transaksi kas yang terdeteksi** dan PDF Arus Kas kosong. Neraca PDF juga kehilangan `default_category`/`is_stock`: aset non-kas jatuh ke "Aset Lancar Lainnya" dan tarik modal salah klasifikasi. Kas di Neraca PDF hanya benar karena fallback kode 1100/1200, yang kini dihapus.
2. Sumbernya view `active_transactions`, yang daftar kolomnya beku sejak view dibuat (tanpa `is_multi_line`), dan query tidak memuat `journal_lines`. Akibatnya 330 jurnal multi-baris (7 bisnis) dihitung seolah legacy atau double-entry tanpa akun.
3. View tidak memfilter status, jadi draft ikut terhitung (saat ini 3 draft), padahal laporan aplikasi hanya memakai transaksi posted.

**Perbaikan.** Helper `postedTransactionsQuery()` di `reportGenerator.ts` (sejak Issue #50 digantikan `fetchPostedTransactions()`) dipakai kedua query PDF: tabel `transactions` + `debit_account/credit_account:accounts(*)` + `journal_lines(*, account:accounts(*))`, `deleted_at IS NULL`, status `posted`/NULL. Bentuknya kini sama dengan `/api/transactions` dan perintah tanya-jawab Telegram (`commands.ts`).

**Pelajaran.** Predikat flag-only mensyaratkan akun dimuat lengkap. Fallback kode menyembunyikan select parsial ini sama seperti ia menyembunyikan flag yang hilang di Issue #43.

### Issue #43 — CoA default kehilangan flag & akun sejak migr 090 (11 Desember 2026)

**Gejala.** Ditemukan saat audit clean code, belum dilaporkan user. Bisnis yang dibuat sesudah migr 090 diterapkan (28 Mei 2026 22:23 UTC) mendapat "1100 Cash" & "1200 Bank" tanpa `is_cash_equivalent`. Salah satunya aktif (206 baris jurnal multi-line di kedua akun itu): Laporan Arus Kas-nya kosong, sementara Neraca tetap menampilkan saldo kas.

**Akar masalah.**
1. Migr 090 (hardening auth `SECURITY DEFINER`) mendefinisikan ulang `create_default_accounts` dari isi versi lama — catatan rollback-nya sendiri menyebut "versi sebelumnya dari migration 013". Semua tambahan sesudahnya hilang: flag kas (071), `is_stock` di 3100 (074), akun 3200 (047/071), akun 4200/5400 (079). Migr 085 sudah lebih dulu kehilangan `is_stock` dan 4200/5400 dengan pola yang sama.
2. Regresi tidak ketahuan karena deteksi "akun kas" punya beberapa semantik di kode: `classifyAsset` di Neraca memakai fallback kode 1100/1200, tetapi `isCashAccount(account)` di `calculateCashFlow`/`calculateOpeningBalance` hanya membaca flag. Fallback di satu tempat menutupi flag yang hilang di tempat lain.

**Dampak per akun.**
- 1100/1200 tanpa flag → transaksi kas terlewat dari Arus Kas (live di 1 bisnis).
- 3100 tanpa `is_stock` → setoran modal tidak masuk ROI/cap table (belum ada posting ke 3100 di bisnis terdampak).
- 4200/5400 hilang → `settle_transaction` melempar error saat pelunasan penuh piutang/hutang valas yang punya selisih kurs (belum ada transaksi valas di bisnis terdampak).
- 3200 hilang → tidak berdampak ke laporan (laba ditahan dihitung otomatis).

**Perbaikan.**
1. Migr 154: fungsi = isi 090 (cek auth, `search_path`, grant tetap) + flag kas, `is_stock`, akun 3200. Backfill flag kas & `is_stock` hanya pada akun sistem bisnis yang dibuat sejak 090, dengan aturan konservatif 071/074 (kode **dan** nama), sehingga akun lama "1100 Current Assets"/"1200 Fixed Assets" tetap tanpa flag.
2. Migr 155: fungsi + 4200/5400 (isi persis 079). Backfill dengan aturan 079 (hanya bisnis dengan parent 4000/5000 standar dan kode belum dipakai) → 3 bisnis. Bisnis dengan CoA custom tidak disentuh.
3. Akun 3200 tidak disisipkan ke bisnis yang sudah ada — tidak ada logika yang bergantung padanya.
4. §2.4 kini mencantumkan daftar akun default + aturan redefinisi (berangkat dari `pg_get_functiondef`, bukan file migrasi lama).

**Verifikasi (SELECT).** Fungsi live memuat keempat perbaikan; bisnis pasca-090 dengan Cash/Bank tanpa flag = 0; 3100 tanpa `is_stock` = 0; bisnis tanpa 4200 = 0; sisa 1100/1200 tanpa flag hanya "Current Assets"/"Fixed Assets" tanpa transaksi.

**Tindak lanjut kode (selesai, 11 Des 2026).** Semua cek "akun kas" kini lewat satu predikat flag-only `isCashAccount` di `src/lib/accounting/classification.ts` (ASSET && `is_cash_equivalent`). Ia menggantikan 15 cek berbeda semantik di 13 file: `isCashBalanceAccount` + `classifyAsset` + overload `isCashAccount` (calculations), cek kode di highlight ekuitas halaman transaksi, `isCashEquivalent` (rekonsiliasi & Quick Entry), `isCashAccount` lokal (kontak), `getCashDirection` kembar (halaman rekonsiliasi & `SideBySideMatcher`), filter General Ledger, `resolveCashAccount` (POS), `detectCategory`, enam cek inline di `accountResolver` agent, serta `TransactionList`/`assetConsole`. Arah kas transaksi juga satu: `getCashDirection` (dipakai kontak & rekonsiliasi). Kode 1100/1200 tersisa hanya sebagai urutan preferensi rekening default (`DEFAULT_CASH_CODE`/`DEFAULT_BANK_CODE`). Efek samping yang sengaja: `accountResolver` agent dan sinkronisasi Shopee (`/api/ecommerce/sync`, kini memakai `findDefaultCashAccount`) tidak lagi bisa memilih akun berkode 1200/1100 yang bukan kas (mis. "1200 Fixed Assets" di CoA custom) sebagai rekening penerima. Satu jalur yang bergantung pada fallback, yaitu laporan PDF Telegram, diperbaiki di Issue #44. Diuji di `classification.test.ts` & `calculateBalanceSheet.test.ts`.


### Issue #42 — Pendapatan piutang bertanggal ke depan hilang dari chart dashboard (4 Desember 2026)

**Gejala.** Dashboard Hillside Studio bulan Desember: KPI Revenue Rp5.168.461 ("2 incoming transactions"), tapi tooltip Dec di Monitoring Overview menunjukkan Revenue Rp0 / Expenses Rp120.000, dan Expense Breakdown hanya berisi Subscription 100%. Kedua transaksi pendapatan adalah booking OTA multi-line `Dr Piutang Usaha + Dr Komisi Platform / Cr Short-term Rent`, tanggal 4 & 22 Des.

**Bukan karena akunnya piutang.** Pendapatan diakui saat Cr REVENUE (akrual), apa pun akun debitnya — KPI card, Laba Rugi, dan sparkline sudah benar.

**Akar masalah.**
1. `buildMonitoringDataPoints()` (`src/lib/monitoring.ts`) memotong transaksi yang `date > now` untuk tahun berjalan. Booking 22 Des (dicatat di muka sbg piutang) terbuang; transaksi 4 Des juga terbuang bila dashboard dibuka sebelum 07.00 WIB karena `new Date('YYYY-MM-DD')` = tengah malam UTC. KPI card & sparkline tidak punya batas ini, jadi angkanya tidak cocok.
2. `ExpenseBreakdownChart` hanya membaca header transaksi kategori OPEX/VAR/TAX + `debit_account`. Baris beban di dalam jurnal multi-line (Komisi Platform Rp889.234 di transaksi ber-kategori EARN) tidak pernah terhitung.

**Perbaikan.**
1. Batas "hari ini" dihapus — semua transaksi di tahun terpilih masuk bucket-nya, sama dengan KPI card. Test: `tests/unit/monitoring.test.ts` (*includes future-dated entries…*).
2. Breakdown kini mengikuti `calculateFinancialSummary`: multi-line → baris EXPENSE dari `journal_lines` (neto debit−kredit, kecuali header FIN = bunga); closing entry dilewati; pelunasan akrual (Dr Hutang) dilewati; reimbursement (Cr Beban) mengurangi akunnya; akun bernilai neto ≤ 0 tidak ditampilkan.

### Issue #41 — Kuantitas crypto tidak ikut transaksi beli/jual (4 Desember 2026)

**Gejala.** Asset Console bisnis AXION Ventura menampilkan BTC **0,000006 Coin**,
avg Rp439 miliar/coin, P/L −99,78%. Posisi riil **0,00262337 BTC**. Empat pembelian
terakhir (TXN-2026-0319, 0324, 0325, 0326) menaikkan Total Invested tapi tidak
menaikkan Unit. Kebetulan keempatnya bermata uang USD, sehingga dugaan awal
mengarah ke mata uang. Mengisi `posted_at` tidak berpengaruh.

**Akar masalah.** Bukan mata uang. Sejak 2 Agt 2026, untuk `asset_class = 'crypto'`
engine memakai `catalog_items.asset_lot_size` ("Jumlah yang Dipegang", diisi
manual) sebagai total Unit, alih-alih SUM `meta.unit_breakdown.quantity`. Nilai
tersimpan 0,00000599 adalah dust setelah jual 22 Agt (0,00302599 − 0,00302).
Karena angka itu kebetulan cocok dengan dua transaksi pertama, keduanya *terlihat*
terhitung normal. Cost basis tetap dari transaksi (Rp2.631.517), lalu dibagi
Unit basi: 2.631.517 / 0,00000599 ≈ Rp439 miliar.

**Masalah ikutan yang ikut ditutup:**
- `summarizeHoldings()` dan filter posisi membandingkan kuantitas dengan
  `EPSILON = 0.01` (toleransi rupiah). Posisi crypto < 0,01 coin tidak dihitung
  sebagai instrumen terbuka. Kini memakai `QTY_EPSILON = 1e-9`.
- `formatQuantity()` membulatkan ke 6 desimal (0,00000599 → "0,000006"). Kini 8
  desimal, sama dengan `roundQty`.

**Perbaikan.** Override dicabut (§28.4a). Crypto memakai SUM transaksi seperti
kelas lain. Rasio lot crypto dikunci 1 di `lotSizeOf()`, sehingga nilai basi di
DB tidak perlu dimigrasi. Field "Jumlah yang Dipegang" dihapus dari form Katalog.
Test reproduksi dengan enam transaksi nyata ada di `tests/unit/assetConsole.test.ts`.

**Kelas lain diperiksa, tidak terdampak:** stock (BBCA 4 lot, BMRI 3 lot), property,
dan gold sudah memakai SUM transaksi. Venture membaca cap table bisnis target (§28.4b).

---

### Issue #40 — Tanggal mundur sehari di WIB (3 Desember 2026)

**Gejala.** Dari dashboard (filter bulan Maret) klik kartu Laba/Rugi → laporan dibuka
dengan `endDate=2026-03-30`: transaksi tanggal 31 hilang dari laba-rugi, dan
`PeriodFilterCard` tidak mengenali rentang itu sebagai "satu bulan" sehingga panah ‹ ›
menggeser dari bulan *sekarang*, bukan dari Maret.

**Akar masalah.** `new Date(y, m, d).toISOString().split('T')[0]` — `Date` lokal
tengah malam dikonversi ke UTC; di UTC+7 hasilnya hari sebelumnya. Pola yang sama
membuat default "hari ini" di form transaksi & `asOfDate` Neraca menjadi *kemarin*
bila dibuka sebelum 07.00 WIB, dan tombol "bulan ini" di General Ledger mulai dari
hari terakhir bulan lalu.

**Perbaikan.** Helper baru `src/lib/utils/date.ts` (`toLocalDateString`,
`todayLocal`, `lastDayOfMonthLocal`, `firstDayOfMonthLocal`) dipakai di:
dashboard drill-down Laba/Rugi, `useDashboard`, `useBalanceSheet`, General Ledger
(bulan ini + label "As of"), default tanggal `QuickTransactionForm`,
`TransactionForm` (+ `fx_rate_date`), `MultiLineJournalForm`, Journal Entry, dan
duplikat transaksi. Test `tests/unit/localDate.test.ts` dijalankan dengan
`TZ=Asia/Jakarta`.

**Sengaja belum disapu.** Masih ada ±40 pemakaian pola `toISOString()` lain.
Pemakaian pada `Date` hasil parse string ISO (`new Date('2026-03-31')`) aman karena
sudah tengah malam UTC. Jangan cari-ganti buta. Kasir, pembayaran booking, dan
invoice menyusul di Issue #58. Kode server (Telegram, konteks AI, modal awal) berjalan
di Vercel ber-UTC dan menyusul di Issue #59: semua bisnis memakai WIB. Daftar sisanya
ada di sana.

---

### Issue #39 — Tiga lubang hak akses di lapisan RLS (17 September 2026)

Ditemukan saat menelusuri lint `multiple_permissive_policies` (94 kombinasi) dari
Supabase advisor. Jumlah itu ternyata bukan sekadar soal kecepatan: policy yang
bertumpuk menyembunyikan tiga policy tangkap-semua warisan migrasi lama.

**Kenapa policy bertumpuk itu berbahaya.** Policy permisif di-**OR**. Satu policy
longgar cukup untuk membatalkan semua policy ketat di sebelahnya, dan itu tidak
terlihat dari membaca policy ketatnya saja.

#### (a) Investor bisa menulis transaksi

`transactions` punya empat policy. Tiga menyusun RBAC dengan benar:

| Policy | Cmd | Syarat |
|---|---|---|
| `Investors can view transactions` | SELECT | role ∈ {investor, superadmin}, `deleted_at IS NULL` |
| `Managers can manage transactions` | ALL | role ∈ {business_manager, superadmin}, `deleted_at IS NULL` |
| `Managers can soft delete transactions` | UPDATE | role ∈ {business_manager, superadmin} |

Yang keempat, `Users can manage transactions` (FOR ALL), hanya berbunyi:

```sql
business_id IN (SELECT business_id FROM user_business_roles WHERE user_id = auth.uid())
```

Tanpa filter role, tanpa filter `deleted_at`. Dikonfirmasi lewat `EXPLAIN` sebagai
investor murni: rencana UPDATE lolos tanpa `One-Time Filter: false`, dan salah satu
cabang OR-nya adalah `Index Only Scan … Index Cond: (user_id = auth.uid())` tanpa
tes role sama sekali.

Setelah dicabut, investor yang sama: **436 baris terbaca, 0 baris bisa ditulis**.

#### (b) Eskalasi diri jadi superadmin

`user_business_roles` punya dua policy INSERT (`Users can join businesses` dan
`Users can insert own roles`) yang `WITH CHECK`-nya hanya `user_id = auth.uid()`.
Karena `business_id` dan `role` tidak dibatasi, baris berikut lolos:

```json
{ "user_id": "<diri sendiri>", "business_id": "<bisnis siapa pun>", "role": "superadmin" }
```

CHECK constraint kolom memang mengizinkan `'superadmin'`, dan **tidak ada trigger**
di tabel ini — `prevent_default_role_self_promotion` ternyata hanya menempel di
`profiles.default_role`, yang sifatnya kosmetik; otoritas sesungguhnya ada di kolom
`user_business_roles.role`.

Digabung dengan (a), rantainya: user baru mana pun → gabung bisnis siapa pun →
akses tulis penuh ke ledger bisnis itu.

Penggantinya hanya mengizinkan satu self-insert yang sah — mengklaim bisnis yang
baru kita buat sendiri (dipakai `POST /api/businesses`):

```sql
CREATE POLICY "Creator can claim own business" ON user_business_roles
  FOR INSERT TO authenticated
  WITH CHECK (
    user_id = (select auth.uid())
    AND public.is_business_creator(business_id)   -- SECURITY DEFINER, wajib
  );
```

`is_business_creator()` **harus** SECURITY DEFINER (migr 150). Versi pertama
memakai subquery biasa ke `businesses` dan memicu rekursi tak hingga lewat
`businesses_read` — sama seperti Issue #11 dulu.

Jalur gabung lain tidak terpengaruh: `use_invite_code()` adalah SECURITY DEFINER
yang melakukan INSERT sendiri (menembus RLS) dan mengambil role dari **kode
undangan**, bukan dari input user; undangan oleh manager tetap lewat
`Business managers can insert roles`.

#### (c) Isolasi tenant `businesses` bocor

Dua policy SELECT selimut membatalkan `businesses_read`:

```
"Authenticated users can view all businesses"  TO authenticated  USING (true)
"Anyone can view active businesses"            TO public         USING (is_archived = false)
```

Diukur langsung: seorang manager yang berhak atas 2 bisnis membaca semua 15.
Yang ikut terbawa bukan cuma nama — `getAvailableBusinesses()` memanggil
`select('*')` dari browser, sehingga `ical_feed_token` (token feed .ics; pemegangnya
bisa berlangganan kalender booking bisnis mana pun), `qris_image_url`,
`property_address`, `registered_address`, dan `invoice_settings` ikut terkirim.

Policy itu ada untuk menopang daftar pilihan di `/join-business`. **Menyempitkan
`select()` di sisi klien tidak menutup apa pun** — RLS tidak bisa membatasi kolom,
dan PostgREST melayani `select=*` dari siapa pun. Jadi penyaringannya dipindah ke
server: `GET /api/businesses/discoverable` (admin client) mengembalikan hanya
`id`, `business_name`, `logo_url`, `capital_investment`. Kolom modal sengaja
dipertahankan karena kartu pilihan memang menampilkan "Modal: Rp …" untuk calon
investor. Setelah policy selimut dicabut, manager tadi kembali membaca **2** bisnis.

#### Yang sengaja TIDAK dikerjakan

* **70 FK tanpa index** (lint `unindexed_foreign_keys`) — mayoritas kolom audit
  (`created_by`/`updated_by`) ke `auth.users` yang tidak pernah di-join, pada tabel
  di bawah 350 baris. Satu-satunya kandidat besar, `journal_lines.account_id`,
  ternyata tidak pernah dipakai sebagai filter DB: general ledger meng-index
  `account_id` di memori JavaScript dan mengambil `journal_lines` embedded lewat
  `transaction_id` — yang indexnya sudah ada dan terpakai 2,7 juta kali. Menambah
  70 index hanya memperlambat tulis tanpa manfaat baca.
* **25 index nganggur** — mayoritas milik skema `auth`/`storage` bawaan Supabase,
  sisanya UNIQUE constraint yang menjaga integritas (bukan kecepatan), jadi tidak
  boleh di-drop.
* **`btree_gist` di skema public** — memindahkannya butuh drop constraint yang
  bergantung padanya (exclusion constraint anti-double-booking); risikonya tidak
  sepadan dengan manfaatnya.
* **Leaked password protection** (HaveIBeenPwned) masih mati — hanya bisa
  dinyalakan lewat Supabase Dashboard, bukan migrasi.

#### Pelajaran: verifikasi ekspresi policy ≠ verifikasi policy

Migrasi 148 diverifikasi dengan menjalankan ekspresi `WITH CHECK`-nya sebagai
query biasa (`SELECT EXISTS (SELECT 1 FROM businesses WHERE created_by = auth.uid())`)
— hasilnya benar, dan rekursinya **tidak terpicu**. Rekursi baru muncul ketika
ekspresi itu dievaluasi Postgres *sebagai policy*, karena barulah subquery ke
`businesses` ikut tunduk pada RLS `businesses`.

Artinya: menguji ekspresi policy di luar konteksnya tidak membuktikan apa pun
tentang policy tersebut. Policy yang menyentuh tabel lain harus diuji dengan
DML sungguhan (INSERT/UPDATE) sebagai role target, atau — kalau tabel yang
disentuh punya policy yang menunjuk balik — langsung pakai helper SECURITY
DEFINER sejak awal. Aturan praktisnya: **policy RLS yang menanyakan tabel
ber-RLS lain hampir selalu butuh SECURITY DEFINER.**

#### Migrasi terkait

| Migr | Isi |
|---|---|
| 146 | Bungkus 72 policy: `auth.uid()` → `(select auth.uid())`. Subquery skalar tanpa korelasi di-hoist jadi InitPlan, dievaluasi sekali per query alih-alih sekali per baris. Lint `auth_rls_initplan` 72 → 0 |
| 147 | `SET search_path = public` pada 13 function; cabut EXECUTE dari `PUBLIC` + `anon` (keduanya perlu — hak anon menetes lewat PUBLIC); function trigger dikunci juga dari `authenticated`; grant tabel `ocr_*` dicabut. Lint `anon_security_definer_function_executable` 23 → 0 |
| 148 | Lubang (a) & (b) + cabut 9 policy kembar yang ekspresinya identik/subset |
| 149 | Lubang (c) + `GET /api/businesses/discoverable` |
| 150 | **Regresi dari 148**: policy pengganti menguji kepemilikan lewat subquery langsung ke `businesses`, dan subquery itu tunduk RLS → `businesses_read` menanyakan `user_business_roles` → policy itu lagi. `ERROR: infinite recursion detected in policy for relation "user_business_roles"`, POST /api/businesses gagal 500. Diperbaiki dengan helper SECURITY DEFINER `is_business_creator(uuid)` |


### Issue #38 — Deteksi hutang masih keyword-based di satu jalur (27 Agustus 2026)

**Gejala.** Di Journal Entry → "Pay Debt", daftar "Pilih hutang yang mau dibayar" hanya
menampilkan tiga pencairan Flexi Cash (Crisis 1, Crisis 2, PaCCko). Pencairan keempat —
`#TXN-2023-0001 "Flexi Cash - aa pinjem"`, Rp 2.000.000 — tidak pernah muncul, sehingga
hutangnya tidak bisa dilunasi lewat jalur yang tertaut (`meta.settlement_of_transaction_id`)
dan selamanya tampil belum dibayar.

**Akar masalah.** Bukan datanya. Jurnal "aa pinjem" sudah benar: `Dr 1200 Bank 2.000.000 /
Cr 2100 Flexi Cash 2.000.000` — sesuai loan advice-nya yang memang **service fee 0%**,
sehingga withdrawal = disbursement dan tidak ada baris fee untuk dipecah. Yang membedakannya
dari Crisis 1/2 hanyalah **bentuk pencatatan**: ia double-entry 2 baris, sementara yang lain
multi-line 3 baris (ada baris fee 2%).

`isPayableTransaction()` memperlakukan kedua bentuk itu dengan standar berbeda:

```
multi-line   → line.account?.account_type === 'LIABILITY'          ← lolos
double-entry → account_type === 'LIABILITY'
               DAN /hutang|utang|payable/i.test(account_name)      ← "Flexi Cash" gagal
```

Akun `2100 Flexi Cash` bertipe LIABILITY tetapi namanya tidak mengandung kata
"hutang"/"utang"/"payable", jadi tes nama membuangnya. Konsekuensinya sebuah pinjaman bisa
settleable atau tidak **tergantung berapa baris jurnalnya** — properti yang sama sekali tidak
relevan dengan apakah ia hutang.

Ini kambuhnya **Issue #22** (deteksi receivable/payable via keyword heuristic). Migrasi 085
sudah memasang flag `is_trade_receivable`/`is_operating_payable` dan sisi piutang sudah
direfaktor ke `classification.ts`, tapi detektor settlement sisi hutang terlewat dan masih
memegang regex mentahnya sendiri.

**Perbaikan.** `isAnyPayableAccount()` baru di `src/lib/accounting/classification.ts`, mirror
dari `isAnyReceivableAccount()` di sisi piutang: sebuah liabilitas bisa dilunasi karena
`account_type`-nya LIABILITY, titik — tanpa tes nama. `isPayableTransaction()` dan
`getPayableAccountId()` kini memakainya di **kedua** jalur, sehingga bentuk pencatatan tidak
lagi mengubah hasil klasifikasi.

**Cakupan efek.** `isPayableTransaction()` juga dipakai `useArApAging` (AP aging),
`TransactionDetailModal` (section "Pelunasan Hutang"), dan tab "Belum Lunas" di halaman
transaksi. Ketiganya ikut melebar secara konsisten: hutang double-entry ber-nama non-standar
yang selama ini tak terlihat kini muncul. Tidak ada yang menyempit — perubahan ini murni
aditif terhadap perilaku sebelumnya.

**Catatan simetri yang masih terbuka.** AR aging memakai `isTradeReceivableTransaction`
(trade saja), sedangkan AP aging memakai `isPayableTransaction` (semua liabilitas termasuk
pinjaman). Jadi laporan AR/AP Aging belum benar-benar simetris: sisi AP ikut memuat hutang
pembiayaan. Membuatnya simetris butuh `isOperatingPayableTransaction` tersendiri dan
**mengeluarkan** pinjaman dari AP aging — perubahan perilaku laporan yang belum diputuskan,
jadi sengaja tidak dilakukan bersama fix ini.

### Issue #37 — Penjualan POS mengurangi stok tanpa menyentuh ledger (19 Agustus 2026)

**Gejala.** Untuk bisnis yang mengkapitalisasi pembelian stok ke akun Persediaan, tiap
penjualan lewat kasir POS membuat Neraca dan Laba Rugi meleset searah: Persediaan tetap
penuh padahal barang sudah keluar, dan HPP tak pernah muncul di periode penjualan. Laba
Kotor overstated sebesar harga pokok barang yang terjual.

**Akar masalah.** `useCashier.checkout()` menjurnal hanya sisi penjualan (Dr Kas / Cr
Pendapatan) lalu memanggil `decrement_catalog_stock`. RPC itu mengurangi
`catalog_items.stock_qty` — angka kuantitas di tabel katalog, **bukan** entri buku besar.
Tidak ada jalur apa pun yang melepas nilai persediaan. Kuantitas dan nilai hidup di dua
dunia yang tak pernah bertemu.

Satu-satunya jembatan yang ada, `handleConvertStockToCOGS` (§13.0), justru punya cacatnya
sendiri: ia **mengubah `debit_account_id` transaksi pembelian lama** dari Persediaan ke HPP,
sehingga beban mendarat di periode pembelian dan jurnal historis termutasi.

**Perbaikan** (migrasi 134 + `planCogsPosting`): kolom baru `catalog_items.cost_price`
(standard cost per satuan) memungkinkan checkout merakit jurnal HPP **tersendiri**,
Dr HPP / Cr Persediaan, bertanggal hari penjualan — tanpa menyentuh jurnal pembelian mana
pun. Mekanisme, tiga gerbangnya, dan efek per laporan: **§13.5**.

**Kasus elvéa Indonesia — kenapa gerbangnya menentukan kebenaran.** Data real mengonfirmasi
elvéa (satu-satunya bisnis yang benar-benar melacak stok, 11 item) mencatat **seluruh 46
transaksi VAR-nya langsung ke `5200 Variable Cost (COGS)`** dan tidak punya akun Persediaan
sama sekali. Model beban-saat-beli itu konsisten dengan dirinya sendiri; menambahkan auto-HPP
saat jual justru **menghitung beban dua kali**. Jadi gerbang "punya akun Persediaan" bukan
sekadar penjaga null — ia yang menentukan kebenaran.

**Tidak ada backfill**, jadi tidak ada buku berjalan yang berubah oleh perbaikan ini.

#### Tindak lanjut 20 Agustus 2026 — akun Persediaan disediakan (migrasi 135)

Membiarkan elvéa tanpa akun Persediaan berarti satu-satunya pengguna nyata fitur ini tidak
akan pernah kebagian. Migrasi `135_provision_inventory_account.sql` membuat `1500 Persediaan`
(ASSET, `default_category='VAR'`, induk `1000 Assets`, bukan akun sistem) untuk setiap bisnis
aktif yang punya item ber-`track_stock` tapi belum punya akun persediaan. Kriterianya kena
tepat satu bisnis: elvéa. More&Tea (juga `produk`) tidak punya item ber-`track_stock`, jadi
sengaja dilewati — akun kosong yang tak dipakai hanya mengotori CoA.

**Migrasi ini tidak mengubah satu pun angka.** Akun lahir bersaldo nol dan tak ada transaksi
yang disentuh. Yang berubah hanya: gerbang pertama kini terbuka, sehingga urutan prasyarat di
§13.5 bisa dijalankan pemilik.

**Temuan yang mengubah bentuk solusinya: elvéa PRODUSEN, bukan pengecer.** 46 transaksi VAR
mereka adalah **bahan baku & kemasan** — castor oil 10L, shampo kemiri 60L, botol 100/250ml,
label, shrink, spoolie — dan **nol** di antaranya tertaut ke item katalog
(`meta.catalog_item` kosong di semua baris). Artinya harga pokok per produk jadi (mis. "Shampo
Kemiri Hitam 250ml") tidak bisa diturunkan dari transaksi pembelian mana pun; ia butuh **bill
of materials** — isi cair per ml + botol + label + shrink — yang belum ada di aplikasi.
Persediaan mereka juga sebenarnya tiga jenis (bahan baku, kemasan, barang jadi), bukan satu.

Karena itu `cost_price` ke-11 item sengaja dibiarkan 0 dan **tidak ditebak**. Memposting angka
harga pokok hasil tebakan ke buku besar nyata bukan wewenang migrasi; nilainya diisi pemilik
lewat stock opname, atau menyusul bila BOM dibangun. Sampai itu terjadi, elvéa tetap berjalan
dengan model beban-saat-beli dan auto-HPP tetap diam — yang benar, bukan kompromi.

### Issue #36 — Card "Business Capital" menampilkan CAPEX, bukan modal usaha (13 Agustus 2026)

**Gejala** (dilaporkan user, data real Ventures): card Manage Business yang sebelumnya
menunjukkan ~432jt mendadak jadi **Rp 0** setelah migrasi 128, padahal tidak ada transaksi
yang dihapus. More&Tea 57,7jt → juga anjlok.

**Akar masalah — salah label, bukan salah hitung.** Sejak migrasi 077 card berlabel
"Business Capital" diisi `capital_investment + CAPEX`. CAPEX = *belanja modal*, khusus aset
tetap. "Business capital"/modal usaha jauh lebih luas: mencakup **modal kerja** — kas,
piutang, dan persediaan. Motor yang dibeli untuk dijual lagi adalah modal yang berubah wujud
dari kas jadi barang dagangan, tetap modal.

Migrasi 128 (ACC-M12) benar sebagai perbaikan CAPEX — persediaan & piutang memang bukan
belanja modal — dan justru migrasi itulah yang **menyingkap** mismatch yang sudah ada 51
migrasi sebelumnya: begitu definisi CAPEX diperketat, bisnis yang seluruh modalnya berputar
di persediaan tidak punya apa pun lagi untuk ditampilkan. Ventures (sektor `finance`,
`capital_investment` = 0) isinya persis 407jt persediaan + 13,3jt piutang usaha + 12,2jt
piutang talangan — ketiganya dikecualikan 128, sisanya nol.

**Perbaikan** (migrasi 132): isi card diselaraskan dengan labelnya — RPC baru
`get_total_assets_by_business()` mengembalikan **total aset** (kas + piutang + persediaan +
aset tetap neto), yakni sisi penggunaan modal. Angkanya wajib sama dengan baris "Total Aset"
di Neraca, jadi RPC meniru tiap filter `calculateBalanceSheet()`:

| Aspek | 077/128 (CAPEX) | 132 (total aset) |
|-------|-----------------|------------------|
| Cakupan akun | ASSET non-kas, bukan persediaan/piutang | seluruh akun ASSET |
| Jurnal multi-baris | diabaikan (`journal_lines` di luar cakupan) | ikut, via `journal_lines` |
| Status transaksi | semua non-deleted | hanya `posted`/NULL (= `useReportData`) |
| Jurnal penutup | ikut terhitung | dikecualikan (`isClosingEntry`, ACC-M3) |
| Penyusutan | tidak ada | dikurangkan (straight-line, `depreciation.ts`) |
| `capital_investment` | selalu ditambahkan | **fallback saja**, hanya bila bisnis belum punya transaksi |

Identitas yang dipakai: `total aset = Σ saldo akun ASSET (debit − kredit) − akumulasi
penyusutan`, setara `adjustedTotalAssets` di `calculations.ts` karena `classifyAsset()`
mempartisi seluruh nilai aset ke lancar + tetap. Fallback `capital_investment` dipersempit
karena modal awal sudah otomatis dibukukan sebagai transaksi "Modal Investasi Awal"
(`app/api/businesses/route.ts`) — menambahkannya lagi = double-count, senada Issue #24.

**Dampak angka** (13 Agt 2026): Ventures 0 → 407.131.742 · Hillside Studio 369.034.797 →
370.365.608 (kini net setelah 17,5jt penyusutan) · TELYUFOLK 11.525.500 → 24.835.888 ·
Telcantik 0 → 400.000 · elvéa 39.319 → 1.459.273 · **More&Tea 57.730.000 → −6.338.354**.

> ⚠️ Nilai negatif sengaja **tidak** di-clamp ke nol. More&Tea: aset tetap 57,4jt dengan
> Kas −4,9jt dan Bank −58,8jt — belanja tercatat tapi sumber dananya (setoran modal/pinjaman)
> tidak pernah dibukukan. Ventures punya gejala sama (Bank −53jt). Card yang menampilkan
> minus adalah sinyal celah pembukuan yang memang perlu ditutup, bukan bug hitung.

**Catatan implementasi**: penyusutan di SQL memakai `CURRENT_DATE` (zona waktu server)
sedangkan versi TS memakai jam browser — selisih maksimum satu bulan penyusutan, hanya
tepat di pergantian bulan. `get_capex_by_business()` tidak di-drop: definisinya benar,
hanya sudah tidak dipanggil UI.

### Issue #30 — Hardening kalender booking (unit flag, anti double-booking DB, atomicity mark paid)

**(a) Denominator occupancy salah — semua item katalog dihitung sebagai unit.**
`CalendarLauncher` memakai `getCatalogItems(activeOnly)` mentah sebagai daftar unit; data real
(Hillside Studio) menunjukkan 4 item = 1 studio fisik + rate plan/add-on ("Weekday/Weekend
Daily Rent", "Monthly Rent", "Cleaning Service") → `availableNights` 4× terlalu besar,
occupancy/RevPAR jauh understated, dan item non-kamar nongol di dropdown unit BookingModal.
Klasifikasi otomatis by `item_type`/`unit` tidak mungkin benar (form default `product`, satuan
free-text, "Cleaning Service" pun bersatuan "Malam"). **Fix (migr 115):** flag eksplisit
`catalog_items.is_bookable_unit` (default TRUE = perilaku lama), checkbox di form Katalog
(sektor akomodasi saja); difilter di CalendarLauncher, `/leads`, dan backfill. Owner tinggal
meng-uncheck item non-kamar.

**(b) Double-booking hanya dicegah client-side.** Cek overlap `findOverlappingBookings`
debounced 250ms di modal — dua sesi simultan (atau submit cepat) bisa tembus; tidak ada
constraint DB. **Fix (migr 115):** exclusion constraint `bookings_no_double_booking`
(btree_gist, `catalog_item_id WITH =` + `daterange(check_in, check_out) WITH &&`, partial:
non-eksternal + non-cancelled + non-deleted). Diverifikasi sebelum apply: seluruh 64 booking
existing ber-`catalog_item_id` NULL → tidak ada pelanggaran saat pemasangan. SQLSTATE 23P01
dipetakan ke pesan ramah di `createBooking`/`updateBooking`.

**(c) `markBookingPaid` non-atomik.** Urutan lama: buat transaksi EARN → update booking; bila
update gagal, transaksi orphan tertinggal (booking tetap `unpaid` tanpa `transaction_id`) dan
retry menggandakan pendapatan. Guard "sudah lunas" juga memakai state client yang bisa basi
(dua tab). **Fix:** re-fetch `getBookingById` sebelum menulis (tolak yang sudah
lunas/terhapus), dan kompensasi `deleteTransaction` (soft-delete) bila penautan gagal; bila
kompensasi ikut gagal, pesan error menyebut nama tamu untuk dicek manual di halaman Transaksi.
Lihat Section 27.5.

### Issue #29 — Bug-hunt batch fix 03 Juli 2026 (draft multi-line, HPP draft, Tandai Lunas stale)

**(a) Draft jurnal multi-line tidak bisa diposting sama sekali.** Guard `isPostableDraft()`
(ditambahkan bersama fitur Save Draft, 02 Juli) mensyaratkan `debit_account_id` &
`credit_account_id` terisi di row transaksi. Padahal constraint `transactions_account_rules`
(migr 036) justru MEWAJIBKAN kedua kolom itu NULL untuk `is_multi_line=true` (akun hidup di
`journal_lines`), dan halaman journal-entry membuat multi-line dengan status default `draft`.
Akibat: `POST /[id]/post` menolak dengan pesan "Draft belum lengkap" yang menyesatkan, dan
`bulk-post` men-skip — tidak ada jalur posting lain, semua jurnal umum macet di draft.
**Fix:** guard menerima `is_multi_line`; bila true cukup `amount > 0` (keseimbangan lines sudah
divalidasi RPC `create/update_multi_line_transaction`). Kedua route posting men-select
`is_multi_line`. Regression test `tests/unit/isPostableDraft.test.ts`.

**(b) Posting draft ber-`sold_stock_ids` tidak mengonversi Persediaan→HPP.** `handleSaveDraft`
di Quick Entry sengaja tidak memanggil `onConvertStockToCOGS` (draft tak boleh menyentuh
ledger) tapi tetap menyimpan `meta.sold_stock_ids`; route posting hanya flip status. Akibat:
setelah draft diposting, penjualan tercatat EARN tapi persediaan tetap di neraca (aset
overstated, HPP understated) dan stok yang sama masih tampil "tersedia" di InventoryPicker.
**Fix:** `convertPendingSoldStock()` di `useTransactions` dijalankan sebelum status flip pada
single & bulk post — scope: hanya draft yang lolos precheck `isPostableDraft`, dan hanya stok
yang masih debit akun ASSET (idempoten terhadap jalur submit penuh). Konversi gagal = posting
batal. Lihat Section 4.3 & 13.0.

**(c) "Tandai Lunas" BookingModal memakai snapshot booking lama.** Tombol menampilkan total
dari nilai form yang sedang diedit, tapi `handleMarkPaid` mengirim prop `booking` lama —
`markBookingPaid` mencatat `total_amount` lama ke ledger dan edit user hilang diam-diam; varian
lain: booking berharga 0 diedit lalu ditandai lunas → insert transaksi amount 0 gagal di
constraint DB dengan error membingungkan. **Fix:** `handleMarkPaid` menyimpan form dulu via
`onUpdate(booking.id, buildBase())` (tipe prop dipertegas mengembalikan `Booking`) lalu
`markBookingPaid(saved)`; guard unit/tanggal/bentrok/total>0 ditambahkan. Lihat Section 27.5.

### Issue #28 — DB drift: `settle_transaction` crash `column a.is_trade_payable does not exist`

**Gejala:** Saat user mencatat pelunasan (full/partial) piutang/hutang — mis. partial payment piutang usaha Rp 300.000 — muncul error merah `column a.is_trade_payable does not exist`. Pelunasan ditolak total.

**Akar masalah:** Fungsi RPC `settle_transaction` yang **ter-deploy** di database Supabase (`AXION Accounting Engine`) ternyata **drift** — bukan versi yang ada di repo (migr 107), melainkan versi lama/eksperimental yang regress:

1. Mendeteksi receivable/payable lewat query ke `accounts` dengan kolom `a.is_trade_payable` — kolom ini **tidak pernah ada**. Nama kolom yang benar (migr 085) adalah `is_operating_payable`. Karena referensi kolom di-resolve saat plan, statement ini selalu gagal saat dieksekusi → setiap pelunasan crash.
2. Kehilangan blok otorisasi `user_business_roles` (cek role `business_manager`) — **regresi keamanan**.
3. Tidak menulis `meta.settlement_of_transaction_id` pada entri pelunasan (versi rusak insert tanpa meta passthrough) → trace soft-delete (migr 109) putus.
4. Kehilangan logika FX gain/loss (migr 079/107) & perhitungan outstanding net untuk multi-line (migr 100/107).

Pelunasan Rp 105.000 sebelumnya sukses karena saat itu versi yang benar masih terpasang; lalu versi rusak ini menimpanya (kemungkinan di-apply langsung ke DB tanpa ter-commit sebagai migrasi).

**Perbaikan (migr 110):** `CREATE OR REPLACE FUNCTION settle_transaction(...)` dengan body **identik migr 107** (sumber kebenaran di repo) — mengembalikan DB agar sinkron dengan kode. Hasil: crash hilang, auth-check & FX/multi-line outstanding pulih, meta settlement kembali ditulis. Murni replace fungsi, tanpa perubahan skema/kolom. Diverifikasi via `pg_get_functiondef`: tidak ada lagi `is_trade_payable`, `is_trade_receivable` & `user_business_roles` kembali ada.

**Pelajaran:** DB bisa drift dari repo bila fungsi di-apply manual via MCP tanpa file migrasi. Saat menyentuh RPC, verifikasi versi ter-deploy (`pg_get_functiondef`) cocok dengan migrasi terbaru di repo.

### Issue #27 — Batch fix audit menyeluruh 11 Juni 2026 (ACC-H1–H7 + ACC-M1/M11 + SEC)

**Sumber**: `docs/AUDIT_2026-06-11.md`. Tema utama: beberapa pola transaksi yang valid &
terdokumentasi membuat **Income Statement tidak tie-out dengan Neraca** tanpa memicu alarm
(Neraca tetap self-balancing). Semua fix di bawah dikerjakan 12 Juni 2026.

| ID Audit | Fix |
|----------|-----|
| ACC-H3 | Retur penjualan single double-entry (Dr Pendapatan / Cr Kas, kategori EARN) kini `totalEarn -= amount` (contra-revenue) di `calculateFinancialSummary` & `extractIncomeStatementLineItems`, bukan tertelan guard settlement |
| ACC-H4 | Reimbursement (Dr Kas / Cr Beban, kategori OPEX) kini mengurangi bucket beban (sesuai `resolveExpenseSection` akun yang dikredit), bukan menambah |
| ACC-M1 | Pelunasan beban/pajak akrual manual (Dr LIABILITY / Cr Kas, kategori OPEX/TAX) di-skip dari IS — beban sudah diakui saat akrual; restitusi pajak (Cr EXPENSE, kategori TAX) jadi contra |
| ACC-H5 | `groupTransactionsByMonth` case EARN kini pakai guard credit-REVENUE yang sama dengan summary — pelunasan piutang tidak lagi double-count revenue di chart/sparkline/proyeksi skenario |
| ACC-H6 | Baris bunga FIN multi-line di chart bulanan kini else-branch (hanya `interest`), tidak lagi additive ke opex/var/tax → netProfit bulanan tidak mengurangkan bunga 2× |
| ACC-M11 | Split COGS/OPEX bulanan multi-line pakai `resolveExpenseSection()` (hormati override `income_statement_section`) |
| ACC-H7 | Konvensi bulan depresiasi disamakan: akumulasi (Neraca) kini `getMonthsElapsed + 1` (bulan akuisisi = bulan 1, full-month), identik dengan beban periode (IS) — lihat Section 16.3 |
| ACC-H1 | Sisi payable dapat perlakuan #26: helper baru `getPayableLineAmount`/`getPayableOutstandingAmount` (net credit baris LIABILITY, support `remaining_amount`); dipakai AP aging & `buildPayableSettlementPrefill` — lihat Section 22.2 |
| ACC-H2 | `getReceivableAccountId`/`getSettlementCategory` kini filter `isAnyReceivableAccount`, bukan "baris debit ASSET pertama" — penjualan campuran (Dr Bank + Dr Piutang) tidak lagi membuat jurnal pelunasan Dr Bank / Cr Bank |
| SEC-H1/L1/L2 | Migr 102: `create/update_multi_line_transaction` kembali ke `SECURITY INVOKER` + `SET search_path = public` (regresi migr 098); helper RLS `get_my_business_ids`/`is_business_manager` di-pin search_path; write policy `financial_summary_cache` kini manager-only (`is_business_manager`) — investor tidak bisa poison cache (cache write client bersifat fire-and-forget jadi UI investor aman) |
| SEC-M1 | `/api/sync/push` kini menegakkan period-lock (`closed_until_date`) di jalur created/updated/deleted + whitelist field via `createTransactionSchema`/`updateTransactionSchema` (hindari mass-assignment) |
| SEC-M2 | Allowlist skema URL link omni-channel (http/https/tel/mailto) di Zod kedua route link + scheme-guard render `safeLinkUrl()` (`src/lib/utils/urlSafety.ts`) di `OmnichannelLinks`/`OmnichannelLinkCards` — netralkan stored XSS `javascript:`/`data:` di halaman publik `/[slug]` |

Temuan audit yang **masih OPEN** (Medium/Low) per 12 Agt 2026: ACC-M2, M5–M8, M10,
M13, M14, ACC-L2–L7, SEC-L3–L8 — lihat `docs/AUDIT_2026-06-11.md` untuk status terkini.
(ACC-M3, M9, M12, L1 selesai di Issue #28; ACC-M4 di Issue #29.)

### Issue #29 — Siklus hidup jejak pelunasan: restore & cabang partial (12 Agustus 2026)

**Sumber**: `docs/AUDIT_2026-06-11.md` ACC-M4. Temuan aslinya — soft-delete pelunasan
meninggalkan tagihan asal "lunas selamanya" — **sudah diperbaiki 22 Juni 2026** lewat
migrasi 108 & 109 (commit `76329ad`); dokumen audit saja yang belum diupdate. Yang ditutup
sekarang adalah dua celah tersisa di area yang sama.

**(a) `restore_transaction` tidak punya pasangan (migrasi 129).** Migrasi 108/109 membuat
penghapusan mencabut jejak pelunasan, tapi pemulihan tidak memasangnya kembali. Alur yang
terpapar bukan alur langka: tombol **"Urungkan"** di toast setelah hapus
(`src/lib/transactionToast.tsx` → `useTransactions.ts:427`) dan restore massal
(`useTransactions.ts:616`). Akibatnya entri pelunasan hidup lagi di buku besar — Dr Bank /
Cr Piutang tetap menggerakkan Neraca & Arus Kas — sementara tagihan asal tetap tampil
**belum lunas**, masih muncul di AR/AP aging, dan **masih bisa dilunasi sekali lagi**
sehingga piutang ter-kredit dua kali dan saldonya jadi negatif.

Perbaikan: `restore_transaction` menerapkan ulang efek pelunasan — hitung sisa tagihan,
lalu tandai full (`settled_by_transaction_id` + `remaining_amount = 0`) bila nominal yang
dipulihkan menutup seluruh sisa, atau partial (`partial_settlements` + sisa baru) bila
tidak. Aturan sisa tagihan diekstrak ke helper `calc_settlement_outstanding()`.

> ⚠️ `settle_transaction` (migr 110) masih memakai salinan in-line dari aturan sisa tagihan
> yang sama dan sengaja tidak disentuh — fungsi itu ~340 baris dan migrasi 110 lahir justru
> karena drift saat menulis ulangnya. **Kalau aturan sisa tagihan berubah, ubah keduanya.**

**(b) Cabang partial di migrasi 108 crash (migrasi 130).** Ditemukan saat menguji (a).
Filter array memakai `jsonb_array_elements` (tanpa `_text`), sehingga elemen masih JSONB dan
`val::text` membawa tanda kutip — cast ke UUID meledak dengan
`22P02: invalid input syntax for type uuid: ""5e52b973-...""`. Klausa `WHERE` di bawahnya
sudah memakai `_text` yang benar, jadi barisnya terpilih lalu ekspresi `SET`-nya gagal:
RPC melempar exception dan **seluruh penghapusan dibatalkan**. Efek nyata bagi user —
entri pelunasan sebagian **tidak bisa dihapus sama sekali** (HTTP 500), bukan sekadar meta
yang tidak ter-update. Saat diperbaiki ada 8 tagihan dengan 14 cicilan hidup yang terkena.
Cabang full settlement tidak menyentuh array, itu sebabnya bug ini lolos: jalur yang paling
sering dipakai justru yang sehat.

**Verifikasi**: uji round-trip di DB (delete → restore) untuk full & partial settlement,
dijalankan dalam blok yang di-rollback otomatis. Kedua skenario kembali persis ke meta
semula — full: `{settled_by_transaction_id, remaining_amount: 0}`; partial 300rb dari 1jt:
`{partial_settlements: [id], remaining_amount: 700000}`.

### Issue #28 — Batch Medium/Low #1 audit 11 Juni (12 Agustus 2026)

**Sumber**: `docs/AUDIT_2026-06-11.md`. Tema: angka yang saling bertentangan antar halaman
padahal berasal dari ledger yang sama.

| ID Audit | Fix |
|----------|-----|
| ACC-M3 | Jurnal penutup (`meta.entry_type.id === 'closing_entry'`) sebelumnya hanya difilter di `calculateBalanceSheet`, sehingga closing entry historis **tetap masuk Income Statement** dan mengurangkan seluruh pendapatan & beban periode dua kali. Filter dipusatkan ke helper `isClosingEntry()` yang kini juga dipakai `calculateFinancialSummary`, `extractIncomeStatementLineItems`, dan `groupTransactionsByMonth` — jadi IS, drill-down/export, dan chart bulanan konsisten dengan Neraca |
| ACC-M9 | `useDashboard` memanggil `calculateBalanceSheet(transactions, capital)` tanpa `accounts`/`reportDate`, sehingga blok depresiasi (`calculations.ts:1499`) dilewati dan aset tetap + ekuitas di dashboard **overstated** dibanding `/balance-sheet` yang mengirim keduanya. Kini `accounts` (sudah tersedia di hook untuk KPI P&L) + `new Date()` diteruskan. `accounts.length` ditambahkan ke dep effect write-through cache: accounts di-fetch di query terpisah dan bisa tiba setelah transaksi, tanpa itu cache membekukan neraca pra-depresiasi yang lalu di-hydrate di kunjungan berikutnya |
| ACC-M12 | Total CAPEX di card Manage Business menghitung **setiap** debit ASSET non-kas sebagai belanja modal — persediaan & piutang ikut terjaring. Bug-nya ada di RPC `get_capex_by_business` (migr 077), bukan lagi di `calculateTotalCapex` yang per Agt 2026 sudah nol pemanggil (fungsi itu dihapus). Migrasi 128 menambah pengecualian yang meniru `isInventoryAccount()` & `isAnyReceivableAccount()` agar server dan browser mengklasifikasi sama. Dampak nyata: Kopi Nusantara 618,8jt → 135jt (47 trx restock), Ventures 432,1jt → 0 (407jt persediaan + 25jt piutang/talangan) |
| ACC-L1 | `groupTransactionsByMonth` mengurutkan hasil dengan `month.localeCompare()` padahal `month` berisi nama bulan terlokalisasi ("Agu 2026") → urutan alfabetis, deret waktu kacau begitu melewati batas tahun. Kini sortir pakai key `YYYY-MM`. Catatan: dampaknya laten — satu-satunya konsumen (`useScenarioModeling`) hanya memakai hasilnya untuk rata-rata yang order-independent dan tidak me-render `monthlyData` |

### Issue #26 — Outstanding piutang multi-line salah ambil gross (header amount), bukan net (baris piutang)

**Gejala**: Pada penjualan via OTA (Booking.com) yang dicatat multi-line — Dr Piutang (net diterima)
+ Dr beban komisi/biaya/pajak / Cr Pendapatan (gross) — tombol pelunasan **mem-prefill amount =
gross** (mis. 1.200.000) padahal piutang riil & kas yang akan masuk hanya **net** (mis. 969.563).
Akibatnya settlement meng-overstate kas masuk di Bank dan meng-overclear Piutang Usaha (saldo
piutang bisa jadi negatif/understated). Income statement tidak terpengaruh (revenue & beban sudah
diakui penuh di transaksi asli; settlement hanya Dr Bank / Cr Piutang), tapi **Neraca & Cash Flow**
salah.

**Akar masalah**: `getOutstandingAmount()` me-return `transaction.amount`. Untuk transaksi
multi-line, `amount` = total debit header (= gross revenue), **bukan** nilai baris akun piutang.

**Fix**: Tambah `getReceivableLineAmount(transaction)` yang, untuk multi-line, menjumlahkan net
`debit_amount - credit_amount` pada baris-baris akun receivable saja (fallback ke header amount bila
tak ada baris receivable terdeteksi). `getOutstandingAmount()` memakai helper ini. Single double-entry
tidak berubah (baris piutang = seluruh amount). Semua konsumen (settlement prefill, AR aging, invoice
picker, detail modal) ikut benar karena lewat `getOutstandingAmount()`. File:
`src/lib/accounting/guidance/receivableSettlement.ts`. Test: `tests/unit/settlementDetection.test.ts`.

> **Koreksi data historis (Hillside Studio)**: 4 settlement OTA yang sudah terlanjur tercatat gross
> dikoreksi ke net (Salsa/Lina 443.000→366.361, Nicholas 520.000→430.040, Marsha 1.200.000→969.563).
> Transaksi pajak gabungan 3 order April (26.758) yang sebelumnya salah Cr ke Piutang Usaha diperbaiki
> menjadi Cr Bank (pajak dipotong di muka oleh Booking dari transfer). Hasil rekonsiliasi: saldo
> Piutang Usaha = 732.722 (sisa 1 order belum lunas), net Bank April = 1.136.004 ≈ mutasi bank riil
> 1.136.005 (selisih Rp1 pembulatan).

**Lanjutan — fix sisi server (migr 100, 11 Juni 2026)**: Fix di atas hanya menyentuh **client**.
RPC server `settle_transaction` (migr 079) masih menghitung `v_outstanding` dari
`COALESCE(meta->>'remaining_amount', v_original.amount)` — untuk multi-line, `v_original.amount` =
header (gross). Karena client mengirim outstanding **net** sebagai `p_outstanding_amount`, sync-check
`ABS(p_outstanding_amount - v_outstanding) > 0.01` **raise exception** → pelunasan piutang multi-line
(net≠gross) **mustahil** lewat tombol; bila `p_outstanding_amount` dikirim NULL, server melunasi di
**gross** (regresi ke bug #26 asli). Ditemukan saat audit menyeluruh 11 Juni 2026 (temuan ACC-C1).

**Fix**: Migration 100 (`100_fix_settle_transaction_multiline_net_outstanding.sql`) me-`CREATE OR
REPLACE` `settle_transaction` — body identik dengan migr 079 kecuali blok `v_outstanding`:
1. `meta.remaining_amount` ada → pakai itu (partial settlement, sama seperti client).
2. `is_multi_line` → `SUM(debit_amount - credit_amount)` baris akun PIUTANG dari `journal_lines`
   (kondisi "any receivable account" = replika `isAnyReceivableAccount()` di
   `src/lib/accounting/classification.ts`: `is_trade_receivable` OR `default_category ∈ {FIN,EARN}` OR
   nama match), fallback ke header amount bila tak ada baris piutang. **Kedua sumber kebenaran ini
   (SQL ↔ TS) wajib dijaga sinkron** — drift = sync-check menolak settlement valid lagi.
3. single double-entry → header amount (tak berubah).
Tetap `SECURITY INVOKER` + `SET search_path = public`. Catatan: sisi hutang (payable) belum dapat
perlakuan serupa (lihat temuan ACC-H1) dan FX gain/loss multi-line tetap di luar lingkup fix ini.

### Issue #25 — Tombol pelunasan hilang setelah edit transaksi multi-line

**Gejala**: Transaksi piutang usaha multi-line (mis. penjualan via OTA: Dr Piutang + beberapa
baris beban / Cr Pendapatan) menampilkan tombol **Pelunasan** saat baru dibuat, tetapi tombol
tersebut **hilang setelah transaksi diedit**.

**Akar masalah**: Inkonsistensi flag antar RPC pada `is_double_entry`:
- `create_multi_line_transaction` (migr 082) menyimpan multi-line dengan `is_double_entry = FALSE`.
- `update_multi_line_transaction` (migr 095) mem-promote/menulis ulang dengan `is_double_entry = TRUE`
  (dan `debit_account_id`/`credit_account_id` = NULL, karena akun ada di `journal_lines`).

Detector `isReceivableTransaction` / `isTradeReceivableTransaction` / `isPayableTransaction`
mengecek cabang `if (is_double_entry)` **lebih dulu**. Untuk multi-line pasca-edit, cabang ini
menang dan membaca `debit_account`/`credit_account` yang NULL → return `false` → bagian settlement
di `TransactionDetailModal` tidak dirender (`isReceivableTransaction(transaction) && onSettleReceivable`).

**Fix**: Balik urutan cabang di ketiga detector — cek `is_multi_line && journal_lines` **lebih dulu**,
baru fallback ke `is_double_entry` single-line. `is_multi_line` adalah diskriminator struktural yang
benar (selalu TRUE untuk jurnal multi-baris, terlepas dari nilai `is_double_entry`). Tidak ada
perubahan RPC/DB sehingga blast radius minimal. File:
`src/lib/accounting/guidance/receivableSettlement.ts`, `payableSettlement.ts`.
Regression test: `tests/unit/settlementDetection.test.ts`.

> **Catatan**: `isDividendDeclaration` (dividendSettlement.ts) hanya punya cabang single-line dan
> dividend declaration tidak dibuat sebagai multi-line, jadi tidak terdampak. Inkonsistensi flag
> `is_double_entry` antara create/update RPC dibiarkan apa adanya karena seluruh konsumen lain
> sudah memakai guard `&& !is_multi_line` (lihat `calculations.ts`, `useArApAging.ts`).

### Issue #24 — Capital double-count (legacy branch + auto "Modal Investasi Awal")

**Gejala**: Bisnis yang dibuat dengan `capital_investment > 0` otomatis dibuatkan transaksi
double-entry "Modal Investasi Awal" (Dr Kas / Cr Ekuitas) di `POST /api/businesses`. Jika
bisnis tersebut **juga** punya transaksi legacy (`is_double_entry=false AND is_multi_line=false`),
maka legacy branch di `calculateBalanceSheet` ikut menyuntik `capital` (dari `capital_investment`)
ke kas & ekuitas — padahal modal yang sama sudah dihitung di jalur double-entry. Akibatnya
**aset dan ekuitas overstated sebesar modal awal**. Karena double-count simetris di kedua sisi,
neraca tetap _balance_ (`|aset − (liab+ekuitas)| < 0.01`) sehingga tidak tertangkap balance check.

**Tingkat keparahan aktual**: latent. DB saat ini zero-legacy (semua transaksi double-entry /
multi-line), jadi legacy branch adalah dead code dari sisi data dan **tidak ada bisnis yang
terdampak**. Namun jalur tetap bisa terpicu di masa depan karena form `mode='full'` masih dapat
membuat transaksi legacy (tanpa pilih akun) dan `createTransactionSchema` masih `is_double_entry.default(false)`.

**Fix**: Legacy branch menghitung `capitalAlreadyBooked = totalEquityCredit > 0 || totalEquityDebit > 0`
(dievaluasi **setelah** loop double-entry + multi-line), lalu hanya menyuntik
`legacyCapital = capitalAlreadyBooked ? 0 : capital`. Ini menghilangkan double-count (Scenario:
ada auto-transaksi modal) **tanpa** menimbulkan under-count (Scenario: ada legacy txn tapi modal
belum pernah dibukukan sebagai jurnal). Aturan ini konsisten dengan fallback Section 6.3.

### Issue #23 — Closing entry manual merusak Balance Sheet (jurnal penutup dihapus)

**Gejala**: Sebelum klik "Tutup Buku", neraca menampilkan Laba Ditahan (mis. Rp20jt
hasil revenue − expense) dengan benar. Setelah menjalankan jurnal penutup di halaman
`/closing-entry`, baris Laba Ditahan jadi **0**, dan laba Rp20jt-nya nyasar: Modal
disetor membengkak sebesar pendapatan bruto dan muncul "Dividen" palsu sebesar total
beban. Total ekuitas tetap balance, tapi breakdown-nya ngaco secara akuntansi.

**Root cause**: ada **dua mekanisme retained earnings yang bertabrakan**:
- *Implisit/auto-calculate* — `calculateBalanceSheet` menurunkan RE dari `revenue −
  expense` dan TIDAK pernah membaca saldo akun Laba Ditahan.
- *Eksplisit/ledger* — jurnal penutup (`closingEntry.ts`) memindahkan saldo
  Revenue/Expense ke akun EQUITY ber-flag `is_retained_earnings`.

`calculateBalanceSheet` mengklasifikasi murni by `account_type`: credit EQUITY →
Modal, debit EQUITY → Prive. Jurnal penutup (Dr Revenue/Cr RE dan Dr RE/Cr Expense)
karena itu men-nol-kan revenue/expense (RE implisit → 0) sekaligus menumpuk laba ke
pos Modal & Prive. Income Statement (digerakkan `category`, closing entry ber-kategori
FIN) tidak ikut ter-nol → IS dan Neraca jadi tidak konsisten.

**Resolusi** (31 Mei 2026): pilih **satu** model = auto-calculate (pola
QuickBooks/Xero/Wave), pensiunkan jurnal penutup manual.
- Hapus halaman `/closing-entry` + link nav + `src/lib/accounting/closingEntry.ts`.
- `calculateBalanceSheet` mem-filter transaksi `meta.entry_type.id === 'closing_entry'`
  di awal fungsi → data closing entry historis menjadi harmless, neraca kembali benar.
- Period Lock (`closed_until_date`) tetap dipertahankan sebagai "soft close" yang valid.
- Akun Laba Ditahan di CoA + flag `is_retained_earnings` kini vestigial (lihat Section 6.4).

### Issue #20 — VAR-Inventory double-count: dashboard-wide

**Gejala**: Pada bisnis dengan inventory flow (F&B, retail), beberapa visualisasi dashboard menampilkan angka expense yang **inflated** karena pembelian inventory dihitung sebagai expense bersama dengan HPP recognition (double-count). Akibatnya:
- **MonitoringChart**: garis Expenses selalu di atas garis Revenue, terlihat seakan bisnis selalu rugi.
- **ExpenseBreakdownChart**: akun ASSET seperti "Persediaan Bahan Baku" muncul sebagai expense terbesar (padahal bukan expense, itu aset di balance sheet).
- **Sparkline KPI di dashboard**: tren bulanan expense membesar palsu.
- **avgMonthlyExpense**: jumlah bulan yang dihitung pembagi rata-rata jadi ikut salah (count bulan termasuk bulan yang cuma ada pembelian stok).

**Root cause**: VAR punya dua sub-tipe yang berbeda secara akuntansi (lihat [Section 18.2 — VAR Split](#var-split--inventory-vs-cogs)):
- **VAR + Debit ASSET** (kode 1310 Persediaan Bahan Baku) = pembelian persediaan → transfer kas ke aset, **bukan** expense.
- **VAR + Debit EXPENSE** (kode 52xx HPP) = pengakuan HPP saat barang terjual → expense riil di Income Statement.

`calculateFinancialSummary()` ([calculations.ts:216-219](../src/lib/calculations.ts#L216-L219)) dan `calculateMonthlyData()` ([calculations.ts:673-680](../src/lib/calculations.ts#L673-L680)) **sudah benar** (skip VAR + debit ASSET), tetapi banyak chart/aggregator di komponen UI ditulis ulang dengan pola `category === 'VAR'` tanpa memeriksa debit account type — terjadi drift kecil-kecil yang akumulasinya merusak banyak dashboard.

**Files yang diperbaiki** (semua menambahkan guard yang sama):
- [src/components/charts/MonitoringChart.tsx:114, 138-140](../src/components/charts/MonitoringChart.tsx#L114) — line chart Revenue vs Expenses
- [src/components/charts/ExpenseBreakdownChart.tsx:50](../src/components/charts/ExpenseBreakdownChart.tsx#L50) — donut chart Expense Breakdown
- [app/(dashboard)/dashboard/page.tsx:132](../app/\(dashboard\)/dashboard/page.tsx#L132) — sparkline KPI `monthlySeries`
- [app/(dashboard)/dashboard/page.tsx:290](../app/\(dashboard\)/dashboard/page.tsx#L290) — counter `expenseMonths` untuk `avgMonthlyExpense`

**Pattern fix** (konsisten di semua tempat):

```ts
// Skip pembelian inventory (VAR + debit ASSET) — bukan expense, masuk balance sheet
if (
  t.category === 'VAR' &&
  t.is_double_entry &&
  t.debit_account?.account_type === 'ASSET'
) return; // atau: continue / else-if-skip, tergantung struktur loop
```

**Verifikasi** (data Kopi Nusantara, Mei 2026):
- Expense breakdown sebelum: Rp 1.354jt (mengandung Rp 479jt pembelian inventory yang seharusnya tidak ada)
- Expense breakdown setelah: Rp 879jt = COGS Rp 419jt + OPEX Rp 455jt + TAX Rp 5jt → match dengan Income Statement.
- Margin ROI 79% (sebelumnya tampak "loss" di chart, padahal P&L sehat).

**Lesson**: Setiap kali ada chart/aggregator baru yang merangkum kategori VAR, **harus konsisten dengan `calculateFinancialSummary()`** — jangan ulangi pattern "sum semua VAR" tanpa membedakan debit account type. Audit periodik: `grep -rn "category === 'VAR'"` untuk menemukan drift baru.

### Issue #21 — Label UI `is_stock` ambigu + tidak ada proteksi flag salah lokasi

**Gejala**: Akun ASSET seperti "Persediaan Bahan Baku" bisa salah di-flag `is_stock=true` (lewat seed/SQL langsung). Akibatnya `calculateInvestedCapital()` menghitung pembelian persediaan sebagai *capital injection* atau *owner withdrawal*, sehingga ROI dan invested capital melenceng jauh.

Selain itu, label UI badge `"Stock"` di Chart of Accounts ambigu — "stock" di bahasa Inggris bermakna ganda: (a) saham/equity, (b) persediaan/inventory. Hal ini membingungkan pengguna karena akun Persediaan Bahan Baku (inventory) bisa terlihat seakan ditandai sebagai modal saham.

**Root cause**:
1. Kolom DB `accounts.is_stock` (Migration 074) **semantiknya adalah "share capital"** (modal disetor pemilik/investor), tetapi tidak ada CHECK constraint yang membatasi flag ini hanya untuk `account_type='EQUITY'`. Validasi hanya ada di UI (`app/(dashboard)/accounts/page.tsx`).
2. Label UI menggunakan kata `"Stock"` yang ambigu dengan istilah inventory di transaksi VAR.

**Fix**:

1. **Migration 075**: Tambahkan DB CHECK constraint
   ```sql
   ALTER TABLE accounts
     ADD CONSTRAINT is_stock_only_for_equity
     CHECK (is_stock = false OR account_type = 'EQUITY');
   ```
   Sebelumnya reset semua row yang salah (UPDATE `is_stock = false` untuk non-EQUITY).

2. **Rename label UI**:
   - Badge Chart of Accounts: `"Stock"` → `"Share"` ([app/(dashboard)/accounts/page.tsx:576](../app/\(dashboard\)/accounts/page.tsx#L576))
   - Toggle AccountForm: `"Akun Stock / Modal Pemilik"` → `"Akun Saham / Modal Pemilik"` ([src/components/accounts/AccountForm.tsx:545](../src/components/accounts/AccountForm.tsx#L545))
   - i18n key `stock` (yang dipakai TransactionDetailModal untuk badge inventory): `'Stock'` → `'Inventory'` (EN) / `'Persediaan'` (ID)

**Lesson**: Untuk semantik double-meaning seperti "stock", **lebih baik label UI tegas (share vs inventory)** dan **kolom DB diberi CHECK constraint** untuk mencegah data masuk ke kategori yang salah. Validasi di layer UI saja rentan di-bypass via SQL langsung, import, atau migrasi seed.

---

## 20. Data Flow Diagrams

### 20.1 Transaction Input to Financial Reports

```
┌────────────────┐     ┌──────────────────┐     ┌───────────────────┐
│ Quick Form     │────→│ resolveQuick     │────→│                   │
│ (1 account)    │     │ Transaction()    │     │                   │
└────────────────┘     └──────────────────┘     │  createTransaction│
                                                 │  (src/lib/api/)  │
┌────────────────┐                               │                   │
│ Full Form      │──────────────────────────────→│  • Validate       │
│ (2 accounts)   │                               │  • Role check     │
└────────────────┘                               │  • Account verify │
                                                 └────────┬──────────┘
                                                          │
                                                 ┌────────▼──────────┐
                                                 │  Database         │
                                                 │  (transactions +  │
                                                 │   accounts join)  │
                                                 └────────┬──────────┘
                                                          │
                              ┌────────────┬──────────────┼───────────────┬────────────┐
                              │            │              │               │            │
                     ┌────────▼──────┐ ┌───▼───────┐ ┌───▼────────┐ ┌───▼──────┐ ┌───▼────────┐
                     │ Balance Sheet │ │ Income    │ │ Cash Flow  │ │ General  │ │ Trial      │
                     │              │ │ Statement │ │            │ │ Ledger   │ │ Balance    │
                     │ cumulative   │ │ period-   │ │ cash-      │ │ per-acct │ │ all-accts  │
                     │ up to date   │ │ filtered  │ │ based      │ │ filtered │ │ debit/cred │
                     └──────────────┘ └───────────┘ └────────────┘ └──────────┘ └────────────┘
                                                                                      │
                                                                              ┌───────▼────────┐
                                                                              │ Scenario       │
                                                                              │ Modeling       │
                                                                              │ (what-if)      │
                                                                              └────────────────┘
```

### 20.2 Balance Sheet Calculation Flow

```
All Transactions (posted, tanpa closing entry)
      │
      ├──── hasJournal? ─────────┐
      │  YES (multi-line /       │ NO (draft tanpa akun)
      │       double-entry)      │
      ▼                          ▼
getPostings(t) → {account,     diabaikan (Issue #46)
  debit, credit} per akun
      │
      │  net = debit − credit
      │   ASSET     classifyAsset(net) → cash/inventory/receivable/fixed/other
      │   LIABILITY totalLiabilities −= net
      │   EQUITY    equityCredit += credit; debit → stock / non-stock bucket
      │   REVENUE   revenue −= net
      │   EXPENSE   expenses += net
      │
      ▼
      fallback capital_investment hanya bila belum ada pergerakan ekuitas (§6.3)
      retainedEarnings = revenue - expenses - accumulatedDepreciation
      totalEquity = (equityCredit - equityDebit) + retainedEarnings

      CHECK: |assets - (liabilities + equity)| < 0.01
```

### 20.3 General Ledger & Trial Balance Flow

```
All Accounts (sub-accounts only)
      │
      ├── For each account ──────────────────────────────────┐
      │                                                       │
      ▼                                                       ▼
calculateAccountLedger()                              Trial Balance
      │                                                       │
      │  Filter: txns where                                   │  For each account:
      │    debit_account_id = this                            │    ledger = calculateAccountLedger()
      │    OR credit_account_id = this                        │    closingBalance → debit/credit column
      │                                                       │    (based on normal_balance)
      │  Running balance:                                     │
      │    DEBIT-normal: bal += debit - credit                │  totalDebits = sum(all debit columns)
      │    CREDIT-normal: bal += credit - debit               │  totalCredits = sum(all credit columns)
      │                                                       │  isBalanced = |diff| < 0.01
      ▼                                                       ▼
General Ledger UI                                    Trial Balance UI
(per-account view)                                  (all-accounts table)
```

### 20.4 Quick Transaction Resolution

```
Selected Account Type?
       │
       ├── REVENUE ─────────→ Debit: Cash,  Credit: Selected  (IN)
       ├── LIABILITY ────────→ Debit: Cash,  Credit: Selected  (IN)
       ├── EQUITY (capital) ─→ Debit: Cash,  Credit: Selected  (IN)
       ├── EQUITY (prive) ──→ Debit: Selected, Credit: Cash   (OUT)
       ├── EXPENSE ─────────→ Debit: Selected, Credit: Cash   (OUT)
       └── ASSET (non-cash) → Debit: Selected, Credit: Cash   (OUT)
```

---

## 21. Business Members & Access Control

### 21.1 Tabel & Relasi

```
businesses          user_business_roles       profiles
─────────────       ───────────────────       ────────
id                  id                        id (= auth.users.id)
created_by ──┐      user_id ──────────────→  full_name
             │      business_id              avatar_url
             │      role: business_manager
             │             investor
             │             superadmin
             │      joined_at
             └────→ (creator mungkin tidak ada di sini)
```

### 21.2 Member Visibility Rules

`getBusinessMembers(businessId)` di `src/lib/api/members.ts`:

```
1. Fetch semua rows dari user_business_roles WHERE business_id = X
2. Fetch created_by dari businesses WHERE id = X
3. Jika created_by TIDAK ada di user_business_roles:
   → Inject sebagai member virtual dengan role: business_manager + is_creator: true
4. Fetch profiles untuk semua user_ids
5. Return merged list
```

### 21.3 UX Flow

| Aksi | Behaviour |
|------|-----------|
| Single click BusinessCard | Set bisnis sebagai active |
| Double click BusinessCard | Navigate ke `/businesses/{id}/members` |
| Tombol Edit/Archive/Restore | Hanya tampil jika `created_by === user.id` |
| Tombol Undang Anggota | Hanya tampil untuk non-investor |

### 21.4 RLS Policy (Migration 011)

Menggunakan `SECURITY DEFINER` functions untuk menghindari infinite recursion:

```sql
-- Returns semua business_ids yang dimiliki current user
get_my_business_ids() → SETOF UUID

-- Returns true jika current user adalah manager/creator dari bisnis
is_business_manager(bid UUID) → BOOLEAN
```

Policy `user_business_roles FOR SELECT`:
```sql
USING (business_id IN (SELECT get_my_business_ids()))
```
→ Semua member dalam bisnis yang sama dapat saling melihat.

### 21.5 Matriks RLS setelah pengerasan migr 146–149 (17 Sep 2026)

Peran yang mungkin ada hanya tiga. `'both'` **tidak bisa** tersimpan — CHECK
constraint `user_business_roles.role` membatasi ke
`business_manager | investor | superadmin`, dan `normalizeRole()` di
`src/lib/roles.ts` memetakan nilai legacy `'both'` → `'superadmin'`. Policy yang
masih menyebut `'both'` di tabel lain adalah sisa warisan, bukan jalur aktif.

| Tabel | Investor | Business manager / superadmin |
|---|---|---|
| `transactions` | SELECT saja (`deleted_at IS NULL`) | penuh, kecuali **hapus** hanya pembuat bisnis / superadmin (§21.6) |
| `businesses` | hanya bisnis tempat ia anggota atau pembuat | sama |
| `user_business_roles` | lihat peran di bisnisnya | + INSERT (mengundang) |
| `accounts` | SELECT | penuh |

Tiga hal yang berubah dan mudah terlupa:

1. **Tidak ada lagi policy tangkap-semua di `transactions`.** Sebelumnya
   `Users can manage transactions` (FOR ALL, tanpa filter role) membatalkan RBAC
   di atas. Kalau suatu saat investor perlu menulis sesuatu, tambahkan policy
   sempit untuk kolom/aksi itu — **jangan** kembalikan policy berbasis keanggotaan.
2. **Self-insert peran hanya untuk bisnis sendiri.** `Creator can claim own business`
   mensyaratkan `businesses.created_by = auth.uid()`. Gabung lewat undangan berjalan
   di `use_invite_code()` (SECURITY DEFINER, menembus RLS, role diambil dari kode
   undangan). Kode baru yang perlu menyisipkan peran untuk **orang lain** harus lewat
   admin client atau policy manager, bukan menambah policy self-insert.
3. **`businesses` bukan sumber daftar publik.** Barisnya memuat `ical_feed_token`
   dan `qris_image_url`. Daftar untuk `/join-business` mengalir lewat
   `GET /api/businesses/discoverable` (admin client, 4 kolom). Jangan query tabel
   `businesses` langsung dari browser untuk kebutuhan lintas-tenant — RLS tidak bisa
   membatasi kolom, jadi penyaringan harus di server.

Detail temuan dan buktinya ada di Section 19, Issue #39.

### 21.6 Pemilik vs anggota berakses penuh (migr 159–161, 22 Des 2026)

Nilai role di DB tidak berubah; yang berubah label dan satu hak.

| Siapa | Role di DB | Tampil sebagai | Catat/ubah transaksi | Hapus transaksi | Kelola anggota & kode undangan |
|---|---|---|---|---|---|
| Pembuat bisnis (`businesses.created_by`) | `business_manager` / virtual | **Pemilik / Owner** | ya | **ya** | **ya** |
| Superadmin bisnis itu | `superadmin` | Super Admin | ya | **ya** | **ya** |
| Anggota bergabung, akses penuh | `business_manager` | `member_title` (Staff/Admin/Akuntan…), kosong = Pemilik | ya | **tidak** — lewat pemilik | **tidak** |
| Investor | `investor` | Investor | tidak | tidak | tidak |

**Label jabatan (`user_business_roles.member_title`, migr 159)** — teks bebas
≤ 40 karakter, murni tampilan. Diisi pemilik saat menyetujui permintaan bergabung
(`ApproveJoinRequestModal`: pilih akses Investor / Akses penuh, lalu label) atau
belakangan dari menu anggota (`PATCH /api/businesses/[id]/members/[memberId]`).
Tidak ada cek izin yang membaca kolom ini. Sebelum modal ini, approve tanpa body
selalu menghasilkan `investor`.

**Hapus khusus pemilik (migr 160)** — `can_delete_business_transactions(bid)` =
pembuat bisnis ATAU `role = 'superadmin'` di bisnis itu (sama dengan aturan
superadmin di migr 153). Penegaknya trigger `trg_guard_transaction_delete`
(`BEFORE UPDATE OF deleted_at OR DELETE` pada `transactions`), sehingga ketiga
jalur tertutup sekaligus: RPC `soft_delete_transaction`, `UPDATE deleted_at`
langsung, dan `DELETE` permanen (policy RLS `Managers can manage transactions`
FOR ALL masih mengizinkannya secara RLS). Koneksi tanpa `auth.uid()` (service
role) lolos. `restore_transaction` sengaja tidak dibatasi.

Lapisan aplikasi hanya merapikan pesan: `canDeleteBusinessTransactions()` di
`DELETE /api/transactions/[id]`, `POST /api/transactions/bulk-delete`, dan
`POST /api/sync/push` (conflict per item); di UI, `canDeleteTransactions` dari
`BusinessContext` (per bisnis aktif, bukan `userRole` global) menyembunyikan
tombol hapus tunggal & massal.

Konsekuensi yang diketahui: rollback otomatis di `src/lib/api/bookings.ts`
(hapus transaksi yang baru dibuat bila booking gagal) ikut ditolak untuk staff,
dan menyetel `capital_investment` ke 0 oleh staff tidak menghapus transaksi
"Modal Investasi Awal".

**Alur onboarding (migr 161)** — langkah pertama (`/signup` & `/select-role`)
bukan lagi memilih role, tapi jalur: **Buat bisnis baru** (→ `/setup-business`,
pembuatnya otomatis Pemilik) atau **Gabung ke bisnis yang ada**
(→ `/join-business`). `default_role` di metadata hanya penanda tujuan onboarding
untuk `BusinessContext` (buat → `business_manager`, gabung → `investor`); role
per bisnis tetap dari `user_business_roles`.

Di `/join-business`, jalur **Pilih dari Daftar** meminta akses: Investor atau
Anggota tim → disimpan di `business_join_requests.requested_role`. Nilai ini
hanya usulan: modal approve memakainya sebagai pilihan awal, role final tetap
yang dipilih pemilik (CRIT-02). Jalur **Kode undangan** tidak meminta akses,
karena pemilik sudah memilihnya saat membuat kode.

**Kelola anggota khusus pemilik (migr 161)** — `is_business_owner(bid)` (cakupan
sama dengan `can_delete_business_transactions`). Dipakai di RLS: UPDATE
`business_join_requests`, SELECT/INSERT/UPDATE/DELETE `invite_codes`, INSERT
`user_business_roles`; dan di route lewat `isBusinessOwner()`: approve/tolak
request, PATCH/DELETE anggota, kode undangan. Tanpa ini staff bisa memasukkan
orang berakses penuh tanpa persetujuan pemilik (approve sendiri atau membuat
kode undangan `business_manager`). Sebelum migr 161 `invite_codes` tidak punya
policy UPDATE/DELETE, jadi nonaktifkan/hapus kode gagal diam-diam.

---

## Appendix A: Database Schema (Key Tables)

### accounts

```sql
CREATE TABLE accounts (
    id UUID PRIMARY KEY,
    business_id UUID REFERENCES businesses(id),
    account_code TEXT NOT NULL,         -- "1100", "4100", etc.
    account_name TEXT NOT NULL,
    account_type TEXT NOT NULL,          -- ASSET|LIABILITY|EQUITY|REVENUE|EXPENSE
    parent_account_id UUID,             -- NULL for main categories
    normal_balance TEXT NOT NULL,        -- DEBIT|CREDIT
    is_active BOOLEAN DEFAULT TRUE,
    is_system BOOLEAN DEFAULT FALSE,    -- TRUE = cannot be deleted
    sort_order INTEGER,
    default_category TEXT,              -- EARN|OPEX|VAR|CAPEX|TAX|FIN (optional)
    -- Depreciation fields (PSAK 16, Migration 026)
    useful_life_months INTEGER,
    residual_value NUMERIC DEFAULT 0,
    depreciation_method TEXT DEFAULT 'straight_line',
    acquisition_date DATE,
    UNIQUE(business_id, account_code)
);
```

### transactions

```sql
-- Key columns for double-entry:
debit_account_id UUID REFERENCES accounts(id),
credit_account_id UUID REFERENCES accounts(id),
is_double_entry BOOLEAN DEFAULT FALSE,
category TEXT NOT NULL,                 -- EARN|OPEX|VAR|CAPEX|TAX|FIN
status TEXT DEFAULT 'draft',            -- draft|posted (only posted masuk kalkulasi)
posted_at TIMESTAMPTZ,                 -- timestamp saat di-posting (NULL jika draft)

-- Soft delete:
deleted_at TIMESTAMPTZ,
deleted_by UUID,

-- Constraint (context-aware per tipe transaksi):
CONSTRAINT transactions_account_rules CHECK (
  CASE
    WHEN is_multi_line = true THEN
      debit_account_id IS NULL AND credit_account_id IS NULL
    WHEN is_double_entry = true THEN
      debit_account_id IS NOT NULL
      AND credit_account_id IS NOT NULL
      AND debit_account_id != credit_account_id
    ELSE true  -- legacy: NULL diizinkan
  END
)
```

### journal_lines

```sql
CREATE TABLE journal_lines (
    id UUID PRIMARY KEY,
    transaction_id UUID REFERENCES transactions(id) ON DELETE CASCADE,
    account_id UUID REFERENCES accounts(id),
    debit_amount NUMERIC(20,2) NOT NULL DEFAULT 0,
    credit_amount NUMERIC(20,2) NOT NULL DEFAULT 0,
    description TEXT,
    sort_order INTEGER NOT NULL DEFAULT 0,

    -- Tepat satu sisi harus > 0 per baris:
    CONSTRAINT journal_line_one_side_nonzero CHECK (
        (debit_amount > 0 AND credit_amount = 0)
        OR (credit_amount > 0 AND debit_amount = 0)
    )
);

-- Balance check trigger (DEFERRABLE — fire saat COMMIT, bukan per-row):
-- Total debit = total credit per transaction_id (tolerance 0.01)
-- Minimal 2 baris per multi-line journal entry
CREATE CONSTRAINT TRIGGER trg_check_journal_balance
AFTER INSERT OR UPDATE OR DELETE ON journal_lines
DEFERRABLE INITIALLY DEFERRED
FOR EACH ROW EXECUTE FUNCTION check_journal_lines_balance();
```

---

## Appendix B: Hooks Architecture

### Base Hook: useReportData

Semua report hooks extend `useReportData()`:

```
useReportData
├── activeBusiness (dari BusinessContext)
├── transactions[] (all posted txns for business)
├── filteredTransactions[] (by date range)
├── period: 'month' | 'quarter' | 'year' | 'custom'
├── startDate, endDate
├── handlePeriodChange()
└── showExportMenu, exportButtonRef
```

**Data Fetching**: Menggunakan TanStack Query (`@tanstack/react-query`) untuk caching:
- `queryKey: ['transactions', activeBusinessId]` — cached per bisnis
- Cache invalidation via `window.dispatchEvent(new Event('transaction-saved'))` → `queryClient.invalidateQueries()`
- Provider: `QueryProvider` di `src/components/providers/QueryProvider.tsx`
- `useTransactions`, `useDashboard`, `useBalanceSheet`, dan `useReconciliation` memakai key yang sama, jadi semuanya **wajib** mengisinya lewat `getTransactions()` (Issue #51)
- `getTransactions()` mengambil seluruh transaksi lewat `fetchAllRows()`, berapa pun jumlahnya (Issue #50)

**Status Filter**: `useReportData` dan `useDashboard` keduanya memfilter hanya transaksi `status === 'posted'` sebelum kalkulasi.

### Specialized Hooks

| Hook | Extends | Adds |
|------|---------|------|
| `useIncomeStatement` | useReportData | summary, metrics, transactionsByCategory, export |
| `useBalanceSheet` | — (standalone) | asOfDate, balanceSheet, isBalanced, export |
| `useCashFlow` | useReportData | cashFlow, export |
| `useGeneralLedger` | useReportData | accounts, selectedAccount, ledger, allLedgers |
| `useTrialBalance` | useReportData | accounts, trialBalance |
| `useScenarioModeling` | useReportData | baseline, optimistic, pessimistic, custom, projections |
| `useBudget` | BusinessContext | budgets, varianceRows, summaryKPI, projections |
| `useDashboard` | BusinessContext | summary, roi, categoryCounts (independent) |

---

## 22. AR/AP Aging & Repayment History

### 22.1 Overview

File: `src/hooks/useArApAging.ts`

Halaman Piutang & Hutang (`/ar-ap`) menampilkan aging report dan riwayat pembayaran. Hook `useArApAging` menghitung tiga hal:
1. **AR Aging** — outstanding piutang per kontak, grouped by aging bucket
2. **AP Aging** — outstanding hutang per kontak, grouped by aging bucket
3. **Repayment History** — riwayat transaksi pembayaran hutang dan pelunasan piutang

### 22.2 Aging Summary (AR & AP)

Menggunakan `buildAgingSummary()` dengan filter dari `receivableSettlement.ts` dan `payableSettlement.ts`:

```
AR (Piutang): isReceivableTransaction()
  - is_double_entry = true
  - debit_account.account_type === 'ASSET'
  - default_category === 'EARN' ATAU nama mengandung "piutang usaha"/"receivable"
  - Exclude: talangan/advance (FIN)

AP (Hutang): isPayableTransaction()
  - is_double_entry = true
  - credit_account.account_type === 'LIABILITY' (tanpa tes nama)
  - Exclude: penangguhan pendapatan, Dr REVENUE | Cr LIABILITY selain hutang usaha (Issue #69)
```

Transaksi yang sudah settled (`meta.settled_by_transaction_id`) atau merupakan settlement entry (`meta.settlement_of_transaction_id`) diexclude dari aging.

**Nominal aging = net baris AR/AP, bukan gross header** (audit 2026-06-11, ACC-H1):
- AR memakai `getOutstandingAmount()` → net debit baris akun receivable
  (`getReceivableLineAmount`), dikurangi partial settlement (`meta.remaining_amount`)
- AP memakai `getPayableOutstandingAmount()` → net credit baris akun LIABILITY
  (`getPayableLineAmount`). Pembelian multi-line Dr Peralatan 10jt / Cr Kas 3jt +
  Cr Hutang 7jt masuk aging sebagai 7jt, bukan 10jt. `buildPayableSettlementPrefill`
  juga memakai outstanding net yang sama.

Aging buckets: Current (≤0 hari), 1-30, 31-60, 61-90, >90 hari. Dihitung dari selisih tanggal transaksi ke tanggal referensi (akhir periode).

### 22.3 Repayment History (Riwayat Pembayaran)

`buildRepaymentSummary()` mendeteksi transaksi pembayaran yang merupakan **counter-entry** dari piutang/hutang:

```
AP Repayment (Bisnis bayar hutang):
  - debit_account.account_type === 'LIABILITY'
  - Contoh: Dr Hutang Bank / Cr Kas → cicilan pinjaman

AR Collection (Pihak lain bayar piutang ke bisnis):
  - credit_account.account_type === 'ASSET'
  - credit_account harus receivable account (EARN / "piutang usaha")
  - Exclude: talangan/advance (FIN)
  - Contoh: Dr Kas / Cr Piutang Usaha → pelanggan bayar
```

### 22.4 Net Summary (Widget)

Widget summary card menampilkan **sisa** (net) bukan total mentah:

```
Sisa Piutang = Total AR Outstanding - Total AR Collected
Sisa Hutang  = Total AP Outstanding - Total AP Repaid
Posisi Bersih = Sisa Piutang - Sisa Hutang
```

### 22.5 Tipe Data

```typescript
interface RepaymentRow {
  id: string;
  date: string;
  contactName: string;
  contactId: string | null;
  contactType: ContactType | null;
  description: string;
  amount: number;
  type: 'ap' | 'ar';  // ap = bayar hutang, ar = terima piutang
}

interface RepaymentSummary {
  rows: RepaymentRow[];
  totalApRepaid: number;
  totalArCollected: number;
}
```

### 22.6 Contoh Skenario

```
Jenius pencairan: Dr Kas Rp 39.412.363 / Cr Flexi Cash (LIABILITY)
  → AP aging: +Rp 39.412.363

Jenius cicilan:   Dr Flexi Cash (LIABILITY) Rp 7.875.504 / Cr Bank
  → Repayment history: Bayar Hutang Rp 7.875.504
  → totalApRepaid: Rp 7.875.504

Widget:
  Sisa Hutang = 39.412.363 - 7.875.504 = Rp 31.536.859
```

---

## 23. Persistence Layer (Short-Term → Long-Term Memory)

> **Ditambahkan 10 April 2026** — Sebelumnya beberapa data penting hanya hidup
> di React state / localStorage dan hilang saat refresh. Berikut data yang
> sekarang di-persist ke database.

### 23.1 Import Batch History (Migration 038)

**Masalah sebelumnya:** Saat user bulk-import Excel/CSV via `TransactionImportModal`,
tidak ada jejak batch. Tidak bisa rollback, tidak bisa audit "siapa import apa kapan".

**Solusi:**
- Tabel `import_batches` menyimpan setiap operasi import: `file_name`, `file_size`,
  `import_mode` ('smart'/'full'), `total_rows`, `inserted_count`, `failed_count`,
  `status` ('pending'|'success'|'partial'|'failed'|'rolled_back'), `errors` (JSONB),
  `imported_by`, `imported_at`, `rolled_back_at`.
- Kolom baru `transactions.import_batch_id` (FK → `import_batches`) memberi linkage
  1-to-many antar batch dan transaksi hasil.
- API: `src/lib/api/importBatches.ts`
  - `createImportBatch()` — buat record saat user mulai import (status 'pending')
  - `finalizeImportBatch()` — update statistik & status setelah bulk insert selesai
  - Query riwayat (`getImportBatches()` / `getImportBatchById()`) dan
    `rollbackImportBatch()` tidak pernah disambungkan ke UI dan dihapus 11 Des 2026
    (pulihkan dari git history bila fitur rollback impor dibangun). Rollback dulu
    dirancang: soft-delete semua transaksi dalam batch + set status 'rolled_back'
- Integrasi di `TransactionImportModal.tsx`: create batch sebelum insert, tag
  `import_batch_id` ke setiap `TransactionInsert`, finalize setelah result.
  Fire-and-forget — kegagalan tracking tidak blokir import utama.
- Tanggal tiap baris disamakan ke YYYY-MM-DD oleh `normalizeRowDates()` begitu file
  dibaca, jadi pratinjau dan data yang disimpan memakai tanggal yang sama (Issue #60).
- Huruf di file CSV dibaca `decodeImportText()`: UTF-8, Windows-1252 dari Excel di Windows,
  atau Mac Roman dari Excel di Mac (Issue #67).
- Impor yang gagal di tengah lalu dilanjutkan tercatat sebagai dua batch: `partial`,
  lalu `success` untuk sisanya.

**Cara menyimpannya** (Issue #65). Sama untuk halaman Import dan chat AXION Agent, lewat
`createTransactionsBulk()` dan `POST /api/transactions/bulk`:

| Hal | Aturan |
|-----|--------|
| Batas | 2.000 baris per file, atau 200 bila seluruh isinya dibaca Gemini/Claude, dan Rp100 miliar per transaksi. Diperiksa sebelum pratinjau tampil, dari angka yang sama dengan yang dipakai server (`src/lib/limits.ts`). |
| Id transaksi | Dibuat browser saat pratinjau disusun. Id yang sudah ada di database dilewati, jadi menekan tombol impor lagi tidak menyimpan dua kali. File yang diunggah ulang mendapat id baru. |
| Urutan | Per 100 baris dari atas, dan berhenti di kegagalan pertama. `inserted: 300` berarti 300 baris pertama. |
| Penyimpanan lambat | Setelah 20 detik server menjawab dengan yang sudah masuk, dan browser mengirim sisanya di permintaan berikutnya. |
| Gagal atau ditolak | Alasannya tampil, dan pratinjaunya tinggal berisi baris yang belum tersimpan. Tombol impornya melanjutkan dari sana. |
| Server tidak menjawab dengan pasti | `unconfirmed`. User diminta menekan tombol impor lagi, bukan mengunggah ulang filenya. |

**Dampak akuntansi:** Tidak ada. Ini pure infra: jurnal tetap dibuat dengan logic
double-entry yang sama. Hanya menambahkan jejak audit & kemampuan rollback.

### 23.2 Reconciliation Sessions (Migration 039)

**Masalah sebelumnya:** `useReconciliation.ts` menyimpan `bankBalance` (saldo dari
mutasi bank yang user ketik manual), `dateRange`, dan `selectedIds` hanya di React
state. Setiap refresh halaman, user harus ketik ulang saldo bank dan memilih ulang
transaksi yang mau di-match.

**Solusi:**
- Tabel `reconciliation_sessions`:
  - `business_id`, `account_id`, `account_code`, `period_start`, `period_end`
  - `bank_statement_balance` — saldo yang user ketik
  - `book_balance_snapshot`, `difference` — hasil kalkulasi saat disimpan
  - `status` ('in_progress'|'completed'|'discarded')
  - Unique partial index: hanya satu sesi 'in_progress' per
    `(business_id, account_id, period_start, period_end)` — supaya tidak ada
    duplikasi sesi aktif.
- Tabel pivot `reconciliation_session_matches` (`session_id`, `transaction_id`)
  — menyimpan progres parsial user (transaksi yang sudah dicontreng tapi belum
  di-commit ke flag `transactions.is_reconciled`).
- API: `src/lib/api/reconciliationSessions.ts`
  - `getActiveReconciliationSession()` — restore sesi saat hook mount
  - `upsertActiveReconciliationSession()` — auto-save saldo bank (debounced 800ms)
  - `saveSessionMatches()` — simpan progres parsial
  - `completeReconciliationSession()` — finalize sesi
- Integrasi di `useReconciliation.ts`:
  - Periode bawaan: tanggal 1 sampai hari terakhir bulan berjalan menurut waktu lokal (Issue #57)
  - Transaksi dari cache bersama (`getTransactions()`), disaring `status === 'posted'` sebelum dijumlah
  - `useEffect` restore session saat `businessId` / `dateRange` berubah
  - `useEffect` debounced auto-save saldo bank dengan 800ms delay
  - Export baru: `saveProgress`, `finalizeSession`, `activeSession`, `sessionLoading`

**Dampak akuntansi:** Tidak ada. Flag `transactions.is_reconciled` (Migration 033)
masih final state-nya. Sesi hanya track "progress sementara" selama user kerjakan.

### 23.3 Financial Summary Cache (Migration 040)

**Masalah sebelumnya:** Setiap kali `useDashboard`, `useIncomeStatement`,
`useBalanceSheet`, `useCashFlow` mount, mereka recompute dari raw transactions via
`calculations.ts`. Dengan 10.000+ transaksi, setiap navigasi = recompute penuh.
Tidak ada snapshot historis — laporan kemarin tidak bisa di-load dari cache.

**Solusi:**
- Tabel `financial_summary_cache`:
  - `business_id`, `cache_type` ('summary'|'income_statement'|'balance_sheet'|'cash_flow'|'dashboard')
  - `period_start`, `period_end` (NULL = all-time)
  - `payload` JSONB — hasil kalkulasi (shape tergantung `cache_type`)
  - `transaction_count` — jumlah baris input saat compute
  - `cache_version` — snapshot dari `business_transaction_versions.transaction_version`
  - `is_stale` — flag invalidasi
- Tabel `business_transaction_versions`: counter monotonik per business.
  Di-bump setiap insert/update/delete `transactions` lewat trigger
  `trg_bump_transaction_version`. Trigger juga set `is_stale = TRUE` pada
  semua cache business tsb.
- Function `bump_business_transaction_version()` dibuat `SECURITY DEFINER`
  supaya bisa bypass RLS saat bump counter.
- API: `src/lib/api/financialCache.ts`
  - `getFinancialCache()` — cek cache, return null kalau `is_stale` atau
    `cache_version` tidak match dengan `getBusinessTransactionVersion()`
  - `upsertFinancialCache()` — delete-then-insert dengan version terkini
- Integrasi:
  - `useDashboard.ts`: paralel fetch cache + transactions. Write-through setelah
    compute. Hydrate initial render dari cache kalau transactions belum loaded
    — field baru `isHydratedFromCache`, `cacheComputedAt` untuk UI indikator.
  - `useIncomeStatement.ts`: write-through cache setelah `summary` + `metrics`
    selesai dikalkulasi. Di-key oleh `(businessId, period_start, period_end)`.

**Dampak akuntansi:** Kalkulasi di `calculations.ts` TIDAK berubah sama sekali.
Cache hanya snapshot hasil — bukan sumber kebenaran. Saat stale (setelah insert
transaksi baru), cache di-invalidate otomatis lewat trigger → hook recompute
dari raw transactions → write-through cache baru.

**Invariant yang dijaga:**
1. Cache selalu cocok dengan `transaction_version` saat compute.
2. Setiap perubahan `transactions` pasti meng-invalidate cache.
3. Consumer cek `is_stale` DAN version equality sebelum pakai cache.
4. Write-through bersifat fire-and-forget — kegagalan persist tidak mempengaruhi UI.

### 23.4 Migrasi Database Baru

| Migration | Deskripsi |
|-----------|-----------|
| `038_import_batches.sql` | Tabel `import_batches` + kolom `transactions.import_batch_id` + RLS |
| `039_reconciliation_sessions.sql` | Tabel `reconciliation_sessions` + `reconciliation_session_matches` + RLS |
| `040_financial_summary_cache.sql` | Tabel `financial_summary_cache` + `business_transaction_versions` + trigger version-bump + RLS |

Semua tabel mengikuti pola RLS existing (`get_my_business_ids()`, role check
`business_manager`/`both`/`superadmin`).

---

## 24. Invoice dari Transaksi Piutang (Reverse Flow)

### 24.1 Konsep & Filosofi

Berbeda dengan accounting platform standar (Xero, QuickBooks) yang alurnya
**Invoice → Piutang** (invoice memicu jurnal otomatis), Katalis Ventura
memakai **pipeline tunggal lewat add-transaction** untuk semua entry. Fitur
"Buat Invoice dari Transaksi" adalah reverse flow:

```
Transaksi piutang (Dr Piutang Usaha / Cr Pendapatan)
    └── User pilih 1+ transaksi
          └── Generate Invoice yang merangkum mereka
                └── Invoice = dokumen penagihan formal (PDF, kirim ke customer)
```

**Filosofi**: User awam non-accountant familiar dengan satu pintu masuk
(Add Transaction). Invoice menjadi *view* formal di atas transaksi yang
sudah ada — bukan source of truth-nya.

### 24.2 Schema (Migration 086)

```sql
CREATE TABLE invoice_transactions (
  id UUID PRIMARY KEY,
  invoice_id UUID NOT NULL REFERENCES invoices(id) ON DELETE CASCADE,
  transaction_id UUID NOT NULL REFERENCES transactions(id) ON DELETE CASCADE,
  linked_amount NUMERIC NOT NULL DEFAULT 0,  -- snapshot saat link dibuat
  created_at TIMESTAMPTZ,
  created_by UUID,
  UNIQUE(transaction_id)  -- 1 transaksi → max 1 invoice
);
```

Constraint `UNIQUE(transaction_id)` mencegah double-billing. Kolom lama
`invoices.transaction_id` di tabel `invoices` dipertahankan untuk data
legacy tapi tidak dipakai di fitur ini.

### 24.3 Helper Layer (`src/lib/accounting/guidance/invoiceFromTransaction.ts`)

```typescript
// Aturan invoiceable:
isInvoiceable(transaction, linkedIds) →
  !isSettlementEntry(t) AND
  !isSettled(t) AND
  isTradeReceivableTransaction(t) AND  // pakai flag is_trade_receivable (Migr 085)
  !linkedIds.has(t.id) AND
  getOutstandingAmount(t) > 0

// Multi-customer guard:
validateSameCustomer(transactions) → { ok, error?, customers? }
  Group by contact_id (priority) atau name.toLowerCase().trim()
  Return error jika >1 distinct customer

// Prefill builder:
buildInvoicePrefill({ transactions, settings, today }) → InvoiceFormData
  customer_name: dari transaksi pertama (caller harus sudah validateSameCustomer)
  invoice_date: today (default todayLocal(), hari ini di jam pengguna)
  due_date: today + defaultDueDays (default 7)
  line_items: 1 baris per transaksi
    item_name: description || name || `Tagihan ${date}`
    quantity: 1
    unit_price: getOutstandingAmount(t)  // sisa piutang, bukan original
```

### 24.4 Three Entry Points

| Entry Point | Lokasi | Cocok Untuk |
|-------------|--------|-------------|
| **A. Tombol kontekstual** | TransactionDetailModal | Single transaksi — user buka detail piutang lalu klik "Buat Invoice dari Transaksi Ini" |
| **B. Bulk action** | TransactionList (multi-select) | Beberapa transaksi piutang dari customer yang sama digabung jadi 1 invoice |
| **C. Picker modal** | Halaman /invoices | User mulai dari halaman invoice → tombol "Buat dari Transaksi" → modal picker dengan filter customer/search |

Ketiganya menuju ke modal yang sama (`CreateInvoiceFromTransactionsModal`)
yang membuka `InvoiceForm` dengan `prefillData` untuk review/edit
sebelum final create.

### 24.5 Flow End-to-End

```
1. User klik entry point (A/B/C)
2. Hook useInvoiceFromTransactions:
   - canInvoiceTransactions(selection) → null | error message
   - Kalau error → toast.error, stop
3. CreateInvoiceFromTransactionsModal opens dengan prefillData
4. User review/edit fields → submit
5. createInvoiceFromTransactions API:
   a. INSERT into invoices (payment_status='unpaid', meta.generated_from_transactions=true)
   b. INSERT line items
   c. INSERT junction rows (with rollback on error)
6. Refresh linkedTransactionIds → badge "INV" muncul di TransactionList
```

### 24.6 Status Invoice

Invoice yang dibuat dari transaksi langsung status `'unpaid'` (bukan
`'draft'`) karena transaksi sumber sudah merepresentasikan piutang yang
sah. User bisa mark-as-paid via flow standar di halaman /invoices.

### 24.7 Multi-Customer Block

Sistem **menolak** invoice yang mencampur transaksi dari customer berbeda.
Detected via:
1. `contact_id` (priority — kalau di-set semua transaksi harus sama)
2. `name.trim().toLowerCase()` (fallback untuk transaksi tanpa contact)

Picker modal di /invoices punya extra safety: customer filter **otomatis
dikunci** setelah transaksi pertama dipilih.

### 24.8 Partial Settlement Handling

Transaksi piutang yang sudah dilunasi sebagian (partial settled) tetap
bisa di-invoice — line item pakai `getOutstandingAmount()` (sisa piutang),
bukan amount asli. Snapshot ini disimpan di `invoice_transactions.linked_amount`
agar invoice stabil meskipun outstanding berubah lagi setelahnya.

---

## 25. Bank Statement Import & OCR (Migration 092)

Fitur upload mutasi bank (PDF / image) untuk mempercepat rekonsiliasi.
Mengubah `/reconciliation` dari murni "centang manual berdasar saldo akhir"
menjadi punya sumber data bank yang bisa di-cocokkan ke ledger.

### 25.1 Skema

**`bank_statement_imports`** — satu baris per file mutasi yang di-upload.
- `business_id`, `account_id` (CoA kas/bank, mis. 1200 BCA)
- `source` ('csv'|'xlsx'|'pdf_ocr'|'image_ocr'|'manual')
- `bank_code` ('BCA'|'MANDIRI'|'BRI'|'BNI'|'GENERIC')
- `period_start`, `period_end`
- `opening_balance`, `closing_balance`, `total_credit`, `total_debit` —
  diambil dari summary file untuk validasi rekonsiliasi
- `raw_file_hash` — SHA-256, link ke `ocr_scan_cache` agar parse ulang gratis
- `raw_text` — snapshot teks OCR (untuk debugging / re-parse)
- `status` ('parsed'|'reviewed'|'committed'|'failed'|'discarded')

**`bank_transactions`** — baris mutasi (hasil parse).
- `posted_at`, `value_date`, `description`, `amount` (+ masuk / − keluar)
- `running_balance`, `reference_code`, `counterparty_name`
- `raw_row` JSONB — baris asli untuk debugging
- `match_status` ('unmatched'|'auto_matched'|'manual_matched'|'ignored'|'created_new')
- `matched_transaction_id` → `transactions.id`
- `dedup_hash` — sidik jari baris (§25.5)
- UNIQUE(`account_id`, `dedup_hash`) — re-upload file sama tidak duplikat

### 25.2 OCR Pipeline (Reuse dari Receipt Scanner)

Modul `src/lib/ocr/` di-refactor agar bisa dipakai dua use case:
- **Struk** (single receipt) — `scanReceipt()`
- **Bank statement** (tabel multi-baris) — `scanBankStatement()` + `parseBankStatement()`

**Provider struk (`scanReceipt`) — urutan prioritas:**
1. **Gemini** (`geminiOcr`, model `gemini-2.5-flash`) — multimodal: kirim gambar →
   JSON `OcrParsed` terstruktur langsung (vendor, total, date, category, line_items,
   charges) tanpa regex. Paling akurat untuk struk Indonesia (paham konteks,
   dd/mm, diskon, PPN), gratis (free tier). Butuh `GEMINI_API_KEY`.
2. **Fallback** ke Vision/OCR.space (raw text) + `parseReceipt()` (regex) bila
   Gemini quota habis (`OCR_LIMITS.gemini`), API key tidak di-set, atau error.

`parseGeminiJson(rawText)` memparse JSON Gemini → `OcrParsed`, lalu memperkaya
keyword via fungsi rule-based di `parser.ts` (`extractKeywords`,
`extractFallbackKeywords`, `extractLineItemKeywords`) supaya matcher CoA
(`matcher.ts`) tetap dapat sinyal yang sama seperti path lama.

**Provider bank statement** — `runOcr(buffer, { mimeType, preference })`:
- `preference: 'auto'` → Vision dulu, fallback OCR.space (cocok untuk image)
- `preference: 'ocr_space_only'` → langsung OCR.space (wajib untuk PDF multi-page;
  Vision sync endpoint hanya support image)

Cache `ocr_scan_cache` shared antar use case (key = SHA-256 file hash). Untuk
provider `gemini`, kolom `raw_text` berisi JSON Gemini → cache hit di-re-parse
pakai `parseGeminiJson()`; untuk provider lain `raw_text` = teks mentah OCR →
re-parse pakai `parseReceipt()`/`parseBankStatement()`. Parser di-re-run tiap
hit supaya improvement parser langsung kepakai tanpa invalidate cache.

### 25.3 Parser per-Bank

`src/lib/bankStatements/parsers/`:
- `bca.ts` — state machine yang kumpulkan blok multi-line per transaksi:
  - Detect type: `TRSF E-BANKING DB/CR`, `BI-FAST DB/CR`, `KR OTOMATIS`,
    `BIAYA ADM`, dll
  - Extract: posted_at + value_date ("TANGGAL :DD/MM"), reference code
    (FTSCY / BIF / LLG-bank), amount, saldo, counterparty (heuristic
    UPPERCASE multi-token tanpa blacklist)
  - Direction: suffix DB → debit (amount negatif), CR atau default → kredit
  - Parse footer summary (SALDO AWAL/AKHIR, MUTASI CR/DB)
- `generic.ts` — heuristic minimal untuk bank yang belum punya parser khusus

`parseBankStatement(rawText, bankCode)` di `index.ts` route ke parser yang tepat.

### 25.4 Validation Layer

Setelah parse, `validateStatement()` cek:
- `sum(credit) ≈ total_credit` (toleransi Rp 1)
- `sum(debit) ≈ total_debit`
- `opening_balance + sum(credit) − sum(debit) ≈ closing_balance`

Hasilnya `parsed.validation.warnings[]` ditampilkan di preview modal sebelum
user commit. Tidak hard-block — user tetap bisa commit meski ada warning
(beberapa edge case bank statement format tidak selalu match).

### 25.5 API Routes

- `POST /api/bank-statements/parse` — multipart upload, return parsed result
  TANPA simpan ke DB. Auth: butuh role `business_manager`/`both`/`superadmin`.
- `POST /api/bank-statements/commit` — terima parsed result yang sudah di-review,
  insert ke `bank_statement_imports` + `bank_transactions`. Upsert dengan
  `onConflict: 'account_id,dedup_hash'` + `ignoreDuplicates: true` — dedup
  natural lewat constraint, return jumlah inserted vs skipped.

`dedup_hash` = SHA-256 dari `posted_at | amount | description | counterparty | reference_code`.
Kalau isinya sama dengan baris lain di file itu, ditambah nomor urutnya (`|2`, `|3`, …):

| Isi file | Hasilnya |
|----------|----------|
| Dua biaya admin yang persis sama di hari yang sama | Dua-duanya tersimpan |
| File yang sama diunggah ulang, atau periodenya tumpang tindih | Tidak ada yang tersimpan dobel |
| Ekspor susulan di hari yang sama, dengan biaya ketiga | Hanya yang ketiga yang ditambahkan |

### 25.6 UI

`/reconciliation` dapat tombol "Import Mutasi" di header. Buka modal 3-step:
1. **Form**: pilih akun kas/bank, pilih bank, upload file (PDF/image, max 10 MB)
2. **Preview**: 4 summary cards + warnings + tabel rows dengan amount color-coded
3. **Success**: ringkasan inserted/skipped, fire event `bank-statement-imported`

### 25.7 CSV/XLSX Import

Selain PDF/image OCR, file CSV dan XLSX juga bisa di-upload langsung tanpa OCR:
- `parseCsvExcelStatement(buffer)` di `src/lib/bankStatements/parsers/csvExcel.ts`,
  dengan pembaca sheet, huruf, nominal, dan tanggal yang sama dengan impor transaksi
  (Issue #60, #61, #62, #67).
- Baris judul kolom dicari di seluruh sheet, karena ekspor bank biasanya diawali
  info rekening. Judul yang dikenali ada di `COLUMN_NAMES`, termasuk yang dipakai
  ekspor BCA, Mandiri, BRI, dan BNI.

| Yang dibaca | Cara |
|-------------|------|
| Arah uang | Kolom debit dan kredit terpisah; atau tanda DB/CR (juga D/K) di angkanya, di kolom sendiri, atau di kolom tanpa judul (KlikBCA); atau tanda minus |
| Tanggal tanpa tahun (BCA, "05/01") | Tahunnya dari baris "Periode" di atas tabel |
| Transaksi terbaru di atas | Urutannya dibalik, supaya saldo awal dan akhir benar. Dikenali dari tanggalnya, jadi file yang hanya berisi satu hari tidak dibalik. |

Peringatan di pratinjau: baris yang tanggal atau jumlahnya tidak terbaca (dengan nomor
barisnya), transaksi PEND yang dilewati, tanggal tanpa tahun tanpa baris Periode, file
tanpa penanda arah uang, dan file yang hanya punya salah satu kolom debit atau kredit.

Orchestrator `scanBankStatement()` route otomatis berdasar MIME + extension:
- `.pdf` → OCR.space → parseBankStatement(text, bankCode)
- `.jpg/.png` → Vision/OCR.space → parseBankStatement(text, bankCode)
- `.csv/.xlsx/.xls` → parseCsvExcelStatement(buffer) langsung

### 25.8 Side-by-Side Matching (Phase B)

Halaman `/reconciliation` punya mode toggle di header:
- **Saldo** (default) — view existing centang manual berdasar saldo akhir
- **Cocokkan Mutasi** — side-by-side bank vs ledger

Komponen `SideBySideMatcher.tsx`:
- Kolom kiri: `bank_transactions` (unmatched + matched section terpisah)
- Kolom kanan: `transactions` yang `is_reconciled = false` (cash/bank only); tanda
  +/− dari `getCashDirection` (`accounting/classification.ts`, sama dengan panel kontak)
- Interaksi:
  1. User klik bank line → highlighted (indigo)
  2. Sistem auto-highlight ledger tx yang `|amount| ≈ |bank.amount|` (toleransi
     Rp 1) dengan background amber
  3. User klik salah satu ledger tx → button "Cocokkan" enabled
  4. Klik "Cocokkan" → POST match endpoint
- Bank line yang sudah matched ditampilkan dengan `LinkIcon` + tombol unmatch

Hook `useBankTransactions({ businessId, accountId, from, to })`:
- Fetch dari `/api/bank-transactions`
- Listen event `bank-statement-imported` untuk auto-refresh setelah import
- Expose `match(bankId, txId)` dan `unmatch(bankId)`. Keduanya memuat ulang mutasi dan
  transaksi buku besar, jadi yang sudah terpakai langsung hilang dari kolom kanan.

### 25.9 API Match/Unmatch

- `GET /api/bank-transactions?business_id=&account_id=&match_status=&from=&to=&limit=`
  → list bank lines.
- `POST /api/bank-transactions/[id]/match` body `{ transaction_id }`
  → set `match_status='manual_matched'`, `matched_transaction_id`, `match_confidence=1.0`.
  Juga set `transactions.is_reconciled=true` kalau belum.
- `POST /api/bank-transactions/[id]/unmatch`
  → reset bank line + cek apakah ledger tx masih ter-link ke bank line lain.
  Kalau tidak → un-reconcile transaksi ledger.

### 25.10 Belum Selesai (Future Phase)

- **Auto-match engine** — saat user commit import, jalan auto-pair berdasarkan
  amount exact + date window ± 3 hari + fuzzy description/counterparty. Set
  `match_status='auto_matched'` saat confidence ≥ 0.9.
- **Create-from-bank** — generate `transactions` baru dari bank line yang
  belum ada di book (open `TransactionForm` pre-filled).
- **Parser Mandiri / BRI / BNI untuk PDF dan gambar** — saat ini fallback ke generic.
  CSV/Excel keempat bank sudah terbaca (§25.7).
- **API agregator** (Brick / Ayoconnect) — fase 3, butuh kontrak B2B.

---

## 23. Statement of Changes in Equity (SCE) & Rekonsiliasi Dividen

> Laporan ke-4 (PSAK/IFRS 4-statement model). Fungsi: `calculateStatementOfChangesInEquity()` di `src/lib/calculations.ts`; hook `useStatementOfChangesInEquity.ts`; halaman `/statement-of-changes-in-equity`; export `exportSCEToPDF/Excel`.

### 23.1 Tujuan & Data Model

SCE melaporkan perubahan ekuitas selama periode, **per komponen**: Modal tiap pemilik, Laba Ditahan, dan distribusi Dividen. Kolom: **Saldo Awal | Penambahan | Pengurangan | Saldo Akhir**.

Migrasi **094** menambah 3 kolom di `accounts`:

| Kolom | Berlaku untuk | Fungsi |
|-------|---------------|--------|
| `profit_share_pct` | `is_stock` | Hak atas laba (%) pemilik, **lepas dari % modal**. NULL = fallback ke % modal (cap table). |
| `owner_stock_account_id` | `is_dividend` | FK ke akun stock pemiliknya — untuk rekonsiliasi dividen per pemilik. |
| `contact_id` | `is_stock` | FK ke `business_contacts` — integrasi data nama/HP/email pemilik. |

> **Kenapa terpisah dari cap table?** Banyak bisnis keluarga/partnership menyetorkan modal tidak proporsional dengan kesepakatan bagi hasil. Contoh **Hillside Studio**: Papah modal 98.26%, Imam 1.74%, tapi hak laba **50:50**. `profit_share_pct` merekam kesepakatan ini; cap table tetap merekam realitas modal.

### 23.2 Logika Periode (basis seperti Income Statement)

```
openingDate = startDate - 1 hari
openingTxns = transaksi s/d openingDate (cumulative)
closingTxns = transaksi s/d endDate (cumulative)
periodTxns  = transaksi dalam [startDate, endDate]

retainedOpening = calculateBalanceSheet(openingTxns).equity.retainedEarnings
retainedClosing = calculateBalanceSheet(closingTxns).equity.retainedEarnings
netIncome       = retainedClosing - retainedOpening   // RE auto-calculate, dividen TIDAK menyentuh RE
```

**Per pemilik (akun is_stock):**
```
capitalOpening   = net kontribusi (calculateCapTable di openingTxns)
capitalAdditions = sum credit ke akun stock dalam periode
capitalWithdrawals = sum debit ke akun stock dalam periode (rare)
capitalClosing   = capitalOpening + additions - withdrawals
capitalSharePct  = capitalClosing / totalClosingCapital × 100   // % modal disetor (cap table)
profitSharePct   = profit_share_pct (eksplisit) ATAU fallback capitalSharePct  // hak laba
```

> **Dua persentase yang berbeda — penting jangan tertukar:**
> - Tabel **Rincian Perubahan Ekuitas** menampilkan badge **`capitalSharePct`** (% modal disetor). Kolom ini murni akuntansi: berapa modal yang disetor/ditarik tiap pemilik. Sesuai PSAK/IFRS, kolom mutasi ekuitas memakai komposisi modal, bukan hak laba.
> - Tabel **Rekonsiliasi Dividen** menampilkan **`profitSharePct`** (hak laba). Inilah dasar perhitungan `entitled = profitSharePct × netIncome`.
> - Contoh Hillside: badge Rincian = "Modal 98.26%" (Papah) / "Modal 1.74%" (Imam); badge/kolom Rekonsiliasi = "Hak 50%" untuk keduanya.
Daftar pemilik = gabungan akun stock yang punya saldo/mutasi **plus** semua akun `is_stock` di CoA (pemilik dengan hak laba tetap muncul walau belum ada mutasi).

### 23.3 Rekonsiliasi Dividen (Hak vs Aktual)

```
profitSharePct = profit_share_pct (eksplisit) ATAU fallback (capitalClosing / totalCapital × 100)
entitled = profitSharePct / 100 × netIncome              // hak dividen
actual   = sum debit akun is_dividend yang owner_stock_account_id = akun stock ini, dalam periode
variance = entitled - actual                              // + = belum dibagikan penuh; - (merah) = over-distribusi
```

`accumulateDividendsByOwner()` mengelompokkan debit akun `is_dividend` per `owner_stock_account_id` (akun tanpa mapping → key `'unassigned'`).

### 23.4 Tie-out ke Neraca

```
totalClosingCapital = Σ capitalClosing per pemilik (cap table: opening + credit − debit, akun is_stock)
retainedClosing     = balanceSheet.equity.retainedEarnings (closing) — sudah net prive/dividen
sceClosingEquity    = totalClosingCapital + retainedClosing
isReconciled        = |sceClosingEquity - balanceSheet.equity.totalEquity| < 1
```

> **Kunci tie-out (fix 11 Juli 2026, Issue #34):** kedua sisi harus memperlakukan tiap debit
> ekuitas **tepat sekali** dan di garis yang sama.
> - **Tarik modal (debit akun `is_stock`)** → di kedua sisi mengurangi **CAPITAL**: SCE lewat
>   `capitalClosing = opening + credit − debit`; Neraca lewat `netEquityMovements =
>   totalEquityCredit − totalStockDebit` (Section 6.3). TIDAK menyentuh RE.
> - **Dividen/prive (debit akun `is_dividend`)** → di kedua sisi mengurangi **RETAINED EARNINGS**:
>   `retainedClosing` dari neraca sudah dikurangi (`netIncome − totalNonStockEquityDebit`), dan SCE
>   membacanya langsung. TIDAK menyentuh `totalClosingCapital` (cap table abaikan akun non-stock).
>
> Sebelum fix, tarik modal akun stock mengurangi BOTH `capitalClosing` (SCE) DAN retained earnings
> neraca (karena semua debit ekuitas dulu menurunkan RE) → dikurangi dua kali di SCE → tie-out gagal.

**Nuansa akuntansi penting:** dividen/prive **tidak** masuk Income Statement. `netIncome` periode
SCE = `(retainedClosing − retainedOpening) + periodDividends` = revenue − expense murni (dividen
ditambah balik karena RE neraca sudah net dividen), **tidak** terpengaruh besarnya dividen **maupun
tarik modal**.

---

## 26. AXION Agent (AI Assistant Keuangan)

> Branding UI: **AXION Agent**. FAB bulat kanan-bawah (icon Bot) di seluruh
> halaman dashboard, menggantikan FAB Quick Entry lama (Quick Entry pindah ke
> tombol header).
>
> **Kemampuan:**
> - **Opsi A — Analitik (read-only)**: tanya tren/profit/beban (mode "Tanya")
> - **Opsi B — Aksi tulis**:
>   - **Catat transaksi** via natural language (mode "Catat") → preview → simpan
>   - **Impor XLS/CSV** dengan lampiran file di chat
>   - **Smart Import AI-assist** di halaman `/transactions` (Import Transaksi)

### 26.1 Arsitektur

```
User (chat panel)
  → POST /api/ai/chat (streaming SSE)
  → buildFinancialContext() inject konteks keuangan ringkas
  → provider chain: Gemini → Groq → (rule-based di caller)
  → stream balik ke AIChatPanel (+ header X-AI-Model)
```

| Komponen | File |
|----------|------|
| Provider abstraction | `src/lib/ai/provider.ts` |
| System prompts terpusat | `src/lib/ai/prompts.ts` |
| Chat analitik (streaming) | `app/api/ai/chat/route.ts` |
| Catat transaksi (Opsi B) | `app/api/ai/parse-transaction/route.ts` |
| Smart Import assist (Opsi B) | `app/api/ai/smart-import-assist/route.ts` |
| Context builder (testable) | `src/lib/ai/financialContext.ts` |
| Chat panel UI | `src/components/ai/AIChatPanel.tsx` |
| FAB launcher | `src/components/ai/AIChatFAB.tsx` + dipakai via `FloatingQuickAdd.tsx` |
| Unit test | `tests/unit/aiFinancialContext.test.ts` |

### 26.1c Reasoning model + thinking UI

Mode "Tanya" (chat analitik) pakai dua Groq model berbeda peran:
- **GROQ_CHAT_MODEL** = `deepseek-r1-distill-llama-70b` (streaming/chat) — reasoning lebih
  dalam untuk analisis keuangan, audit, proyeksi.
- **GROQ_PARSE_MODEL** = `llama-3.3-70b-versatile` (`generateText`) — cepat untuk parse
  transaksi & smart import, tidak butuh chain-of-thought.

**Prioritas R1 selektif (`preferReasoning`)**: `needsReasoning()` (`src/lib/ai/intent.ts`,
keyword-based, ringan) mendeteksi pertanyaan audit/proyeksi/analisis-mendalam dari pesan
user terakhir. Kalau true → `streamText` mencoba **Groq R1 dulu** baru Gemini fallback
(+ maxTokens 2048 utk ruang thinking). Pertanyaan analitik biasa → Gemini dulu (default).
Unit test: `tests/unit/aiIntent.test.ts`.

**Thinking tokens ditampilkan, bukan dibuang.** `StreamChunk` punya `kind:'thinking'|'answer'`:
- Groq R1: teks dalam `<think>...</think>` di-tag `thinking`, sisanya `answer`
  (state machine `buildGroqStream` tahan partial tag spt `<thi` supaya tidak bocor).
- Gemini: part dgn `thought:true` → `thinking`, sisanya `answer`.
- Chat route teruskan `{text, kind}` per SSE chunk.
- UI (`ThinkingAccordion` di AIChatPanel): reasoning tampil di accordion collapsible —
  auto-buka saat sedang berpikir ("Sedang menganalisis…"), auto-tutup begitu jawaban
  final mulai mengalir. User bisa expand/collapse manual.

### 26.1b Provider Chain (multi-provider fallback)

`src/lib/ai/provider.ts` menyediakan 2 fungsi yang menyembunyikan perbedaan API
tiap provider:
- `generateText(systemPrompt, messages, opts)` → non-streaming (parser, import assist)
- `streamText(systemPrompt, messages, opts)` → streaming SSE (chat analitik)

**Urutan chain (= prioritas):**
1. **Gemini** `gemini-2.5-flash-lite` (`GEMINI_API_KEY`) — kualitas terbaik, JSON
   native, tapi free tier RPD sangat ketat (~20-500/hari).
2. **Groq** `llama-3.3-70b-versatile` (`GROQ_API_KEY`) — OpenAI-compatible, free
   tier lebih longgar, akurasi klasifikasi 6-kategori terverifikasi baik.
3. **Rule-based** (di caller) — `parseTransactionMessage` / `smartResolveTransaction`
   saat semua provider AI gagal.

Format request berbeda dinormalisasi di provider.ts:
- Gemini: `system_instruction` + `contents[].parts[].text`, SSE
  `candidates[].content.parts[].text`
- Groq (OpenAI): `messages[]` (role system/user), SSE `choices[].delta.content`

**Tambah provider baru**: tulis `xxxGenerate`/`xxxStream` + entry di chain
`generateText`/`streamText`. Prompt sudah terpusat (`prompts.ts`) jadi reusable.

**UI indicator**: route chat kirim header `X-AI-Provider` & `X-AI-Model`;
`AIChatPanel` menampilkan badge model aktif (mis. "Gemini 2.5 Flash Lite" atau
"Llama 3.3 70B") di sub-header setelah pesan pertama.

**Claude via Vertex AI (opsi manual)**:
- Semua pemanggilan Claude manual memakai `claude-sonnet-4-6` di region `us-east5`;
  tidak ada fallback ke Sonnet 4.5 atau Haiku.
- `GOOGLE_APPLICATION_CREDENTIALS_JSON` wajib berisi service-account JSON lengkap
  dalam satu baris. Status provider hanya mengaktifkan opsi Claude bila JSON valid.
- Model Claude harus diaktifkan lebih dulu di Vertex AI Model Garden dan service
  account perlu izin `aiplatform.endpoints.predict`.
- Chat memakai adaptive thinking + effort `medium` dan tidak mengirim `temperature`.
- Kegagalan Claude manual dinormalisasi menjadi pesan actionable (kredensial, IAM,
  model belum aktif, rate limit), bukan disamarkan sebagai `503` generik.
- Panel selalu refresh status Claude saat dibuka dan callback kirim mengikuti provider
  terbaru yang dipilih user.

> **Prinsip AI = enhancement, bukan dependency**: setiap fitur AI punya fallback
> berlapis (provider lain → rule-based). Kalau semua provider habis quota / error /
> API key kosong, fitur TETAP jalan. Free tier Gemini di akun dev sangat ketat
> (RPD bisa ~20), jadi Groq + rule-based wajib ada.

### 26.2 Konteks Keuangan yang Diinject

`buildFinancialContext(businessName, sector, transactions, accounts, now)`
menghasilkan blok teks ringkas (~1-2KB, di-guard < 4KB di test). "Hari ini" dihitung
dari `now` di WIB (Issue #59). Isinya:

1. **Laba rugi per bulan (6 bulan terakhir)** — tiap bulan dihitung via
   `computeSummary()`
2. **Ringkasan all-time** — Revenue, HPP, Laba Kotor, OpEx, Depresiasi, Pajak,
   Bunga, Laba Bersih, margin
3. **Neraca all-time** — Total Aset/Liabilitas/Ekuitas, Kas & Bank
4. **5 transaksi terbesar** (3 bulan terakhir)

**Privasi/token**: transaksi mentah TIDAK dikirim ke Gemini — hanya hasil
agregat. Fetch DB di server, kalkulasi di server, kirim ringkasan saja.

### 26.3 Konsistensi dengan Income Statement (KRITIS)

`computeSummary()` **WAJIB** mereplikasi PERSIS pipeline `useIncomeStatement`:

```
calculateFinancialSummary(txns)
  → calculateDepreciationSummary(accounts, costMap, end, start)
  → applyDepreciationToSummary(base, periodDepreciation)
```

**Kenapa kritis**: `calculateFinancialSummary` sendiri set `totalDepreciation = 0`
dan `netProfit`-nya BELUM dikurangi depresiasi (lihat Section 7 & 16). Halaman
laporan menambah langkah `applyDepreciationToSummary`; AI Agent HARUS melakukan
hal yang sama, kalau tidak `netProfit` overstated sebesar depresiasi periode.

Transaksinya diambil lewat `fetchPostedTransactions()`
(`src/lib/api/server/postedTransactions.ts`): JOIN penuh (`debit_account`,
`credit_account`, `journal_lines.account`) + filter `status IS NULL OR
status = 'posted'`, seluruhnya tanpa batas jumlah. Identik dengan
`getTransactions` + `useReportData`, supaya klasifikasi double-entry & angka
match laporan.

> **Audit trail**: bug awal AI Agent (Juni 2026) — net profit tidak kurangi
> depresiasi (selisih persis = depresiasi periode). Diperbaiki + ditambah
> regression test di `aiFinancialContext.test.ts`. Lihat juga Issue terkait
> di Section 19.

### 26.4 Opsi B — Aksi Tulis (Catat & Impor)

**Mode toggle di chat panel**: "Tanya" (analitik, default) vs "Catat" (input).

**1. Catat transaksi via natural language** (`/api/ai/parse-transaction`):
- Gemini extract `name + amount + date + category_hint` (no streaming, hemat token,
  konteks keuangan TIDAK diinject — cukup teks user).
- `smartResolveTransaction()` resolve kategori + akun debit/kredit dari nama (§17.5).
- Tanggal yang tidak disebut user = hari ini di WIB (`todayWib()`).
- Fallback: `parseTransactionMessage` untuk input lengkap dan
  `parseIncompleteTransactionMessage` untuk deskripsi yang hanya kurang nominal.
- **Interaktif (needs_amount)**: kalau user menyebut transaksi tapi LUPA nominal
  (mis. "bayar listrik"), `extractTransactionFromText()` return `status:'needs_amount'`
  (nama + category_hint, amount=0) — bukan error. Endpoint balas `{status:'needs_amount',
  pending, message:"Oke, *X*. Berapa nominalnya?"}`. Frontend simpan `pendingTx` lalu
  pesan berikutnya (mis. "500rb") digabung jadi `"<nama> 500rb"` + bawa `category_hint`
  ke parse ulang. `pendingTx` di-reset saat reset/ganti mode. Lihat Section 26.6.
- UI: `DraftCard` (nama, nominal, kategori, Dr/Cr, tanggal) → Simpan/Batal →
  `POST /api/transactions` → fire `transaction-saved`. Statusnya posted, atau draft bila
  ada akun yang belum ketemu (`journalFields()`, sama untuk impor file dan struk).
- Hanya `business_manager`/`both` (investor read-only, dicek di endpoint).

**2. Impor XLS/CSV via lampiran chat**:
- Mode Catat → tombol Paperclip → pilih `.xlsx/.xls/.csv`.
- Parse **client-side** (`parseExcelFile` + `validateRowsSmart` +
  `smartResolveTransaction`) — engine sama dgn halaman Import. Baris yang
  nominalnya tidak terbaca di-skip. Yang akunnya belum lengkap masuk sebagai draft.
- Tanggal dibaca `parseImportDate()`. Yang bisa dibaca dua arah (05/01/2026) dianggap
  bulan dulu seperti file Airbnb, sedangkan halaman Import menganggapnya hari dulu
  (Issue #60).
- Nominal dibaca `parseImportAmount()` dan huruf CSV dibaca `decodeImportText()`, sama
  dengan halaman Import (Issue #61, #67).
- UI: `ImportPreviewCard` (siap/total/error) → konfirmasi → `createTransactionsBulk`.
  Batas baris dan impor yang gagal di tengah mengikuti §23.1 Import Batch History (Issue #65).

**3. Smart Import AI-assist** (`/api/ai/smart-import-assist`):
- Di `TransactionImportModal` tab Smart Import: setelah rule-based resolve,
  baris `confidence: 'low'` (max 50) dikirim batch ke Gemini untuk klasifikasi
  kategori → akunnya mengikuti kategori itu (`resolveForCategory()`) → confidence naik low→medium, `resolve_source='ai_assist'`,
  badge "AI" di tabel preview.
- AI tidak tersedia → endpoint return suggestions kosong, hasil rule-based dipakai.

### 26.5 Telegram (Tersambung)

Bot Telegram (`src/lib/telegram/`) kini memakai AXION Agent, reuse logic yang
sama dgn chat web (non-streaming karena Telegram tidak mendukung SSE):

**1. Input transaksi (teks biasa)** — `handleTransactionMessage`:
- Upgrade dari regex murni ke `extractTransactionFromText()` (shared helper di
  `src/lib/ai/parseTransaction.ts`): provider chain Gemini→Groq → fallback regex.
- Kategori final di-resolve via `smartResolveTransaction`, lalu konfirmasi
  pending (alur lama tetap: balas YA/TIDAK, koreksi OPEX/VAR). Yang disimpan memakai
  kategori hasil konfirmasi itu, lewat `resolveForCategory()` (Issue #62).
- Tanggal transaksi dan kata waktu ("hari ini", "bulan ini") dihitung di WIB untuk
  semua bisnis (`todayWib()`, `startOfTodayWib()`).

**2. Analitik (`/tanya <pertanyaan>`, alias `/ask`)** — `handleTanyaCommand`:
- Reuse `buildFinancialContext` + `CHAT_SYSTEM_PROMPT` + `generateText`
  (provider chain). Transaksi lewat `fetchPostedTransactions()` + accounts (sama dgn /api/ai/chat).
- `toTelegramMarkdown()` konversi `**bold**` (web) → Telegram legacy Markdown,
  dikirim tanpa parse_mode untuk hindari error parsing karakter spesial.

**3. Foto struk** — `handlePhotoMessage`, `handleOcrCallback`:
- Dibaca `scanReceipt()`, lalu ditampilkan sebagai draft dengan tombol Simpan dan Batal.
- Akunnya dipilih dari nama toko, dengan kategori OPEX sebagai petunjuk.
- Hanya draft terakhir yang menunggu. Tombol di draft lama meminta fotonya dikirim ulang.

**Satu pesan, satu transaksi** (Issue #64). `transactionIdFor()` menghitung id transaksi dari
chat, nomor, dan waktu kirim pesan asalnya. Id itu ikut di `pending_transaction` dan di tombol
struk (`ocr:save:<id>`), lalu dipakai saat menyimpan:

| Keadaan | Yang dilakukan bot |
|---------|--------------------|
| Penyimpanan galat, tapi id-nya sudah ada di `transactions` | Dibalas "tersimpan" |
| Penyimpanan galat, dan id-nya belum ada | Pending dibiarkan, user diminta mengulang "YA" atau Simpan |
| "ya" tanpa pending yang berlaku | Diminta mengecek `lihat transaksi hari ini` sebelum mencatat ulang |
| Tombol yang draftnya bukan pending sekarang | "Sudah tersimpan" bila id-nya ada, selain itu "tidak berlaku" |
| Pesan yang diedit, dan id-nya sudah ada | Editannya tidak dicatat, user diarahkan ke aplikasi |

Pending dikosongkan setelah balasan terkirim, dan hanya bila `pending_expires_at` masih sama
dengan yang tadi dibaca. Transaksi baru yang masuk di antaranya tidak ikut terhapus.

**Shared helper** `extractTransactionFromText()` dipakai web (`/api/ai/parse-transaction`)
DAN Telegram — satu sumber kebenaran untuk ekstraksi transaksi natural language.

**Interaktif di Telegram**: kalau extract balik `status:'needs_amount'`, bot simpan
`pending_transaction = {_type:'needs_amount', name, category}` (TTL 5 menit) lalu balas
"Oke, *X*. Berapa nominalnya?". Pesan angka berikutnya digabung `"<name> <angka>"` dan
di-extract ulang dengan `category` dibawa sbg hint — konsisten dgn flow web.

### 26.6 Interaktif: AI tanya nominal kalau user lupa

Tujuan: chat tidak buntu saat user mengetik transaksi tanpa nominal. Flow lintas web
& Telegram, satu sumber kebenaran di `extractTransactionFromText()`:

1. Prompt parser (`PARSE_SYSTEM_PROMPT`) izinkan `"amount": null` — AI WAJIB tetap return
   `name` + `category_hint` walau nominal tak disebut, JANGAN mengarang.
2. Helper return tiga keadaan: `'complete'` (nama+nominal valid), `'needs_amount'`
   (nama ada, amount=0), atau `null` (nama pun tak terbaca → tetap error generik).
3. Caller (web `pendingTx` / Telegram `pending_transaction`) menyimpan nama+hint; web
   juga membawa tanggal yang sudah terdeteksi. Jawaban nominal berikutnya digabung tanpa
   meminta user mengetik ulang deskripsi.
4. `category_hint` dibawa ke `smartResolveTransaction` di turn kedua supaya klasifikasi
   yang sudah dikenali di turn pertama tidak hilang.

Catatan: regex fallback lengkap (`parseTransactionMessage`) hanya cocok bila nominal
terdeteksi. Untuk deskripsi transaksi yang jelas tanpa nominal, fallback
`parseIncompleteTransactionMessage` tetap dapat menghasilkan `needs_amount` saat seluruh
provider AI tidak tersedia.

### 26.7 Channel Import Agent (halaman `/agent`)

Halaman terpisah `/agent` (`app/(dashboard)/agent/page.tsx`) — bukan chatbot, tapi
importer revenue per-channel. User pilih channel + upload CSV → `POST
/api/agent/import-csv` stream progress via SSE → transaksi `posted` langsung masuk.
Parser **deterministik** (tanpa LLM); akun dicocokkan oleh `accountResolver.ts`.

**Channel yang didukung:**

| Channel | Parser | Jurnal per unit | Catatan |
|---------|--------|-----------------|---------|
| `airbnb` | `airbnbParser.ts` | 3-baris **per booking**: Dr Bank (paidout) + Dr Komisi Platform (service fee) / Cr Pendapatan Sewa (gross) | Net settlement (`Paid out`) tersedia di CSV |
| `tiktok_tokopedia` | `tiktokTokopediaParser.ts` | 2-baris **per order**: Dr Kas/Bank / Cr Pendapatan Penjualan (= Σ SKU Subtotal After Discount) | TikTok Shop & Tokopedia berbagi satu ekspor Seller Center (merger); dibedakan kolom `Purchase Channel` |

**Nuansa TikTok/Tokopedia (penting):**
- **1 order = banyak baris (1 baris per SKU).** Kolom level-order (`Order Amount`,
  ongkir, fee) BERULANG identik di tiap baris → parser dedupe per `Order ID`. Revenue
  = **Σ `SKU Subtotal After Discount`** semua SKU; multi-SKU digabung jadi **satu**
  transaksi (rincian SKU disimpan di `meta.line_items`).
- **Bukan settlement.** Ekspor ini order kotor — komisi platform & ongkir yang
  disubsidi platform TIDAK ada/bukan uang seller. Maka pendapatan = subtotal net
  saja; ongkir/diskon/fee disimpan di `meta` untuk audit, **tidak** jadi baris jurnal
  (mencegah pendapatan palsu).
- **Tanggal** = `Paid Time` (cash basis), fallback `Created Time`, lalu hari ini di WIB.
- **Filter** = hanya `Order Status = Selesai`; non-selesai (Dibatalkan/refund) dilewati.
  `SKU ID` (numerik) dipakai sebagai identitas produk yang stabil — `Seller SKU`
  berubah antar periode untuk produk yang sama.
- **Idempotency** = sebelum insert, route query Order ID yang sudah ada
  (`meta->>import_source = 'tiktok_tokopedia_csv'`, `meta->>order_id`) → duplikat
  dilewati. Daftarnya diambil lengkap lewat `fetchAllRows()`; kalau gagal, impor
  dibatalkan, bukan dilanjutkan tanpa cek. (Importer Airbnb belum punya proteksi ini.)
- **Quirk file** ditangani parser: BOM UTF-8, trailing TAB di sel, field ber-kutip
  multi-baris (alamat). Hurufnya dibaca `decodeImportText()`, jadi file yang disimpan
  ulang di Excel tetap terbaca (Issue #67).

Insert via RPC atomik `create_multi_line_transaction` (migr 082) — balance check,
RLS, period-lock, account-ownership divalidasi di server. Account resolver memilih
revenue (4100/4000 atau `default_category=EARN`) + Kas/Bank (`findCashAccount`: hanya
akun `isCashAccount` aktif, urut kode 1200/1100 → nama bank → nama kas); bila salah satunya
tidak ada, impor berhenti dengan event `error` yang menyebut akun yang kurang.

Aliran SSE ditutup di satu tempat, yaitu blok `finally` di route. Jangan menutupnya di
cabang lain: penutupan kedua melempar error dan membuang event yang belum terkirim
(Issue #60).

**Instruksi tambahan (opsional) — `instructionInterpreter.ts`:**
Field teks bebas di UI (khusus channel marketplace) diterjemahkan LLM (**Gemini
Vertex**, `generateTextGeminiVertex`) menjadi `ImportInstructionConfig`. PENTING:
instruksi HANYA mengatur **perilaku impor**, TIDAK PERNAH mengubah perhitungan
angka (nominal tetap deterministik dari parser). Bila Vertex tak tersedia →
fallback rule-based, impor tetap jalan. Config yang didukung:
- `status`: `posted` (default) / `draft` — "jadikan draft" / "review dulu".
- `debitMode`: `bank` (default) / `receivable` — bila user menyebut dana **belum
  cair / masih di saldo marketplace / catat sebagai piutang**, sisi debit memakai
  akun **Piutang Usaha** (`resolveReceivableAccount`: flag `is_trade_receivable` →
  kode 1130/1140 → keyword) alih-alih Kas/Bank. Jurnal jadi **Dr Piutang Usaha · Cr
  Pendapatan**; dana dilunasi ke bank nanti via fitur pelunasan piutang (Section
  14.2) saat impor laporan pencairan. Bila akun piutang tak ada → fallback Bank +
  warning. (Mencerminkan realita: order "Selesai" ≠ kas sudah masuk rekening —
  marketplace menahan dana di saldo penjual lalu mencairkan batch.)
- `channelFilter`: `tiktok` / `tokopedia` — impor satu channel saja.
- `dateFrom`/`dateTo`: filter rentang tanggal (mis. "hanya bulan Mei").
- `bankAccountHint`: kata kunci akun kas/bank tertentu (mis. "pakai BCA").
`debit_mode` disimpan di `meta` tiap transaksi untuk audit.

---

### 26.8 Fitur GCP Cloud SQL yang Dicabut (19 Agustus 2026)

Instance Cloud SQL GCP `axion-agents` **dihapus 10 Agustus 2026** untuk menolkan tagihan
(tier N-8 mulai ~Rp7jt/bulan setelah Free Trial berakhir, dan credit GenAI Rp17,8jt hanya
menanggung Vertex/Gemini — bukan database). Kode yang bergantung padanya sempat dipertahankan
sembilan hari untuk kemungkinan rebuild; per 19 Agustus keputusannya **permanen**, jadi
kodenya dicabut daripada menyisakan jalur yang selalu gagal.

| Dicabut | Isinya |
|---------|--------|
| Tool `run_olap_analytics` | Query agregasi (GROUP BY) atas replika `olap_transactions` — tren waktu, ranking, pivot. Penggantinya `get_financial_summary` / `query_transactions` yang membaca data live Supabase |
| Tool `recall_memory` | Pencarian semantik memori percakapan lampau (vector 768d, `text-embedding-004`) |
| `src/lib/gcpSync.ts` + `/api/cron/sync-olap` + `/api/admin/gcp/sync` | Sync harian & manual Supabase → replika `olap_*` |
| `src/lib/ai/semanticMemory.ts` | `embedText` / `searchMemories` / `ingestVaultMemory` / `ingestSessionSummary` / `deleteSessionMemories` |
| `/api/test-gcp` | Endpoint uji koneksi |
| Tabel `agent_memories` + lima tabel `olap_*` di `gcpSchema.ts` | DDL bootstrap |
| Tombol "Sinkronkan Data Bisnis" di Settings | Kartu GCP kini superadmin-only (tinggal bootstrap skema knowledge base) |

**Tidak ada data yang hilang.** Isi memori agent (Memory Vault + riwayat chat) selalu
berada di Supabase `agent_memories` sebagai primary store; yang lenyap bersama instance hanya
**embedding** dan ringkasan sesi — dua-duanya turunan yang bisa dibangkitkan ulang. Replika
`olap_*` seluruhnya turunan `transactions` Supabase.

**Yang TETAP ada:** `search_knowledge_base` + `/api/ai/upload-knowledge` masih menulis/membaca
`business_knowledge_embeddings` lewat `src/lib/gcp.ts`. Fitur ini **inert sejak 10 Agustus**
(tak ada instance untuk dihubungi) tapi sengaja tidak ikut dicabut — ia fitur produk
tersendiri (unggah file ke agent), bukan bagian OLAP/semantic memory. Circuit breaker di
`gcp.ts` membuatnya gagal instan (0 ms) alih-alih menggantung sampai hard-kill 60 detik
Vercel.

---

### 26.9 Siklus Hidup Token Instagram (29 Agustus 2026)

Long-lived token Instagram berumur **60 hari** dan Meta tidak memperpanjangnya sendiri.
Sampai 29 Agustus 2026 tidak ada mekanisme refresh di kode sama sekali, sehingga token
Telcantik & elvéa yang dibuat 12 Juni **mati 11 Agustus** dan tidak ada yang menyadarinya
selama 17 hari.

**Kenapa senyap.** Webhook DM tidak memakai token, jadi gejalanya nyaris tak terlihat:
pesan tetap masuk dan lead tetap terbentuk. Yang mati hanya panggilan Graph API —
`getInstagramSenderName()` gagal lalu nama lead jatuh ke fallback `@<IGSID>`, dan
`sendInstagramMessage()` gagal sehingga auto-send diam-diam berubah jadi draft. Card di tab
Integrasi pun tetap hijau "Terhubung" karena tidak pernah membaca `token_expires_at`.
Bukti di data: username asli terakhir ter-resolve 11 Agustus 10:08 UTC — ±8 jam sebelum
token kedaluwarsa — dan 34 lead sesudahnya bernama numerik semua.

| Lapisan | Berkas | Perilaku |
|---------|--------|----------|
| Refresh otomatis | `src/lib/instagram/token.ts` | `getFreshToken()` memperpanjang token saat sisa umur < 10 hari, lalu menyimpannya. Dipanggil di jalur webhook — satu-satunya jalur yang rutin jalan |
| Endpoint refresh | `src/lib/instagram/oauth.ts` | `refreshLongLivedToken()` → `ig_refresh_token`. Syarat Meta: token masih hidup & berumur ≥ 24 jam |
| Status di UI | `ChannelIntegration.tsx` | Badge jadi "Segera kedaluwarsa" (< 14 hari) / "Token kedaluwarsa" (≤ 0), plus banner penjelas |
| Sambung ulang | `ChannelIntegration.tsx` | Tombol "Sambungkan ulang" selalu tersedia saat terhubung |
| Backfill nama | `app/api/leads/backfill-names/route.ts` | Resolve ulang lead bernama `@<angka>`, maks 100 per panggilan. Tombolnya berdiri sendiri di card (bukan di dalam banner peringatan) — nama numerik justru baru bisa diperbaiki SETELAH token sehat |

**Reconnect harus merge, bukan menimpa.** `channel_integrations.config` menampung token
*dan* setelan non-token — saat ini `ai_tier`. Callback OAuth dulu menimpa `config`
bulat-bulat dengan hasil `buildTokenConfig()`, sehingga reconnect **menghapus tier Pro**
tanpa pemberitahuan (terjadi sungguhan pada Telcantik, 29 Agustus 2026). Callback dan
`getFreshToken()` kini sama-sama mengoper `config` lama sebagai `extra`.

**Disconnect bukan jalan untuk reconnect.** `DELETE /api/integrations/[id]` menyetel
`is_active = false`, dan `findActiveIntegration()` menyaring tepat di kolom itu — selama
jeda tersebut **setiap DM yang masuk hilang total**, tidak tersimpan sebagai lead maupun
pesan. Sambungkan ulang langsung lewat `/api/integrations/instagram/auth`.

**Sisa risiko.** Refresh menumpang webhook, jadi akun yang tidak menerima DM sama sekali
selama 50 hari tetap bisa kedaluwarsa. Badge + banner adalah jaring pengaman untuk kasus
itu; cron harian belum dibuat.

### 26.10 Batas Pemakaian (Rate Limit) — migr 157

Sebelum 17 Desember 2026 tidak ada batas sama sekali: bot bisa membanjiri kalender owner
dengan booking palsu, dan satu akun bisa memanggil AI berbayar terus-menerus.

| Jalur | Batas | Dihitung per |
|-------|-------|--------------|
| Tanya jawab AI: `/api/ai/chat`, `/api/ai/agent-query`, `/api/agent/chat`, `/tanya` | 15/menit, 200/hari | user |
| Catat & impor lewat AI: `parse-transaction`, `parse-import`, `map-columns`, `smart-import-assist`, `upload-knowledge`, instruksi tambahan impor CSV, teks transaksi Telegram | 30/menit, 500/hari | user |
| OCR: `/api/ocr/scan`, `/api/bank-statements/parse`, foto struk Telegram | 20/menit, 200/hari | user |
| Balasan AI otomatis ke pelanggan (WhatsApp, Instagram, webhook inbound) | 40/10 menit, 200/hari | lead |
| `/api/public/booking-inquiry` | 10/10 menit, dan 20/jam | IP, dan bisnis |
| `/api/public/events/register` | 60/10 menit | IP |

Angkanya ada di `src/lib/api/server/rateLimit.ts` dan sengaja minimal dua kali puncak
pemakaian nyata (56 pesan AI/hari per user, 19 pesan/10 menit per lead, 1 inquiry/jam per
bisnis). Batas event dibuat longgar karena satu WiFi kampus atau venue tampil sebagai satu IP.

**Yang terjadi saat batas terlampaui:**
- Route HTTP membalas 429 + `Retry-After` dengan pesan "Terlalu banyak permintaan. Coba lagi
  dalam …". Chat, OCR, dan form event menampilkannya apa adanya; bot Telegram membalas pesan
  yang sama. Pemetaan kolom dan klasifikasi impor kembali ke aturan biasa tanpa AI.
- Pesan pelanggan **tetap tersimpan** di inbox; hanya balasan AI-nya yang berhenti sementara.
- Widget booking tetap membuka WhatsApp; hanya catatan booking tentatifnya yang tidak dibuat.

**Cara menghitung.** RPC `hit_rate_limit(key, detik)` menambah penghitung di tabel `rate_limits`
secara atomik. Disimpan di Postgres karena function Vercel jalan di banyak instance yang tidak
saling tahu. Hanya `service_role` yang boleh memanggilnya. Baris kedaluwarsa dibuang di setiap
panggilan, jadi IP pengunjung tidak tersimpan lama. Kalau penghitungnya sendiri gagal,
permintaan **diloloskan** dan errornya masuk log.

**Batas kemampuannya.** Ini menahan banjir, bukan bot yang berganti-ganti IP: satu event hanya
punya belasan slot, jadi pengisian palsu tetap mungkin di bawah batas. Kalau itu terjadi,
jawabannya captcha (mis. Turnstile) atau OTP. Batasnya juga per akun, bukan total tagihan;
penahan totalnya tetap budget alert GCP.

---

## 27. Katalog Produk/Jasa (Catalog Items)

Master data terpusat per bisnis untuk daftar produk/jasa yang dijual. Dipakai
sebagai sumber **picker** saat entry transaksi pendapatan, mengisi nominal,
deskripsi, dan akun pendapatan otomatis. Item **produk** juga bisa menyimpan SKU
dan stok kuantitas opt-in (`track_stock`, lihat blok "Stok & SKU di halaman
Katalog" di bawah + §27.4).

**Migrasi 099 — tabel `catalog_items`:**

| Kolom | Tipe | Catatan |
|-------|------|---------|
| `name` | TEXT | **TIDAK unik** sejak migr 121 — varian sah bernama sama (mis. "Castor Oil" L & S) |
| `item_type` | TEXT | `'product'` \| `'service'` |
| `default_price` | NUMERIC ≥ 0 | harga jual default |
| `unit` | TEXT NULL | satuan (pcs, jam, malam) |
| `revenue_account_id` | UUID FK→accounts (ON DELETE SET NULL) | akun pendapatan default; dikredit saat dijual |
| `sku` | TEXT NULL | kode item (produk saja), **identitas unik item** sejak migr 121: UNIQUE per bisnis (case-insensitive + trim, abaikan NULL/string kosong, `deleted_at IS NULL`). Opsional — item tanpa SKU tidak saling bentrok. Auto-match import TikTok/Tokopedia masih fase berikutnya |
| `is_active` | BOOLEAN | nonaktif = tidak muncul di picker |

- **RLS**: SELECT semua anggota bisnis (investor read-only); INSERT/UPDATE/DELETE
  hanya `business_manager`/`both`/`superadmin` — sama pola `business_contacts`.
- **Soft-delete**: `deleteCatalogItem` set `deleted_at` (bukan hard-delete) agar
  histori transaksi tidak terganggu. Trigger audit (`log_audit_trail`) + `updated_by`.
- **API**: `src/lib/api/catalog.ts` — client-side Supabase (RLS enforced), join
  `revenue_account`. **Tidak ada route handler** (tidak butuh, semua via RLS).

**Halaman `/catalog`** (`app/(dashboard)/catalog/page.tsx`, menu sidebar manager-only,
ikon `PackageOpen`): grid kartu item + CRUD via `CatalogItemForm`. Dropdown akun
pendapatan difilter `account_type === 'REVENUE' && is_active`.

**Picker — `CatalogItemPicker.tsx`** (grid kotak-kotak item), 2 mode + prop `allowCreate`:

| Mode | Dipakai di | Perilaku |
|------|-----------|----------|
| `single` | `QuickTransactionForm` (REVENUE) | Muncul saat akun **REVENUE** dipilih (`isRevenueSelected`). Klik 1 item → isi `amount` + `name`; bila item punya `revenue_account_id` beda, pindah `selectedAccountId` ke akun itu. |
| `single` + `allowCreate` | `QuickTransactionForm` (inventory) & `TransactionForm` (debit = persediaan) | Alur **VAR→stok**: muncul saat akun persediaan dipilih (`isInventoryAccount`). Klik item → HANYA set `meta.catalog_item {id, name}` (chip) — amount/akun TIDAK disentuh (harga beli ≠ `default_price` jual). `allowCreate`: teks pencarian tanpa exact match memunculkan tombol "Buat item …" → `createCatalogItem` inline (`product`, harga 0). |
| `multi` | `MultiLineJournalForm` | Tombol "Tambah dari Katalog" muncul saat `category === 'EARN'`. Keranjang qty per item → "Terapkan" generate baris jurnal. |

**Chip katalog & icon lampiran di list transaksi (`TransactionList`).** Kolom
Description merender `meta.catalog_item.name` sebagai chip indigo di depan teks
deskripsi (murni visual — teks deskripsi tidak diubah), plus icon `FileText` abu-abu
bila transaksi punya `meta.attachments`/`meta.attachment`. `TransactionDetailModal`
sudah lebih dulu menampilkan chip yang sama.

**Nama katalog di-resolve saat baca, bukan snapshot (24 Agt 2026).** `meta.catalog_item`
tetap disimpan sebagai `{ id, name }`, tapi hanya `id` yang jadi sumber kebenaran —
`name` cuma label tampilan. Sebelumnya nama itu dibekukan saat entry, jadi rename item
di Katalog (kasus nyata: "Bitcoin" → "BTC") menghasilkan DUA nama untuk satu item yang
sama: transaksi lama tetap "Bitcoin", transaksi baru "BTC". Perbaikannya
`resolveCatalogNames()` di `src/lib/api/transactions.ts`, dipanggil oleh ketiga jalur
baca (`getTransactions`, `getTransactionsPaginated`; `getTransactionsByDateRange` dihapus 11 Des 2026):
kumpulkan id unik dari `meta.catalog_item`, satu query `catalog_items(id, name)`, lalu
timpa `name` di memori. **Baris `transactions` TIDAK ditulis ulang** — sengaja, supaya
rename tidak memicu ribuan UPDATE ledger plus banjir `audit_log` (bandingkan migr 119
yang harus mematikan trigger untuk hal serupa). Item yang sudah di-soft-delete ikut
di-resolve (tanpa filter `deleted_at`) agar histori tidak kehilangan label; id yang
tidak ditemukan atau query gagal → snapshot lama dipakai apa adanya (best-effort, tidak
pernah melempar). Cache TanStack Query bertahan 5 menit, jadi `CatalogPanel` meng-invalidate
`['transactions']` + `['transactions-paginated']` saat — dan hanya saat — nama berubah.
Konsumen lain otomatis ikut benar karena semua lewat ketiga fungsi itu; Asset Console
memang sudah kebal sejak awal (agregasinya berbasis `meta.catalog_item.id`).
Yang MASIH snapshot: `meta.cogs_items[].name` (rincian HPP POS, migr 134) — belum
di-resolve karena butuh rebuild array JSONB, dan nilainya memang rekaman harga pokok
saat transaksi, bukan sekadar label.

**Filter pseudo-kategori `STOCK` (16 Jul 2026).** Dropdown filter kategori di
`TransactionList` punya opsi **Stock** (di samping `SETTLE`) untuk menyaring hanya
transaksi stok — sebelumnya stok cuma bisa difilter lewat VAR (tercampur HPP).
Server-side di `getTransactionsPaginated`: `category=STOCK` → `eq('category','VAR')`
+ **INNER join** `debit_account` (`!inner` — wajib, default PostgREST LEFT join tidak
menyaring parent) + kondisi mirror `isInventoryAccount()` (`account_type=ASSET` AND
(`default_category=VAR` OR nama ilike persediaan/inventory/stok/barang/bahan)).
Tab Unsettled memfilter client-side via `isStockTransaction()`. Badge STOCK di
`TransactionList`/`TransactionDetailModal` kini juga memakai `isStockTransaction()`
dari `inventoryHelper` (sebelumnya copy lokal berbasis kode 13xx/nama — diverifikasi
ekuivalen di data real: 52 vs 52 transaksi, 0 divergensi) → badge, filter, form
picker, dan backfill migr 119 berbagi SATU definisi.

**Migrasi 119 — backfill link katalog transaksi stok lama.** Semua transaksi VAR
ber-debit akun persediaan (definisi `isInventoryAccount`) tanpa `meta.catalog_item`
di-backfill: nama bersih = deskripsi dipotong pada kurung buka pertama
("Yamaha NMAX (dibayar dari …)" → "Yamaha NMAX") → insert `catalog_items`
(`ON CONFLICT` unique name per bisnis DO NOTHING) → update `meta.catalog_item`.
Trigger user tabel `transactions` dimatikan sementara selama UPDATE (jaga
`updated_at`/`updated_by` — `auth.uid()` NULL di konteks migrasi — dan hindari
banjir `audit_log`). Hasil apply 16 Jul 2026: 11 item terbentuk, 50/50 transaksi ter-link.

**Generasi jurnal multi-line dari katalog** (`applyCatalogLines`):
- 1 baris **Debit** penampung (akun kas/bank/piutang **kosong** — user pilih sendiri,
  karena marketplace bisa Piutang bukan kas), `debit_amount` = Σ semua item.
- 1 baris **Credit** per item ke `revenue_account_id`-nya, `credit_amount` = qty ×
  harga, deskripsi = nama item (`×qty` bila > 1).
- Deskripsi transaksi auto-terisi bila masih kosong (nama item / "N item dari katalog").

**Stok & SKU di halaman Katalog (18 Jul 2026, migr 120).** Manajemen stok kuantitas
kini bisa dilakukan langsung dari tab Katalog (`CatalogPanel`) — khusus item
`item_type='product'` (jasa tidak tersentuh; submit form membersihkan sku/stok
untuk jasa):
- **Form item** (`CatalogItemForm`): field `SKU` (opsional, unik per bisnis —
  dicek client-side lewat `existingSkus` + dijaga unique index DB migr 121) + toggle
  `Lacak stok` (`track_stock`) + input `Jumlah stok`. Edit angka stok di form =
  **koreksi manual** (hint ditampilkan); barang masuk rutin lewat aksi Tambah Stok.
  **Nama TIDAK divalidasi unik** (migr 121) — prop `existingNames` dihapus.
- **Tampilan kartu/list**: SKU jadi **chip mono abu di KIRI nama** (identitas item
  dibaca lebih dulu); sisa stok tetap baris kecil di bawah harga (`Stok: N unit`,
  merah "Stok habis" bila 0).
- **Riwayat Stok** (`StockLogPanel`, aside kanan hub POS di bawah Concierge Agent,
  hanya `variant='pos'`): daftar perubahan stok terbaru — nama item, delta
  (+hijau / −merah), `dari → ke`, pelaku, waktu. **Sumber perubahan** (migr 123):
  RPC stok men-set GUC transaksi-lokal `app.audit_source` sebelum UPDATE dan
  `log_audit_trail()` menyalinnya ke `metadata.source` — `pos_sale` (checkout
  kasir, tampil chip netral "Penjualan"), `stock_add` (aksi Tambah Stok);
  jalur form edit tidak men-set apa-apa → NULL → tanpa chip. Backfill: 2 baris
  pengurangan lama ditandai `pos_sale` (diverifikasi keduanya dari checkout). **Tanpa tabel log baru** —
  dibaca dari `audit_trail_with_users` via `getStockLogs()` (trigger audit di
  `catalog_items` aktif sejak migr 099), jadi riwayat lama ikut terbaca dan
  SEMUA sumber tercakup: tambah stok manual, checkout POS, koreksi form.
  Baris non-stok difilter di client (PostgREST tak bisa bandingkan 2 kolom
  JSONB) — query mengambil `limit × 10` lalu dipotong. `CatalogPanel` memanggil
  `onStockChanged` → `HubPage` menaikkan `refreshKey` → panel memuat ulang.
  **Prasyarat migr 122**: `log_audit_trail()` dulu meng-hardcode daftar tabel
  saat mengambil `business_id`, sehingga `catalog_items` (dan tabel pasca-migr
  004 lain) selalu `metadata.business_id = NULL` → panel tampak kosong padahal
  audit ada. Migr 122 mengambilnya generik dari snapshot row + backfill.
- **Concierge Agent bisa di-collapse** (judul = tombol, chevron di kanan,
  preferensi disimpan di `localStorage` key `katalis_ai_knowledge_collapsed`)
  supaya Riwayat Stok di bawahnya lebih leluasa terlihat.
- **Aksi cepat "Tambah Stok"** (ikon `PackagePlus` di hover action, manager-only):
  modal jumlah barang masuk → RPC **`increment_catalog_stock(p_item_id, p_qty)`**
  (migr 120, SECURITY DEFINER) — penambahan **atomik** (aman terhadap race dengan
  checkout kasir yang mengurangi stok). Guard lebih ketat dari decrement:
  `is_business_manager(business_id)` (decrement cukup member via
  `get_my_business_ids` karena dipanggil alur checkout). `p_qty <= 0` → exception;
  item tak memenuhi guard → return NULL → caller tampilkan error ramah.

> Channel penjualan (`sales_channel`) tetap **field terpisah** di transaksi — satu item
> katalog bisa dijual di banyak channel (lihat [[project_axion_agent_channels]]).
> **Fase berikutnya** (belum): auto-match `sku` dengan import TikTok/Tokopedia,
> laporan penjualan per-item; jembatan stok qty ↔ nilai persediaan ledger
> (auto-HPP per penjualan POS) masih DEFERRED.

### 27.4 POS Cashier (Mode Kasir)

Kasir cepat untuk bisnis produk/dagang, hidup di tab **Cashier** hub `/point-of-sales`
(`HubPage variant="pos"`). Tombol "Buka Mode Kasir" membuka **overlay full-screen**
(`CashierScreen`, `fixed inset-0`, tanpa sidebar) — grid produk dari katalog di kiri,
keranjang di kanan. Manager-only (`isManagerRole`).

**Migrasi 112 — POS Cashier:**

| Perubahan | Catatan |
|-----------|---------|
| `catalog_items.track_stock` BOOLEAN default FALSE | opt-in; item lama/jasa tak terpengaruh |
| `catalog_items.stock_qty` NUMERIC ≥ 0 default 0 | hanya relevan bila `track_stock=true` |
| `businesses.qris_image_url` TEXT | foto QRIS statis (Cloudinary) untuk pembayaran |
| RPC `decrement_catalog_stock(p_item_id, p_qty)` | SECURITY DEFINER; kurangi stok aman (guard `track_stock` + `get_my_business_ids`), `GREATEST(0, …)`; item tak-dilacak → return NULL (diabaikan) |

**Migrasi 134 — jembatan stok ke ledger:**

| Perubahan | Catatan |
|-----------|---------|
| `catalog_items.cost_price` NUMERIC(15,2) ≥ 0 default 0 | harga pokok per satuan (standard cost, input manual). 0 = HPP tidak dijurnal otomatis. Tidak di-backfill — buku lama tak berubah |

**Checkout = transaksi EARN multi-line, langsung lunas (`status: 'posted'`).** Dirakit
di `useCashier.checkout()`:
- **Kredit** pendapatan **di-grup per `revenue_account_id`** tiap item (beberapa item
  bisa berbagi akun). Fallback ke akun REVENUE default (prefer kode `4100`) bila item
  tak punya `revenue_account_id`.
- **Debit** Kas/Bank sesuai metode bayar — **otomatis** (`resolveCashAccount`): dari
  akun aktif yang lolos `isCashAccount`, **Tunai → Kas `1100`**, **QRIS → Bank `1200`**
  (`DEFAULT_CASH_CODE`/`DEFAULT_BANK_CODE`), fallback ke akun kas pertama. Kasir tidak memilih akun.
- Total = Σ(harga × qty). **MVP tanpa PPN.**
- **Tanggal** = hari ini di jam pengguna (`todayLocal()`), sama untuk penjualan dan jurnal HPP-nya.
- Disimpan via `createMultiLineTransaction` (engine multi-line existing, RPC
  `create_multi_line_transaction`). `meta` mencatat `source: 'pos_cashier'`,
  `payment_method`, dan `pos_items[]` (audit per-item).

**Efek samping checkout (best-effort, tidak membatalkan transaksi yang sudah tercatat):**
1. **Customer → kontak**: bila nama diisi, `saveContactFromTransaction(..., 'customer', …)`
   meng-create kontak tipe `customer` (idempoten — abaikan bila sudah ada). Customer
   di-wire ke kelola kontak via **nama** (konsisten dengan `getContactTransactions`
   yang mencocokkan by `contactName`, bukan `contact_id`).
2. **Stok**: untuk tiap item `track_stock=true`, panggil `decrementStock` (RPC di atas).
   Kegagalan stok hanya di-`console.error`, penjualan tetap sah.
3. **Jurnal HPP** (migr 134): bila `planCogsPosting()` menghasilkan rencana, simpan
   transaksi **VAR terpisah** Dr HPP / Cr Persediaan bertanggal sama, tertaut lewat
   `meta.cogs_of_transaction_id`. Butuh tiga gerbang sekaligus — bisnis punya akun
   Persediaan, ada akun beban sah penampung HPP, dan item ber-`track_stock` dengan
   `cost_price > 0`. Gagal → `checkout()` mengembalikan `cogsWarning` (toast peringatan),
   penjualan tetap sah. **Detail lengkap & alasan tiap gerbang: §13.5.**

**Pembayaran (`PaymentModal`, pakai `<Modal>` standar):**
- **Tunai**: input uang diterima (`CurrencyInputWithCalculator`) + tombol nominal cepat
  → tampilkan kembalian (uang − total). Konfirmasi aktif bila uang ≥ total.
- **QRIS**: tampilkan `businesses.qris_image_url` untuk discan. Bila kosong, manager
  upload sekali (Cloudinary unsigned preset, pola `AiKnowledgePanel`) → disimpan via
  `updateBusiness({ qris_image_url })`. **Bukan payment gateway** — konfirmasi "sudah
  bayar" manual oleh kasir.

> **DEFERRED**: PPN/pajak keluaran, opsi piutang (bon), dine-in/meja/scheduled, retur/void
> POS khusus (pakai soft-delete transaksi umum), payment gateway, stock opname, costing
> moving-average/FIFO (migr 134 memakai standard cost per item), auto-HPP di luar kasir
> (Quick Entry EARN masih lewat InventoryPicker §13.0 — hanya POS yang mengurangi stok).

---

### 27.5 Calendar Booking (Nightly Stays)

Sistem booking menginap untuk bisnis **jasa** sektor akomodasi/short-term rental, hidup di
tab **Kalender** hub `/calendar` (`HubPage variant="calendar"`). Menggantikan `KalenderStub`
lama. Manager-only (`isManagerRole`).

**Unit fisik vs catalog item — koreksi model (migr 117).** Migrasi awal (113/115) keliru
memperlakukan `catalog_items` (layanan/rate plan, mis. "Weekday Daily Rent", "Cleaning
Service") sebagai unit fisik yang dibooking. Model yang benar, sejak migr 117:
- **`business_units`** (`src/lib/api/units.ts`) = properti/kamar/villa fisik yang bisa
  dibooking. Kolom: `name`, `rate_item_id` (FK `catalog_items`, opsional — item sumber harga
  KHUSUS unit ini, per-unit bukan per-bisnis), `ical_import_url`, `is_active`, `sort_order`,
  soft-delete. RLS pola `catalog_items` (SELECT semua anggota, INSERT/UPDATE/DELETE manager).
  Dikelola via `UnitManagerModal` (tombol "Kelola unit" di toolbar kalender).
- **`catalog_items`** tetap murni layanan/rate plan (harga, akun pendapatan) — **tidak lagi
  berperan sebagai unit**. Kolom `is_bookable_unit` (migr 115) & `ical_import_url` (migr 113)
  dihapus dari tabel ini di migr 117 (pindah semantik ke `business_units`).
- **Setiap unit = kalender & occupancy sendiri.** Bisnis dengan >1 unit aktif menampilkan
  pemilih unit (`<Tabs>`) di atas board; board/KPI/kalender harga di-scope ke unit yang
  sedang dipilih (`useCalendar`/`useDailyRates` menerima `unitId`/`unit` sebagai parameter).
  Bisnis 1-unit tidak menampilkan pemilih (nama unit ditampilkan statis).
- **Backfill migr 117**: setiap bisnis sektor akomodasi otomatis dapat 1 unit default
  (nama = nama bisnis) saat migrasi; seluruh booking existing ditaut ke unit tsb via
  `unit_id`; `businesses.calendar_rate_item_id` (migr 116) dipindah jadi
  `business_units.rate_item_id` unit default tsb.

**Migrasi 113 — bookings:** tabel `bookings`. Kolom kunci: `unit_id` (FK `business_units`,
sejak migr 117 — sebelumnya `catalog_item_id`), `contact_id`+`guest_name` (tamu),
`transaction_id` (link EARN, UNIQUE), `check_in`/`check_out` DATE, `nights` **GENERATED**
(`check_out - check_in`), `price_per_night`, `total_amount`, `status`
(`tentative|confirmed|checked_in|completed|cancelled`), `payment_status` (`unpaid|paid`),
`channel` (`manual|airbnb|booking_com|website|other`), `is_external` (blok impor iCal OTA —
read-only, tak pernah di-EARN), `ical_uid` (dedup impor). **`check_in`/`check_out` NULLABLE**
(migr 118, berpasangan via CHECK): NULL = booking di **PENAMPUNGAN** (belum ada tanggal).
`businesses.ical_feed_token` = token feed .ics ekspor (per bisnis, filter `?unit=` per unit fisik).

**Kalender = READ-MODEL — booking mengalir dari 2 sumber (migr 118, Issue #33), BUKAN input di
kalender.** Kalender adalah tampilan owner/investor; grid mode Booking read-only (tak ada
"+ Booking" / klik-buat). Sumber booking:
1. **Transaksi EARN di-flag** — `AddToCalendarButton` (di `TransactionDetailModal`, EARN +
   akomodasi + posted) → `createBookingFromTransaction()`: booking **LUNAS** (`payment_status=
   'paid'`, `transaction_id` di-set, `meta.booking_id` balik-link). Karena transaksi tak punya
   tanggal menginap → masuk **penampungan** (`check_in/out` NULL). Data di-agregat: **nama,
   harga (=amount), channel**. `HoldingPanel` ("Perlu tindak lanjut") = tempat owner isi
   tanggal; setelah lengkap, `price_per_night` di-recompute dari `total_amount / nights` (total
   revenue TETAP), booking pindah ke grid. Idempoten (skip bila transaksi sudah punya booking).
2. **Widget omnichannel** `/[slug]` — calon tamu klik CTA cek ketersediaan → `POST
   /api/public/booking-inquiry` (publik, no-auth) bikin booking **TENTATIF** `channel='website'`
   dengan tanggal dari widget; masuk ke unit sumber harga. Follow-up di WhatsApp (di luar
   sistem) — owner update status manual. Best-effort (tak blokir alur WA). Dibatasi per IP
   dan per bisnis (§26.10).

**`markBookingPaid()` (`src/lib/api/bookings.ts`) — kini jalur MINOR** (booking tentatif website
yang owner konfirmasi manual jadi lunas). Merakit **transaksi EARN multi-line langsung lunas**
(`status: 'posted'`, pola identik `useCashier.checkout()`, resolver di-share via
`src/lib/accounting/salesCheckout.ts`). Guard: tolak bila `check_in/out` masih NULL (harus isi
tanggal dulu).
- **Tanggal** = hari ini di jam pengguna (`todayLocal()`), bukan tanggal check-in.
- **Debit** Kas/Bank sesuai metode (Tunai→`1100`, QRIS→`1200`), total = `total_amount`.
- **Kredit** Pendapatan = `unit.rate_item.revenue_account_id` (item sumber harga unit tsb;
  fallback prefer `4100`).
- `meta` mencatat `source: 'calendar_booking'`, `booking_id`, `payment_method`, dan
  **`unit_breakdown = { price_per_unit: price_per_night, quantity: nights, unit: 'malam' }`** —
  inilah jembatan ke "harga rata-rata per malam". `sales_channel` dipetakan dari `channel`.
- Setelah transaksi dibuat: booking di-update (`transaction_id`, `payment_status='paid'`),
  tamu di-wire ke kontak via `saveContactFromTransaction(..., 'customer')` (best-effort).
- Booking yang sudah lunas (`BookingModal` edit-only): **harga/total & channel dikunci** (revenue
  terkunci ke transaksi EARN), tapi **tanggal, tamu, catatan tetap bisa dikoreksi** (`priceLocked`
  vs `datesLocked`). Menyimpan hanya mengirim field yang tak-terkunci.
- **Yang mengunci harga = ADANYA jurnal, bukan `payment_status` (25 Agu 2026).**
  `priceLocked = is_external || payment_status==='paid' || transaction_id != null`. Booking
  yang pendapatannya diakui sebagai **piutang** (mis. payout OTA belum cair: Dr Piutang Usaha
  / Cr Short-term Rent) tetap berstatus `unpaid`, dan sebelum perbaikan ini ia ikut jalur
  auto-quote kalender harga — totalnya dihitung ulang dari rate weekday/weekend sehingga
  BERTENTANGAN dengan jurnalnya (kasus nyata: booking Airbnb Rp1.173.379 tampil Rp850.000).
  Selain itu `total` untuk booking terkunci kini dibaca dari `total_amount` apa adanya, bukan
  `nights × price_per_night` — `price_per_night` hanya turunan rata-rata yang dibulatkan,
  sedangkan `total_amount` yang benar-benar dijurnal.
- **`markBookingPaid` menolak booking yang sudah punya `transaction_id`** — cukup itu, tanpa
  menunggu `payment_status='paid'`. Sebelumnya guard-nya `paid && transaction_id`, sehingga
  booking-piutang lolos dan tombol "Tandai Lunas" akan merakit transaksi EARN KEDUA (Dr Kas /
  Cr Pendapatan) sekaligus menimpa `transaction_id` — pendapatan dobel dan tautan ke jurnal
  asli putus. Blok "Terima pembayaran" di `BookingModal` diganti keterangan yang mengarahkan
  pelunasan ke settle piutang di transaksinya.
- **"Tandai Lunas" menyimpan form dulu (Issue #29):** `handleMarkPaid` di `BookingModal`
  memanggil `onUpdate(booking.id, buildBase())` lalu `markBookingPaid(saved)` dengan booking
  hasil update — ledger mencatat persis nilai yang tampil di tombol (`nights × harga` terbaru),
  bukan snapshot booking sebelum diedit. Guard tambahan: tanggal valid, tidak bentrok, total > 0.
- **Mitigasi non-atomik `markBookingPaid` (Issue #30):** dua langkah HTTP (buat transaksi →
  tautkan ke booking) tidak atomik. Mitigasi: (1) state booking di-**re-fetch** dulu
  (`getBookingById`) — tolak yang sudah lunas dari sesi lain / sudah dihapus; (2) bila
  penautan gagal, transaksi EARN yang telanjur dibuat di-**soft-delete** (kompensasi) supaya
  retry tidak menggandakan pendapatan; bila kompensasi ikut gagal, error menyebut nama tamu
  agar owner bisa cek halaman Transaksi dulu.

**Proteksi double-booking (2 lapis, migr 115, di-scope ulang ke `unit_id` di migr 117):**
- **Client:** `findOverlappingBookings()` (dua rentang beririsan bila `aIn < bOut AND aOut > bIn`,
  exclude `cancelled` & diri sendiri) dipanggil saat form berubah (debounced); tombol simpan
  diblok bila bentrok untuk unit yang sama.
- **DB (backstop):** exclusion constraint `bookings_no_double_booking`
  (`EXCLUDE USING gist (unit_id WITH =, daterange(check_in, check_out) WITH &&)`, butuh
  extension `btree_gist`) untuk booking aktif non-eksternal — menutup race dua sesi simultan
  yang lolos cek client. Blok `is_external` dikecualikan (feed OTA sah beririsan dgn booking
  langsung, loop ekspor→impor). **Dikecualikan juga `check_in IS NULL`** (booking penampungan,
  migr 118) dan `date_estimated=true` (sisa migr 117): dua
  pasang booking hasil backfill legacy ternyata beririsan setelah ditaut ke unit fisik yang
  sama (tanggal tebakan — bukan indikasi bisnis punya >1 unit, diverifikasi 05 Jul 2026, kedua
  pasang melibatkan minimal satu sisi estimasi); begitu owner mengoreksi & menyimpan tanggal
  asli, flag `date_estimated` hilang dan constraint berlaku penuh. Pelanggaran (SQLSTATE
  `23P01`) dipetakan ke pesan ramah di `createBooking`/`updateBooking`.

**Metrik hospitality — `calculateBookingMetrics(bookings, monthCursor, unitsCount)`**
(`src/lib/calculations.ts`). Sejak kalender di-scope per-unit, caller selalu memanggil dengan
`unitsCount=1` (bookings yang di-pass sudah terfilter ke satu unit fisik). Malam & pendapatan
dikliping ke bulan aktif; `cancelled` & `is_external` diabaikan:
- **bookedNights** = Σ malam terkliping · **availableNights** = `unitsCount × hari_dalam_bulan`
- **roomRevenue** = Σ **prorata `total_amount`** per booking (`total_amount × malamTerkliping / totalMalam`),
  BUKAN `malam × price_per_night`. Karena `price_per_night` disimpan sebagai `round(total_amount / nights)`,
  mengalikannya kembali menimbulkan sisa pembulatan (mis. sewa bulanan 4.4jt / 30 malam →
  `round=146.667`, `30×146.667 = 4.400.010`). Prorata dari `total_amount` membuat booking penuh-dalam-bulan
  menyumbang total eksak (4.400.000), booking lintas bulan dibagi proporsional per malam.
- **Occupancy %** = bookedNights / availableNights · **ADR** = roomRevenue / bookedNights
- **RevPAR** = roomRevenue / availableNights (= ADR × occupancy) · **revenuePerBooking** = Σ`total_amount` / jumlah booking

Ditampilkan di `CalendarKpiStrip` dgn count-up `AnimatedNumber` (re-animasi tiap ganti bulan,
selaras KPI dashboard/PNL); kalender bulanan (`CalendarBoard`) me-render booking sebagai
span multi-malam (warna per state via `src/lib/bookingStatus.ts`). Display-state:
`external`>`cancelled`>`paid`(Lunas)>`checked_in`>`tentative`>`confirmed` — status DB `completed`
tetap valid tapi TIDAK punya indikator sendiri (di-map by payment/konfirmasinya; "Selesai" dihapus
dari legenda & dropdown karena menutupi status dibayar). Label legenda kalender di-i18n via
`t.calendar.state*`; `tentative` (booking dari klik "cek ketersediaan" omnichannel, channel 'website')
di-label **"Inquiry"/"Pertanyaan"** (bukan "Tentatif") — statusnya tetap `tentative`, hanya labelnya.
Halaman kalender yg terlihat sudah dwibahasa (`t.calendar`); modal booking/holding/unit belum.
**Penerapan warna grid (ala Airbnb, legenda/dot TIDAK berubah):** bar **Paid** = hitam pekat
(`BOOKING_BAR_CLASSES.paid`; dark mode di-INVERT jadi chip terang + teks gelap — chip gelap
tenggelam di background gelap, konsisten dgn circle hari-ini), indikator hijau pindah ke
**nominal harga** sel (hanya malam booking LUNAS via `paidPriceByDate`); **Confirmed** = chip indigo; **Inquiry** = chip kuning; harga sel
Confirmed/Inquiry tetap default abu-abu. Circle tanggal hari-ini = **hitam** (bukan indigo lagi;
indigo dipakai chip Confirmed).

**Sektor:** kalender booking kamar hanya untuk **sektor akomodasi** (`accommodation`,
`short_term_rental` — helper `isAccommodationSector`, `src/lib/businessSectors.ts`). Bisnis jasa
lain (personal care, agency) melihat placeholder "appointment menyusul". Gate ini juga dipakai di
tombol Lead→Booking (`/leads`).

**Rekonsiliasi revenue lama ↔ booking (two-way, migr 114 `bookings.date_estimated`).**
Revenue menginap yang sudah tercatat di ledger (mis. impor OTA) tidak otomatis ada di kalender —
`reconcileStayTransactions()` (`src/lib/api/bookingBackfill.ts`, endpoint `/api/calendar/backfill`
manager+akomodasi) membuat booking terhubung dari transaksi EARN yang punya `meta.nights` / `check_in`:
- **Presisi** bila `meta.check_in`+`check_out` ada; **perkiraan** bila hanya `meta.nights` →
  check-in di-default ke tanggal transaksi + `date_estimated=true` (bar kalender diberi ring amber +
  prefix `~`; diedit & disimpan → flag hilang).
- Link dua arah: `booking.transaction_id` ↔ `transaction.meta.booking_id`. Idempoten; melewati
  settlement (`meta.settlement_of_transaction_id`) agar tak double-count. Unit di-set hanya bila
  bisnis punya persis 1 unit fisik aktif (multi-unit → `unit_id` null, atur manual di kalender).
- UI: banner "Tarik ke kalender" di `CalendarLauncher` muncul bila `countUnlinkedStayTransactions>0`.
- **Batas jujur:** transaksi yang jumlah malamnya cuma ada di teks deskripsi (bukan `meta.nights`)
  tidak ikut — perlu dientri ulang / dilengkapi.

> **DEFERRED**: capture tanggal stay langsung di form Quick/Journal Entry (kini via rekonsiliasi
> pasca-catat); deposit/partial payment (field settlement `TransactionMeta` siap); appointment/
> time-slot (tabel `bookings` sudah generik); assignment unit otomatis saat backfill multi-unit
> (kini `unit_id` null, atur manual).

---

### 27.6 Kalender Harga (Airbnb-style Pricing Calendar, migr 116/117/**124**)

Kalender booking akomodasi juga berperan sebagai **katalog harga per tanggal**, **per unit fisik**.
Sejak **migr 124**, harga dasar (base) berasal dari **item layanan per unit** per kategori hari —
BUKAN lagi dari satu `business_units.rate_item_id` flat.

**Model data (migr 124):**
- **Unit = level teratas.** Pilih unit → kalender DAN daftar Services yang tampil = milik unit itu.
  `CalendarUnitContext` (provider di `HubPage` variant kalender) berbagi unit aktif antara tab
  Kalender & Services; `UnitManagerModal` (kini SWITCH/ADD saja) memilih/tambah/hapus unit.
- `catalog_items.unit_id` — layanan di-scope ke unit fisik (NULL = milik bisnis, produk/addon).
  `catalog_items.service_role` = `'main'` (sewa kamar, menyetir base) | `'addon'` (mis. Cleaning,
  tak menyetir harga). `catalog_items.rate_kind` = `'weekday'` | `'weekend'` | `'monthly'` (hanya
  bila `service_role='main'`). Unique index `(unit_id, rate_kind)` per main → 1 item per kategori.
- **Base per hari:** Sabtu+Minggu → harga item `rate_kind='weekend'` (fallback ke `weekday` bila
  tak ada); Sen–Jum → item `weekday`. Item `monthly` = acuan sewa panjang (tak mewarnai grid harian).
- `unit_daily_rates` (business_id, **unit_id**, date, price; UNIQUE per unit+tanggal) — **layer
  override** untuk dynamic pricing (high season, dll): baris hanya ada untuk tanggal berharga beda;
  hapus baris = kembali base. Key per `unit_id`.
- Resolusi per tanggal (lib murni `src/lib/rates.ts`, migr 124): **override > base(weekday|weekend
  by hari) > 0**. `buildUnitBaseRates(items)` → `UnitBaseRates{weekday,weekend,monthly}`;
  `baseRateForDate`, `resolveNightPriceV2(date, base, overrideMap)`; `quoteStayV2(checkIn, checkOut,
  base, overrides)` → Σ per malam, KECUALI rentang > **27 malam** (`MONTHLY_STAY_THRESHOLD`) & ada
  `monthly` → total = harga bulanan. `groupIntoRanges` meringkas malam berurutan berharga sama.
  (Fungsi lama `quoteStay`/`resolveNightPrice` dengan `defaultPrice` scalar tetap ada utk kompat.)
- `business_units.rate_item_id` **deprecated** (tak dipakai resolver; tak dihapus agar tak perlu
  migrasi berisiko). URL impor iCal OTA (`business_units.ical_import_url`) kini diatur di
  `IcalSyncModal` ("Connect to another website"), bareng URL ekspor.

**UI:** harga final tampil di tiap sel tanggal untuk unit terpilih (override = indigo semibold);
klik tanggal → klik tanggal lain = pilih rentang → `RateEditorPanel` (input override + **filter
hari** + Terapkan / Reset ke base). Base diatur di **item layanan** (tab Services), bukan di sini.
Bila unit belum punya item tarif (weekday/weekend), tampil ajakan buat item layanan.

**Konsumen harga (satu sumber kebenaran = resolver migr 124):**
1. **BookingModal (create/edit)** — `useDailyRates.priceOf` pakai `resolveNightPriceV2(base,
   overrideMap)`; total otomatis = Σ per malam (weekday/weekend); `price_per_night` = rata-rata
   dibulatkan, `total_amount` = Σ eksak. `RateEditorPanel` menerima `defaultPrice` = base weekday.
2. **AI concierge** (`leadAssistant.ts`) — untuk tiap unit aktif, `RateInfo{weekday,weekend,monthly,
   overrides}`; prompt "HARGA MENGINAP" menyebut weekday/weekend, harga bulanan (>27 malam), +
   override 60 hari; concierge quote total lintas tarif dengan benar.
3. **Storefront: `/[slug]` dan widget di landing page** — `withStorefrontPricing()` ambil **unit
   aktif pertama**, **ekspansi tiap tanggal** 365 hari ke depan (`resolveNightPriceV2`) → markup →
   `pricing_rules` per rentang, sehingga widget mencerminkan weekday/weekend + override tanpa
   logika hari. `computeRangePricing` widget: rentang > 27 malam & ada `monthly_price` → satu line
   harga bulanan.
4. **booking-inquiry** (`/api/public/booking-inquiry`) — tentatif website: `quoteStayV2` (base +
   override range; >27 malam=monthly) → `total_amount`/`price_per_night`. **NET, tanpa markup.**
   Batas MVP: widget publik multi-unit tetap headline unit pertama.
5. **Grid kalender** sendiri (mode Booking & Harga sama-sama menampilkan harga unit terpilih).

**Harga storefront = NET × markup (1 Jan 2027).** Harga di kalender adalah NET: yang diterima
pemilik setelah fee Airbnb (harga di Airbnb = NET ÷ 0,82795). Booking langsung tidak kena fee itu,
jadi storefront memajang NET × `DIRECT_MARKUP` (1,10), dibulatkan per malam ke Rp 1.000 terdekat.
Total = jumlah harga malam yang tampil.

| Hal | Aturan |
|-----|--------|
| Mengubah markup | Satu konstanta di `src/lib/storefrontPricing.ts`. Harus di bawah 1 ÷ 0,82795 (≈ 1,2078), kalau tidak booking langsung lebih mahal dari Airbnb; dijaga test. |
| Cakupan | Semua bisnis yang unitnya punya tarif menginap. Per 1 Jan 2027 hanya Hillside. |
| Tanpa markup | Sewa bulanan, kalender admin, booking (termasuk tentatif dari widget), dan transaksi. Juga concierge AI, Rate Card, dan Produk Unggulan: ketiganya masih menyebut NET ke calon tamu, tapi belum dipakai Hillside. |
| Urutan sumber | Override tanggal → harga dasar item layanan. `business_omni_channels.default_price` dan `business_pricing_rules` hanya dipakai bisnis **tanpa** tarif menginap, apa adanya. |
| Akses data | Service role di server. `unit_daily_rates` tetap hanya bisa dibaca anggota bisnis, dan NET tidak ikut terkirim ke browser. |

Akibatnya total booking tentatif dari widget lebih rendah dari estimasi yang dilihat tamu, padahal
angka di tombol "Tandai Lunas" itulah yang dicatat sebagai pendapatan. Ubah harga per malam di form
booking, lalu tandai lunas **di jendela yang sama**. Kalau hanya disimpan, form menghitung ulang dari
kalender (kembali ke NET) begitu halaman `/calendar` dimuat ulang.

> DEFERRED: aturan weekend persisten (kini via filter hari saat set rentang), musiman berulang,
> length-of-stay discount, widget publik multi-unit (kini hanya unit pertama).

---

## 28. Asset Console (Portofolio Investasi Konsolidasi, migr 125 & 126)

Dashboard portofolio investasi (saham, kripto, properti, emas, **venture**) yang
menggabungkan posisi dari **beberapa broker/kustodian sekaligus** ke satu
tampilan. Masalah yang diselesaikan: aplikasi broker hanya tahu posisinya
sendiri — Sinarmas tahu 1 lot BMRI, Stockbit tahu 2 lot BMRI, tak ada yang tahu
totalnya 3 lot dengan average cost gabungan Rp 4.186,13/lembar.

### 28.1 Keputusan arsitektur — read-model, BUKAN ledger paralel

Rancangan awal mengusulkan 4 tabel baru (`asset_instruments`,
`asset_custodians`, `asset_positions`, `asset_position_events`) plus trigger
average-cost dan pembuatan jurnal otomatis. **Ditolak.** Sebagai gantinya Asset
Console adalah murni agregasi di atas `transactions`.

Alasannya: posisi dan cost basis sudah tercatat lengkap di buku besar. Menyalin
angka yang sama ke tabel kedua menciptakan dua sumber kebenaran yang bisa
berbeda (posisi bilang 3 lot, neraca bilang lain) tanpa memberi informasi baru.
Dengan read-model, **posisi ADALAH buku besar** — drift secara struktural tidak
mungkin terjadi.

Konsekuensi yang perlu diketahui:
- Asset Console **tidak membuat transaksi**. Beli/jual/dividen dicatat lewat
  jalur normal (Journal Entry / Quick Entry) seperti transaksi lain.
- Instrumen didefinisikan di **Katalog**, bukan di halaman Asset Console —
  kecuali kelas `venture`, yang ditautkan lewat tombol "Hubungkan Venture" di
  halaman Asset Console (lihat §28.4b).

**Gating field kelas aset di form Katalog (13 Agt 2026).** Blok "Kelas Aset
Investasi" + lot size di `CatalogItemForm` hanya dirender bila
`isAssetCatalogBusiness(business_type, business_sector)` → **`business_type='dagang'`
DAN sektor Asset Console (`finance`)**. Sebelumnya ia muncul di semua item produk,
termasuk katalog F&B/personal care yang tak pernah menjual instrumen investasi —
memperpanjang form tanpa guna. Sengaja lebih sempit dari `isAssetConsoleSector`
(yang menggerbangi akses *halaman* Asset Console): "boleh lihat portofolio" dan
"boleh mendefinisikan instrumen baru" dua pertanyaan berbeda. **Escape hatch:**
item yang sudah terlanjur punya `asset_class` tetap menampilkan blok tersebut
walau bisnisnya di luar gate, supaya nilainya masih bisa diubah/dilepas.
`handleSubmit` memakai flag yang sama (`canMarkAsset`), jadi bisnis di luar gate
selalu mengirim `asset_class: null` + `asset_lot_size: 1`.

Prinsip yang sama berlaku untuk `venture` walau sumbernya berbeda: yang dibaca
tetap buku besar, hanya saja buku besar **bisnis lain**. Tidak ada nominal yang
disalin ke `catalog_items`.

### 28.2 Data model (migrasi 125 & 126)

Tidak ada tabel baru. Lima kolom ditambahkan ke `catalog_items`:

| Kolom | Tipe | Catatan |
|-------|------|---------|
| `asset_class` | TEXT NULL | `'stock'` \| `'crypto'` \| `'property'` \| `'gold'` \| `'venture'`. **NULL = item katalog biasa**, tidak muncul di Asset Console (opt-in) |
| `asset_lot_size` | NUMERIC > 0, default 1 | jembatan satuan: berapa satuan harga per 1 kuantitas transaksi. Saham IDX = 100. **Crypto: diabaikan, selalu 1** (§28.4a) |
| `asset_price_updated_at` | TIMESTAMPTZ NULL | kapan `default_price` terakhir di-update sebagai harga pasar |
| `linked_business_id` | UUID NULL → `businesses` | **hanya venture**: bisnis lain yang kepemilikannya dipantau |
| `linked_stock_account_id` | UUID NULL → `accounts` | **hanya venture**: akun EQUITY `is_stock` milik user di bisnis target |

Dua constraint menjaga tautan venture (migr 126):
- `catalog_items_venture_link_check` — dua arah: `venture` **wajib** punya kedua
  pointer, kelas lain **dilarang** punya. Tanpa ini bisa lahir baris "venture
  tanpa target" yang tampil sebagai Rp0 misterius.
- `uq_catalog_items_venture_link` — UNIQUE `(business_id, linked_stock_account_id)`
  partial `WHERE asset_class='venture' AND deleted_at IS NULL`. Menautkan posisi
  yang sama dua kali akan menggandakan Total Modal & Nilai Pasar di KPI.

Baris `venture` **difilter keluar dari `getCatalogItems()`** (`.or('asset_class.is.null,asset_class.neq.venture')`
— `.neq()` saja membuang item biasa karena `NULL <> 'venture'` bernilai NULL di
SQL) dan disimpan `is_active=false`, sehingga tidak pernah muncul di halaman
Katalog, picker POS, AI concierge, maupun halaman publik.

`default_price` merangkap **harga pasar terakhir** (input manual, belum ada live
feed) supaya tidak ada dua kolom harga yang bisa berbeda.

**Kenapa `asset_lot_size` perlu:** transaksi mencatat kuantitas dalam LOT
(`meta.unit_breakdown.quantity` = 1, `unit` = "Lot BMRI"), sedangkan harga
dikutip per LEMBAR (`catalog_items.unit` = "Lembar", `default_price` = 4270).
Tanpa kolom ini, avg cost per lembar tidak bisa dihitung tanpa menebak dari
string "Lot" — dan menebak dari teks dilarang (§18).

### 28.3 Pemetaan transaksi → posisi

Sumber tautan instrumen adalah `meta.catalog_item` (pola yang sama dengan chip
katalog, migr 119). Kustodian = `transactions.name` (nama broker, mis.
"Sinarmas Sekuritas") — inilah yang memungkinkan konsolidasi lintas broker.

Klasifikasi event memakai **account_type + flag**, bukan pencocokan nama akun
(§18). Akun "posisi" = `account_type = 'ASSET'` AND NOT `is_cash_equivalent`
AND NOT `is_trade_receivable`:

| Kondisi | Event | Efek |
|---------|-------|------|
| Δ akun posisi > 0 | `buy` | qty += `unit_breakdown.quantity`; cost basis += Δ |
| Δ akun posisi < 0 | `sell` | cost basis −= \|Δ\|; realized P/L dari baris REVENUE/EXPENSE |
| Δ = 0, ada REVENUE/EXPENSE | `dividend` | realized P/L saja, posisi tak berubah |
| selain itu | `adjustment` | cost basis disesuaikan |

Realized P/L = (kredit REVENUE − debit REVENUE) − (debit EXPENSE − kredit
EXPENSE). Rumus ini menangani dua konvensi sekaligus: bisnis yang memakai satu
akun pendapatan gabungan, maupun yang memisah akun gain & loss.

### 28.4 Average cost & kuantitas jual yang diturunkan

Metode **average cost per (instrumen × kustodian)** — jual mengurangi cost basis
broker yang sama, karena secara riil aset disimpan di broker tertentu. Transaksi
diproses kronologis karena average cost bersifat *path-dependent*.

Transaksi jual sering tidak mencatat `unit_breakdown.quantity`. Kuantitasnya
**diturunkan dari metode average cost itu sendiri**:

```
qty_terjual = cost_basis_yang_dilepas / avg_cost_saat_itu
```

Eksak, bukan tebakan. Contoh nyata (BBCA, 20 Jul 2026): beli 4 lot seharga
Rp 2.313.241 → avg 578.310,25/lot. Jual melepas cost basis 1.734.931 →
1.734.931 / 578.310,25 = **3 lot** tepat, sisa 1 lot @ 578.310.

Penjagaan:
- Jual yang melepas **seluruh** cost basis menutup posisi persis (`qty = 0`),
  mencegah sisa kuantitas hantu akibat pembulatan.
- Transaksi **beli** tanpa kuantitas menyalakan `hasUnknownQuantity` → UI
  memperingatkan bahwa avg cost baris itu belum bisa dipercaya, alih-alih
  diam-diam menampilkan angka salah. Kuantitasnya sendiri di-fallback ke **1**
  (bukan 0) — aset seperti properti/emas lazim dibeli sekali tanpa user pernah
  mengisi field kuantitas ("1 unit" terasa aneh untuk 1 apartemen). Fallback 0
  akan membuat cost basis kehitung tapi posisi terlihat tertutup (kustodian
  hilang dari tabel, karena UI memfilter ke posisi `quantity > 0`) padahal
  secara akuntansi posisinya jelas terbuka.
- Harga pasar 0 → `marketValue` dan `unrealizedPl` di-nol-kan, bukan dilaporkan
  sebagai rugi −100%.
- Hanya transaksi `status = 'posted'` yang dihitung, konsisten dengan aturan
  laporan keuangan (draft tidak masuk laporan).

### 28.4a Crypto: Unit = SUM(transaksi), sama dengan kelas lain (override dicabut 4 Des 2026)

Crypto mengikuti §28.3/28.4 apa adanya. Satu-satunya kekhususannya: **rasio
lot dikunci 1** (`lotSizeOf()` di `src/lib/assetConsole.ts`). Kuantitas
transaksi dan harga sama-sama per coin, jadi tidak ada konsep lot, dan nilai
`catalog_items.asset_lot_size` pada baris crypto **diabaikan**.

```ts
function lotSizeOf(item: CatalogItem): number {
  if (item.asset_class === 'crypto') return 1;
  return Number(item.asset_lot_size) || 1;
}
// buildHolding(): satu-satunya sumber kuantitas, semua kelas
const totalQuantity = roundQty(positions.reduce((s, p) => s + p.quantity, 0));
```

**Mata uang tidak memengaruhi kuantitas.** Transaksi berdenominasi USD menulis
`meta.unit_breakdown.quantity` dalam coin (sama seperti IDR) dan
`amount`/`journal_lines` dalam rupiah fungsional (§4). Engine tidak membaca
`currency_code` sama sekali. `price_per_unit` (yang untuk USD memang dalam USD)
juga tidak dipakai di kalkulasi.

**Presisi.** Kuantitas dibulatkan ke 1e-8 (1 satoshi) di engine (`roundQty`)
maupun di tampilan (`formatQuantity`). Perbandingan "posisi terbuka" memakai
`QTY_EPSILON = 1e-9`, **bukan** `EPSILON = 0.01` rupiah, karena 0,0026 BTC sah
lebih kecil dari 0,01.

**Riwayat — kenapa dulu ada override.** 2 Agt 2026 (commit `443105e`) Unit
crypto sempat diambil dari `asset_lot_size` yang diisi manual di form Katalog
("Jumlah yang Dipegang"). Alasannya, ada transaksi eksperimen "beli 3 Coin @
Rp1 juta" yang membuat SUM tidak masuk akal. Override itu menciptakan **sumber
kuantitas kedua** yang melanggar §28.1. Setiap beli/jual baru menggeser cost
basis tapi tidak menggeser Unit sampai Katalog disunting ulang. Lihat §19
Issue #41 untuk kasus nyatanya. Data yang salah diperbaiki di transaksinya,
bukan dengan menimpa angka di Katalog.

**Konsekuensi form & UI:**
- Form Katalog menyembunyikan field rasio untuk crypto dan menggantinya dengan
  keterangan bahwa jumlah coin dihitung dari transaksi. Menyimpan item crypto
  menulis `asset_lot_size = 1`, sehingga sisa angka "Jumlah yang Dipegang" lama
  ikut bersih saat item disunting.
- Tabel "Breakdown by Custodian" kembali menampilkan Unit & Avg Price per broker
  untuk crypto, karena total di KPI dan baris per broker kini bersumber sama.
- Kolom Unit di tabel konsolidasi tetap memakai `quantityUnitLabel()` ("Lot"
  untuk stock, `item.unit` apa adanya untuk kelas lain: Coin, gram, unit).

**Dust setelah jual** (mis. 0,00000599 BTC tersisa karena di bawah step size
Binance) kini otomatis terbaca dari selisih kuantitas beli − jual, tanpa perlu
input manual.

### 28.4b Venture: kepemilikan di bisnis sendiri (migr 126)

Kelas `venture` memantau saham/kepemilikan owner di **bisnis lain yang juga ada
di AXION** (mis. posisi Imam di "Hillside Studio"). Ini satu-satunya kelas yang
tidak membaca transaksi bisnis pemantau sama sekali.

**Rumus — semuanya turunan, nol input manual:**

| Kolom Asset Console | Sumber |
|---------------------|--------|
| Unit | `%` kepemilikan dari `calculateCapTable(txTarget)` — net credit akun `is_stock` user ÷ total semua akun stock |
| Modal (Total Invested) | `capTable.entries[…].contributed` — net credit akun ekuitas user itu sendiri |
| Nilai Pasar | `%` kepemilikan × `calculateBalanceSheet(txTarget, capital, accounts).equity.totalEquity` |
| P/L Belum Terealisasi | Nilai Pasar − Modal |
| P/L Terealisasi | selalu 0 — realized = capital gain saat posisi dilepas, dan stake venture tidak bisa dijual lewat Asset Console (ini tautan, bukan posisi yang ditransaksikan) |
| Hak dividen | `accounts.profit_share_pct` akun stock itu; fallback ke % modal bila NULL (aturan sama dgn SCE) |
| Dividen diterima | `accumulateDividendsByOwner()` — helper yang SAMA dengan SCE, supaya tidak lahir rumus kedua |

**Hak dividen ≠ % modal — dan keduanya sengaja tidak dicampur.** Data nyata:
Imam memegang **2,65% modal** Hillside Studio tapi **hak dividennya 50%**
(`profit_share_pct`). Dua klaim ekonomi yang berbeda:

| | Angka | Klaim atas |
|---|---|---|
| `ownershipPct` (cap table) | 2,65% | **Aset bersih** — porsi yang didapat kalau bisnis dilikuidasi hari ini |
| `dividendSharePct` (`profit_share_pct`) | 50% | **Laba periode** — porsi profit yang dibagikan |

Nilai pasar venture memakai **% modal**, bukan hak laba. Memakai 50% akan
melompatkan nilai pasar dari Rp 5.046.819 → Rp 95.073.094 dan itu keliru: saat
likuidasi pemilik ini tidak berhak atas 50% aset yang sebagian besar disetor
pemilik lain. Hak dividen ditampilkan sebagai **informasi** di baris kedua
(hanya bila di-set eksplisit DAN berbeda dari % modal — kalau sama, menampilkannya
cuma mengulang kolom Kepemilikan).

**Dividen bukan realized P/L.** Realized bermakna capital gain (proceeds −
cost basis); dividen adalah *income*. Menggabungkan keduanya membuat angkanya
ambigu, jadi dividen yang sudah diterima dilaporkan terpisah
(`venture.dividendsReceived`, tampil sebagai hint kartu Total Modal di halaman
detail). Catatan: kelas lain (saham) SUDAH memasukkan dividen ke `realizedPl`
lewat `classifyEvent()` — inkonsistensi lama yang tidak diubah di sini.

Fungsi yang dipakai persis fungsi yang dipakai halaman Cap Table / SCE / Neraca
bisnis itu (keduanya stateless & aman dipanggil lintas bisnis), jadi angka di
Asset Console tidak mungkin berbeda dari laporan bisnis targetnya.

**Pemetaan ke bentuk holding yang sama** (`buildVentureHolding()`):
kuantitas = persen (2,65), `priceUnit` = `'%'`, `lastPrice` = valuasi per 1% =
`totalEquity / 100`. Ini bukan kosmetik — dengan pemetaan itu identitas
`kuantitas × harga = nilai pasar` yang dipakai seluruh tabel tetap berlaku apa
adanya, sehingga tidak ada cabang kalkulasi khusus yang bisa melenceng dari
kelas lain (ada unit test yang menjaganya).

**`hasLivePrice` menggantikan `lastPrice > 0`.** Kelas lain memakai "harga > 0"
sebagai penanda nilai pasar tersedia. Itu salah untuk venture: total ekuitas
**sah** bernilai nol atau negatif (bisnis rugi melebihi modal disetor), dan gate
lama akan menyembunyikan justru kasus yang paling perlu dilihat pemilik.
`hasLivePrice` = `lastPrice > 0` untuk kelas biasa, `!unresolved` untuk venture.

**Cara menautkan — BUKAN lewat form Katalog.** Venture bukan barang yang bisa
dijual: tidak ada SKU, stok, harga jual, atau akun pendapatan yang relevan.
Tombol **"Hubungkan Venture"** di header halaman Asset Console membuka modal
dengan dua dropdown berurutan:

1. **Bisnis** — dari `BusinessContext.businesses`, minus bisnis aktif itu
   sendiri (kepemilikan di diri sendiri sudah tampil di Neraca/SCE-nya) dan
   minus yang diarsipkan.
2. **Akun Ekuitas Kamu** — akun `account_type='EQUITY' AND is_stock=true` di
   bisnis itu. Dicari lewat **flag**, bukan nama akun (§18). Akun yang sudah
   ditautkan tampil disabled + label "sudah terhubung".

Aksinya menyisipkan satu baris `catalog_items` (`asset_class='venture'`,
`is_active=false`, nama = nama bisnis target). Melepas tautan = soft delete
baris itu lewat tombol "Putuskan Tautan" di halaman detail instrumen — data
bisnis & transaksinya sama sekali tidak tersentuh.

**Keamanan lintas bisnis** aman by construction: query tetap lewat client
biasa (bukan `createAdminClient()`), jadi RLS hanya melepas data bisnis yang
user memang anggotanya. Kalau akses dicabut belakangan, snapshot ditandai
`unresolved` dan barisnya menampilkan peringatan — bukan Rp0 yang menyesatkan
atau seluruh halaman gagal load.

**Valuasi = nilai buku (Fase 1).** "Nilai Pasar" untuk venture memakai total
ekuitas, bukan valuasi negosiasi/term sheet. Kelas ini memang disiapkan sebagai
pintu masuk fitur valuasi ke depan (§28.7).

**Kolom Avg Price / Last Price di tabel utama.** Venture tidak punya "harga per
unit" yang sebanding dengan lembar/coin/gram, tapi kedua sel TETAP dirender
terpisah (bukan `colSpan={2}`) — jumlah kolom tiap baris wajib identik, kalau
tidak seluruh kolom sesudahnya di baris lain ikut bergeser (pernah terjadi:
Studio Unit tampil Avg/Last tertukar dan P/L kosong). Isinya yang dibedakan:

| Kolom | Isi untuk venture |
|-------|-------------------|
| Avg Price | **rumus** asal valuasi: chip netral "Aset − Liabilitas" (tooltip menjelaskan = nilai buku bisnis target). Dibungkus chip supaya tidak terbaca sebagai nominal seperti kolom angka di kiri-kanannya |
| Last Price | **valuasi per 1%** (`h.lastPrice` = `totalEquity / 100`), bukan valuasi penuh — header kolomnya "Harga Terakhir (Rp/unit)" dan satuan venture adalah persen, jadi isinya wajib harga per SATU satuan seperti kelas lain. Dengan begitu identitas **Kepemilikan × Harga = Nilai Pasar** berlaku di semua baris (2,65 × 1.901.462 = 5.046.819, persis seperti BMRI 300 × 4.170). Dirender `formatUnitPrice` — **tanpa prefix "Rp"**, karena kolom ini angka telanjang di semua kelas lain. Label kecil "Valuasi per 1%" (`whitespace-nowrap`); nominal valuasi penuh tetap tampil di halaman detail dan di tooltip chip rumus |

`formatOwnershipPct()` menyembunyikan desimal bila nol: kepemilikan penuh
tampil **"100%"**, bukan "100,00%" — dua digit nol di sana tidak menambah
informasi dan membuat angka bulat terlihat seperti hasil pembulatan. Persen
pecahan tetap 2 desimal ("2,65%").

#### Kolom Kepemilikan pada saham: satuan HARGA jadi baris utama

Untuk instrumen ber-`lotSize > 1` (saham IDX: 1 lot = 100 lembar), baris utama
kolom Kepemilikan adalah **"300 Lembar"**, dengan "3 Lot" turun ke baris kedua —
sebelumnya terbalik. Alasannya aritmatika, bukan selera: kolom Avg/Last Price
dikutip **per lembar**, jadi angka yang sebaris dengan harga harus angka yang
dikalikan dengannya. BMRI: `4.170 × 300 lembar = Rp 1.251.000` = Nilai Pasar.
Kalau "3 Lot" yang tampil di baris utama, pembaca menghitung `4.170 × 3` dan
meleset 100×. Kelas lain (`lotSize = 1`) tidak punya dua satuan — kuantitas
sekaligus satuan harga — jadi tetap satu baris.

Header kolom P/L ikut diperjelas jadi **"Laba/Rugi (P/L)"** — singkatan "P/L"
saja tidak memberi tahu pembaca baru bahwa itu laba/rugi. Header "Harga
Terakhir" sempat dicoba ditambah suffix "(Rp/unit)" untuk menegaskan itu harga
per satuan, tapi dilepas lagi: kolomnya jadi terlalu lebar dan mendesak
chevron navigasi di ujung kanan baris. Makna "per satuan" tetap terjaga lewat
isi kolomnya sendiri (lihat di atas), bukan lewat teks header.

Rumusnya ditulis eksplisit supaya pembaca tidak salah mengira valuasi itu harga
pasar hasil transaksi — ia nilai buku yang dihitung ulang dari neraca target.

#### Riwayat transaksi venture — dari buku besar bisnis TARGET

Sebelumnya tabel Riwayat pada halaman detail venture selalu kosong ("riwayat ada
di buku besar bisnis yang ditautkan"). Itu membuat KPI **Total Modal** dan
**Dividen Diterima** tidak bisa ditelusuri ke satu peristiwa pun. Sekarang
`getVentureSnapshots()` ikut mengembalikan `events: VentureLedgerEvent[]` —
transaksi di buku besar target yang **membentuk** kedua angka itu:

| Sumber | Aturan baca (identik dengan fungsi agregatnya) |
|--------|-----------------------------------------------|
| Mutasi modal | baris jurnal yang menyentuh `linked_stock_account_id`; **kredit = setor, debit = tarik/prive** (sama seperti `calculateCapTable`) |
| Dividen | **debit** ke akun `is_dividend` yang `owner_stock_account_id`-nya menunjuk akun stock itu (sama seperti `accumulateDividendsByOwner`) |

Aturan akunnya sengaja disalin persis dari fungsi agregat, bukan ditulis ulang
dengan heuristik lain — kalau berbeda, daftar transaksi bisa bercerita lain dari
KPI di atasnya. Transaksi yang tidak menyentuh salah satu akun itu **tidak**
diikutkan: nilai pasar venture memang bergerak karena laba/rugi operasional
bisnis target, tapi menampilkan seluruh buku besar bisnis itu di sini berarti
menyalin laporan orang lain ke halaman instrumen. Selisih nilai pasar vs modal
sudah diringkas sebagai Unrealized P/L.

Satu transaksi yang menyentuh keduanya (mis. dividen yang langsung
dikapitalisasi jadi tambahan modal) dipecah jadi **dua baris**, supaya tiap
angka bisa ditelusuri ke KPI-nya masing-masing.

**Pemetaan ke `AssetEvent`** (`mapVentureEvents()`):

- `capitalDelta > 0` → `'buy'`, dilabeli **"Setor Modal"** (bukan "Beli")
- `capitalDelta < 0` → `'sell'`, dilabeli **"Tarik Modal"** (bukan "Jual")
- dividen → `'dividend'`

Kolom **Kuantitas** dan **P/L Terealisasi** disembunyikan untuk venture alih-alih
menampilkan dua kolom `—` di setiap baris. Kuantitas dihilangkan karena satuan
venture adalah *persen* kepemilikan, dan persen pada saat sebuah setoran terjadi
tidak bisa diturunkan dari transaksi itu sendiri — nilainya bergantung pada total
modal seluruh pemilik pada saat itu, yang berubah tiap ada setoran pemilik lain.
Menampilkan `—` jujur; menghitung angka yang tidak bisa dipertanggungjawabkan
tidak. P/L terealisasi selalu 0 (alasannya di tabel rumus di atas).

**Kustodian venture = `Self Custody · {nama pemilik}`.** Kelas lain menaruh nama
broker/exchange di kolom Kustodian (dari `transactions.name`). Venture tidak
dititipkan ke pihak ketiga mana pun — stake dipegang langsung atas nama pemilik
di buku besar bisnis target. Label "Self Custody" membuat kolom itu tetap
bermakna sama di semua kelas (*siapa yang memegang aset*), sementara nama
pemilik menjawab *atas nama siapa*. Nama diambil dari `profiles.full_name`
pembuat bisnis target (`businesses.created_by`), bukan `accounts.account_name`
yang bisa generik seperti "Owner's Capital".

### 28.5 Backfill tautan transaksi jual (migrasi 125)

Sebelum migrasi ini hanya transaksi BELI yang membawa `meta.catalog_item`.
Transaksi jual (EARN multi-line: Dr Bank / Cr Persediaan / Cr Pendapatan) tidak
tertaut ke instrumen apa pun, sehingga agregasi akan menghitung posisi **bruto**
— BBCA terbaca 7 lot / Rp 4.011.251 padahal tersisa 1 lot / Rp 578.310.

Backfill memakai dua jalur, **meta-only** (nominal, akun, dan `journal_lines`
tidak disentuh; trigger user dimatikan mengikuti preseden migrasi 119):
1. **Via `meta.sold_stock_ids`** — instrumen diambil dari transaksi beli yang
   dirujuk. Dilewat bila stok berasal dari >1 item katalog (jual campuran tidak
   ditebak).
2. **Fallback deskripsi** — hanya bila **persis satu** item ber-`asset_class`
   cocok (word boundary). Ini perbaikan data satu kali untuk record legacy,
   bukan logic klasifikasi runtime.

**Pencegahan ke depan:** `deriveCatalogItemFromStock()`
(`src/lib/utils/inventoryHelper.ts`) menstempel `meta.catalog_item` otomatis
saat penjualan dibuat, dipakai di jalur single-line & multi-line journal-entry
dan di `QuickTransactionForm`. Sekalian memperbaiki bug lama: pindah ke mode
multi-line dulu membuang `sold_stock_ids` diam-diam.

### 28.6 File terkait

| Peran | File |
|-------|------|
| Engine agregasi (murni, teruji) | `src/lib/assetConsole.ts` |
| Data access | `src/lib/api/assetConsole.ts` |
| Data access venture (cap table + neraca bisnis target) | `src/lib/api/venture.ts` |
| Hook halaman | `src/hooks/useAssetConsole.ts` |
| Konstanta kelas aset | `src/lib/assetClasses.ts` |
| Modal tautan venture | `src/components/assetConsole/ConnectVentureModal.tsx` |
| Halaman | `app/(dashboard)/asset-console/page.tsx` + `[itemId]/page.tsx` |
| Unit test | `tests/unit/assetConsole.test.ts` (24 test) |

Nav item muncul hanya untuk `business_sector = 'finance'`
(`isAssetConsoleEnabled()` di `src/lib/navigation.ts`). Sengaja **tidak** memakai
`business_type = 'dagang'`: badge "TRADING" di header memang berasal dari sana
(label EN untuk 'dagang'), tapi semantiknya perdagangan barang — UMKM retail
biasa juga 'dagang' dan tidak butuh Asset Console.

### 28.7 Belum dikerjakan (Fase berikutnya)

- Integrasi API broker (Sinarmas, Stockbit) — semua entry masih manual
- Live price feed — harga di-update manual per instrumen
- **Valuasi venture selain nilai buku** — mis. valuasi post-money dari term
  sheet, multiple revenue/EBITDA, atau valuasi manual bertanggal. Kini "Nilai
  Pasar" venture = `%` × total ekuitas (§28.4b)
- FIFO/LIFO per-lot — hanya average cost
- Multi-currency penuh untuk kripto USD (kini `currency_code` + rate manual)
- Form "Catat Transaksi Baru" khusus di dalam Asset Console (kini lewat Journal
  Entry / Quick Entry seperti transaksi lain, konsisten dengan prinsip §28.1)

---

## 29. Event Registration — "Book Your Spot" (migr 136)

Pendaftaran event komunitas lewat halaman publik omnichannel, untuk bisnis
**jasa sektor `creative_agency`** (saat ini Telcantik & TELYUFOLK; contoh
pertama: Fun Padel). Bukan modul akuntansi — **tidak menyentuh ledger sama
sekali** (lihat §29.7) — tapi didokumentasikan di sini karena ikut memakai
fondasi yang sama: RLS berbasis `is_business_manager()`, pipeline leads, dan
hub `/calendar`.

### 29.1 Model mentalnya: crowdtesting tanggal, bukan form minat

Manager membuat satu **sesi** (mis. "Fun Padel Batch 3"), menetapkan format tim
(`team_count × players_per_team`), lalu membuka **beberapa tanggal kandidat
sekaligus**. Audience memilih tanggal yang mereka bisa, lalu mengunci satu slot
player di dalam tim. Kapasitas dihitung **per tanggal**, jadi kecepatan
terisinya bisa dibandingkan antar tanggal — itulah sinyalnya.

Yang penting: **"penuh" hanya sinyal, bukan pemicu otomatis**. Tanggal lain baru
ditutup ketika manager menekan "Jadikan pemenang". Ini disengaja — sinyal
kuantitatif (slot terisi) tetap tunduk pada pertimbangan yang tidak ada di
database (ketersediaan lapangan, cuaca, jadwal talent).

### 29.2 Gating

```
business_type = 'jasa' AND business_sector = 'creative_agency'
```

Satu sumber: `supportsEventRegistration()` di `src/lib/businessSectors.ts`.
Dipakai di dua tempat — `HubPage` (memilih isi tab operasional `/calendar`) dan
`app/[slug]/page.tsx` (memuat kartu "Book Your Spot"). Sektor akomodasi tetap
mendapat kalender booking per malam; keduanya menempati slot tab yang sama
karena sama-sama menjawab "kapan orang datang", tapi modelnya berbeda (tanggal
pasti vs tanggal yang masih diperebutkan).

### 29.3 Skema & wasit slot

| Tabel | Isi |
|-------|-----|
| `event_sessions` | 1 event: judul, format tim, `team_labels` JSONB, `contact_method`, status (`draft`/`open`/`closed`/`cancelled`), soft-delete |
| `event_session_dates` | tanggal kandidat = 1 "Lobby"; status `candidate`/`won`/`discarded` |
| `event_registrations` | klaim slot per (tanggal, tim, player) + `contact_value` + `lead_id` |

Wasit anti-rebutan slot:

```sql
CREATE UNIQUE INDEX event_registrations_slot_unique
  ON event_registrations (session_date_id, team_number, player_number)
  WHERE status <> 'cancelled';
```

Parsial (`status <> 'cancelled'`) supaya slot yang dibatalkan manager kembali
bisa diisi. Dua submit bersamaan ke slot yang sama → yang kalah kena `23505`,
dipetakan jadi HTTP 409 + pesan "Slot ini baru saja diambil orang lain".

Batas `team_number ≤ team_count` dan `player_number ≤ players_per_team`
**tidak bisa** dijaga CHECK constraint (butuh baca tabel induk), jadi divalidasi
di dalam `register_event_slot` — bukan diasumsikan aman dari sisi client.

### 29.4 Jalur publik — kenapa API route, bukan anon RPC atau Realtime

Halaman publik AXION tidak pernah bicara langsung ke Postgres: `/[slug]`
dirender server dengan `createAdminClient`, dan widget reservasi menulis lewat
`/api/public/booking-inquiry`. Modul ini mengikuti pola yang sama:

```
baca  → GET  /api/public/events/[sessionId]     (polling Lobby, 8 detik)
tulis → POST /api/public/events/register        → RPC register_event_slot()
```

Konsekuensinya **nol grant anon**: tidak ada policy RLS publik, tidak ada view
publik, dan `contact_value` (nomor WA / username IG) tidak pernah bisa terbaca
browser lewat jalur mana pun. `loadPublicSession()` di
`src/lib/events/publicSession.ts` adalah satu-satunya tempat yang memutuskan
kolom apa yang boleh keluar.

Pendaftaran dijaga honeypot, satu kontak per tanggal (§29.12), dan rate limit per
IP (§26.10).

Dua jebakan yang sengaja dihindari:

1. **Supabase Realtime `postgres_changes`** — payload-nya membawa row lengkap
   tabel dasar sesuai RLS, bukan sesuai kolom yang diproyeksikan view, jadi
   `contact_value` ikut terkirim ke browser publik. Karena itu Lobby memakai
   polling sederhana. Kalau nanti butuh live update sungguhan, jalurnya
   **Broadcast** (event manual berisi field aman saja), bukan WAL otomatis.
2. **`SECURITY DEFINER`** — tidak dipakai. `register_event_slot` dipanggil
   service_role (sudah BYPASSRLS) dan `mark_event_date_winner` dipanggil manager
   yang policy-nya sudah mengizinkan, jadi keduanya `SECURITY INVOKER` +
   `SET search_path = public`, sejalan dengan hardening migrasi 102.

### 29.5 Integrasi ke Leads — pendaftar = lead, otomatis

`register_event_slot` melakukan tiga tulisan dalam **satu transaksi**: upsert
`leads` → klaim slot → sisip `lead_messages`. Kalau slotnya keburu diambil,
seluruhnya batal — tidak ada lead setengah jadi.

Tiga detail yang menentukan modul ini terasa "nyambung" atau tidak:

- **Normalisasi kontak.** Nomor WA dinormalkan ke bentuk `wa_id` webhook
  (digit saja, `0…` → `62…`), username IG di-lowercase tanpa `@`. Tanpa ini,
  pendaftar yang sudah pernah chat WhatsApp akan membuat lead kembar alih-alih
  menyambung ke thread yang sudah ada.
- **`last_message_at` DAN `last_inbound_at` sama-sama di-set.** Inbox `/leads`
  mengurut dengan yang pertama; hitungan unread di lonceng notifikasi
  (`useLeadCounts`) membandingkan `last_read_at` vs yang kedua. Kalau salah satu
  ketinggalan, lead-nya "hilang" dari salah satu permukaan itu.
- **Nama lead yang sudah ada tidak ditimpa** (`COALESCE(NULLIF(leads.name,''), …)`)
  — kontak lama bisa jadi sudah dirapikan manager, sementara isian form event bebas.

Efek sampingnya: **notifikasi admin tidak butuh infrastruktur baru**. Setiap
pendaftaran menaikkan hitungan lead unread di lonceng header, dan isi pesannya
(`Daftar "<judul>" — <tanggal> · <tim> #<player>`) sudah cukup jadi konteks
follow-up manual.

### 29.6 Siklus status & aksi manager

```
draft ──"Buka pendaftaran"──► open ──"Jadikan pemenang"──► closed
                               │                            (1 tanggal won,
                               └──"Tutup pendaftaran"──► closed  sisanya discarded)
```

`mark_event_date_winner(p_session_date_id)` mengerjakan ketiganya sekaligus:
tanggal terpilih → `won`, kandidat lain → `discarded`, sesi → `closed`.
Pendaftar di tanggal yang di-discard **tetap punya `lead_id` valid** — mereka
tetap bisa di-follow-up dari inbox yang sama.

Membatalkan satu pendaftar (`status = 'cancelled'`) membebaskan slotnya karena
index uniknya parsial. Sesi yang dihapus manager adalah soft-delete: hilang dari
UI manager dan halaman publik, pendaftar & lead-nya utuh.

Lobby untuk sesi `closed` sengaja **tidak** 404 — link yang sudah tersebar tetap
terbuka dan menampilkan pengumuman tanggal pemenang. Pendaftaran barunya tetap
ditolak di sisi DB.

### 29.8 Warna brand & warna tim (migr 137)

Seluruh permukaan publik event mengambil warnanya dari **satu field yang sudah
ada**: `business_omni_channels.button_color`. Tidak ada warna khusus event —
kalau owner mengubah warna brand, tombol, label "BOOK YOUR SPOT", bar progres,
cincin tanggal terpilih, dan banner pemenang ikut berubah sekaligus. Nilai
kosong = indigo default aplikasi (`#6366f1`).

Di atas itu, tiap tim bisa diberi warna sendiri lewat `event_sessions.team_colors`
(JSONB, key = nomor tim, sejajar `team_labels`). Kosong = tim ikut warna brand.
Warna tim tampil di chip nama tim & avatar pemain — di Lobby publik maupun di
grid slot sisi manager, supaya identitas timnya sama di dua tempat.

Tiga aturan yang mengikat implementasinya:

1. **Warna brand bukan token UI.** Diterapkan lewat `style`, bukan kelas
   Tailwind; UI dashboard tetap `primary-*`. Lihat `docs/DESIGN_SYSTEM.md` §3.10.
2. **Warna teks di atas warna brand dihitung, bukan ditebak** —
   `readableTextColor()` di `src/lib/colorUtils.ts` memilih putih/near-black dari
   rasio kontras WCAG. Ambang luminansi sederhana gagal untuk kuning: `#eab308`
   luminansinya 0,50 sehingga mendapat teks putih dengan kontras 1,9:1.
3. **Kosong ≠ indigo.** `team_colors` yang tidak diisi berarti "ikut brand", jadi
   jangan menaruh default warna di kolomnya — kalau diisi indigo, tim itu akan
   tetap indigo saat owner mengganti warna brand.

Pengaturannya ada di dua tempat yang menulis field yang sama: Bisnis → Halaman
Publik → Warna Tombol Utama, dan langsung di panel Event Manager (`ColorPickerField`,
menyimpan lewat `upsertOmniChannel` dengan payload 4 kolom saja supaya setelan
halaman publik lain tidak ikut tertimpa).

**Bug nyata yang mengoreksi aturan #2 di atas**: `readableTextColor()` hanya
cukup untuk teks di atas warna SOLID. Tombol CTA memakai `brandGradient()`
(gradien turun ke 82% campur hitam), dan untuk warna gelap-medium titik BAWAH
gradien bisa membalik keputusan yang "benar" di titik ATAS — dilaporkan user
dua kali dengan dua warna brand berbeda (`#9b6a8f`, lalu `#b3729d`) sebelum
akar masalahnya ketemu. Perbaikannya `readableTextColorOnGradient()`, yang
mengevaluasi kontras TERLEMAH dari kedua ujung gradien, bukan cuma titik atas.
Detail lengkap & angka kontrasnya di `docs/DESIGN_SYSTEM.md` §3.10.

**Override manual warna teks tim (migr 138)**: `event_sessions.team_text_colors`
(JSONB, key = nomor tim, nilai `'light'|'dark'` saja — bukan hex bebas) mengizinkan
owner memaksa chip nama tim pakai teks hitam/putih pilihannya sendiri, menimpa
hasil hitungan kontras otomatis. Diklik langsung di chip pratinjau form Event
Manager; `resolveTeamTextColor()` yang membaca override-nya, dipakai konsisten
di 3 tempat (form admin, grid slot admin, Lobby publik) supaya pratinjau di form
benar-benar "persis yang dilihat pendaftar" — bukan pratinjau yang berbeda dari
kenyataan.

### 29.9 Bentuk UI Lobby: drill-down, bukan dua daftar bertumpuk

Versi pertama Lobby menampilkan daftar tanggal DAN grid slot di satu halaman
(grid di bawah daftar). Di layar HP itu gagal total: mengetuk tanggal tidak
mengubah apa pun yang terlihat — responsnya ada ratusan piksel di bawah lipatan,
jadi terbaca seperti tombol rusak.

Sekarang dua layar yang saling menggantikan:

1. **Pilih tanggal** — baris ringkas (hari, tanggal, bar + hitungan dalam SATU
   baris). Kepadatan ini bukan selera: perbandingan "tanggal mana yang paling
   cepat penuh" adalah inti fitur, dan perbandingan tidak terjadi kalau
   tanggalnya harus di-scroll satu per satu. Diverifikasi di viewport iPhone 13:
   4 tanggal + header muat dalam satu layar.
2. **Pilih slot** — grid tim × player, dengan header lengket berisi tanggal
   terpilih + jalan kembali ("Ganti tanggal"), dan banner konfirmasi setelah
   slot terkunci. Berpindah layar selalu me-reset scroll ke atas.

Sesi dengan satu tanggal saja langsung mendarat di layar slot dan tidak
menampilkan jalan kembali — tidak ada tanggal lain untuk dituju.

**Kunci tema terang.** Seluruh cabang `/[slug]` dipaksa light mode
(`app/[slug]/layout.tsx` + `PublicThemeLock`): halaman publik itu materi promosi
yang warnanya dirancang owner untuk latar terang, sementara pengunjung sering
membukanya dari in-app browser Instagram yang ikut dark mode HP. Implementasinya
skrip pra-paint (anti-kedip) + MutationObserver (bertahan setelah hidrasi) —
BUKAN `forcedTheme` bertingkat dari next-themes, karena efek komponen anak
berjalan sebelum efek induk sehingga provider root akan menimpanya kembali.
Kelas asli dikembalikan saat komponen dilepas supaya dashboard owner tidak ikut
jadi terang setelah menengok halaman publiknya.

### 29.7 Dampak akuntansi: nol

Modul ini tidak membuat, mengubah, atau menghapus baris `transactions` apa pun,
dan tidak menyentuh Chart of Accounts. Pendaftaran event bukan peristiwa
ekonomi — belum ada kas berpindah, belum ada kewajiban yang timbul. Kalau event
menghasilkan pemasukan (biaya ikut) atau biaya (sewa lapangan), pencatatannya
lewat transaksi biasa seperti sebelumnya; tidak ada penjurnalan otomatis dari
modul ini yang perlu direkonsiliasi.

### 29.10 Label eyebrow bisa diedit (migr 139)

Teks kecil di atas judul ("BOOK YOUR SPOT") — di kartu halaman publik dan
header Lobby — awalnya hardcode. Sekarang `event_sessions.eyebrow_text`
(TEXT, maks 40 karakter), diedit langsung di form Event Manager. NULL/kosong
= fallback ke default `'Book Your Spot'` yang di-resolve di komponen
(`event.eyebrow_text?.trim() || 'Book Your Spot'`), BUKAN di database — owner
tidak bisa "mengosongkan total" label ini lewat UI, field kosong selalu
berarti "pakai default", bukan "sembunyikan". Kolom TEXT biasa, bukan JSONB
seperti `team_labels`/`team_colors`, karena ini properti satu sesi — bukan
per-tim.

### 29.11 Avatar pendaftar dari galeri tetap (migr 140)

Audience yang mengunci slot bisa (opsional) memilih avatar dari galeri tetap
`public/persona/*.png` — katalognya di `src/lib/events/avatars.ts`
(`EVENT_AVATAR_OPTIONS`). **Bukan upload bebas** — dua alasan:

1. Halaman publik ini sudah nol-grant-anon (§29.4) — jalur upload butuh
   storage bucket + validasi file, permukaan baru sama sekali di luar
   cakupan "pilih avatar simpel".
2. `event_registrations.avatar_key` dijaga CHECK constraint ke set tetap —
   bahkan kalau validasi di route publik terlewat, DB tetap menolak nilai di
   luar set itu. Tak pernah bisa jadi jalur nyuntik URL/HTML sembarang.

**Set avatarnya sengaja sama dengan avatar karakter AXION Agent** (Bianca,
Sri Mulyani, Stanley, Concierge, agent) — keputusan eksplisit user, bukan
aset baru yang dibuat khusus. Konsekuensinya: pemain event bisa memilih wajah
yang di fitur lain merepresentasikan persona AI finansial. Kalau nanti mau
diganti aset khusus event, cukup ubah `EVENT_AVATAR_OPTIONS` + migrasi baru
untuk CHECK constraint-nya — dua tempat itu WAJIB selalu sinkron.

Kosong = fallback ke inisial nama (perilaku dari sebelum fitur ini ada, tidak
berubah). `register_event_slot` (migr 136) mendapat parameter baru
`p_avatar_key TEXT DEFAULT NULL` — ditambahkan lewat `DROP FUNCTION` eksplisit
dulu baru `CREATE FUNCTION`, bukan `CREATE OR REPLACE` langsung: Postgres
mencocokkan overload dari TIPE parameter, jadi menambah parameter membuat
signature baru yang BERBEDA dari signature lama, dan `CREATE OR REPLACE` saja
akan menambah overload menggantung alih-alih mengganti — jebakan yang sama
persis mengintai tiap kali menambah parameter ke RPC yang sudah punya
pemanggil di produksi.

Avatar yang dipilih tampil KONSISTEN di 3 tempat (pola yang sama seperti warna
tim §29.8): Lobby publik (menggantikan lingkaran inisial), grid slot admin
(menggantikan lingkaran nomor player — nomornya dipertahankan sebagai chip
kecil di pojok avatar, supaya info itu tidak hilang), dan tentu saja picker-nya
sendiri di form publik.

### 29.12 Satu kontak = satu slot per tanggal (migr 141)

`event_registrations_contact_per_date_unique` — index unik parsial pada
`(session_date_id, contact_value) WHERE status <> 'cancelled'`, pola identik
`event_registrations_slot_unique` (migr 136). Keputusan eksplisit user: **satu
kontak (WA/IG) tidak boleh berperan jadi 2 pemain di tanggal yang sama.**

Ini **mengganti** perilaku lama — sebelumnya route publik sengaja
membolehkan satu kontak mengambil sampai 6 slot per tanggal (`MAX_SLOTS_
PER_CONTACT`), didesain untuk pola "kapten tim mendaftarkan semua rekannya
pakai kontaknya sendiri". Pola itu **tidak didukung lagi** — tiap pemain
wajib kontaknya sendiri per tanggal. Alasannya dua: (a) hitungan
"X/12 terisi" per tanggal jadi mencerminkan orang unik, bukan satu kontak
mengembangkan diri jadi banyak "pemain hantu"; (b) manager benar-benar bisa
follow-up tiap pemain lewat kontaknya masing-masing.

Lintas **tanggal** sengaja TIDAK dibatasi (dikonfirmasi eksplisit terpisah
dari aturan di atas) — kontak yang sama boleh ambil slot di beberapa tanggal
kandidat berbeda dalam satu event yang sama, sambil menunggu manager
memutuskan pemenangnya (§29.6).

DB-lah wasit sesungguhnya (menutup race 2 submit hampir bersamaan dari
kontak yang sama); pre-check di route publik cuma UX. 23505 dari index ini
dibedakan dari 23505 index slot lewat substring nama constraint di pesan
error Postgres, karena sekarang ada DUA index unik berbeda yang sama-sama
bisa memicu kode error itu.

### 29.13 Jam & lokasi event + urutan tim dinamis (migr 144)

Dua perubahan pada layar Lobby, sama-sama soal **apa yang dilihat pendaftar
tepat saat dia menimbang mau ambil slot atau tidak.**

**(a) Baris kedua header = jam & lokasi, bukan ulangan judul.**
`event_sessions` dapat tiga kolom: `start_time TIME`, `end_time TIME`,
`location TEXT` (≤120 char). Sebelumnya baris kedua di layar slot mencetak
ulang `session.title` — padahal judul itu persis yang baru saja diklik
pendaftar di layar sebelumnya, jadi nol informasi baru. Yang belum dia tahu
justru **di mana** dan **jam berapa**, dan itu yang menentukan dia jadi ikut
atau tidak.

Per **sesi**, bukan per tanggal kandidat: crowdtesting-nya soal "tanggal mana
yang paling banyak orangnya", bukan "lokasi mana" — satu event = satu tempat
& satu jam main, yang divariasikan cuma harinya. Kalau suatu saat perlu jam
berbeda per tanggal, kolom senama bisa ditambahkan di `event_session_dates`
sebagai override tanpa membatalkan kolom di sini.

`TIME`, bukan `TEXT`: nilainya datang dari `<input type="time">` dan dirender
klien, jadi formatnya tidak boleh bergantung pada cara owner mengetik.
Perapihannya terpusat di `src/lib/events/schedule.ts` (dipakai bersama Lobby
& Event Manager, jadi tidak ada dua aturan render untuk hal yang sama):
- `formatEventTime` — potong detik dari `"19:00:00"` kiriman Postgres → `"19:00"`
- `formatEventTimeRange` — `"19:00–21:00"`; `end_time` NULL → `"19:00"` saja
  (NULL memang berarti "sampai selesai", bukan data hilang — jangan render
  dash menggantung)
- `formatEventSchedule` — `"GOR Sukapura · 19:00–21:00"`; lokasi didahulukan
  karena penyaringan pertama pendaftar adalah tempat, jamnya pertimbangan kedua

Dua constraint menjaga bentuk datanya: `event_sessions_location_length` dan
`event_sessions_end_time_needs_start` (`end_time` NOT NULL wajib punya
`start_time` — jam selesai sendirian tidak bisa dirender). Form Event Manager
mematikan field jam selesai selama jam mulai kosong dan ikut membersihkannya
saat jam mulai dihapus, jadi constraint itu tidak pernah benar-benar kena.

Ketiga kolom NULL → baris kedua **kembali ke `session.title`** seperti
sebelumnya. Sengaja ada teks cadangan, bukan baris kosong: tanpa itu tinggi
header berubah-ubah antar event dan header terlihat "melompat".

**(b) Kotak tim diurutkan by pendaftaran terakhir, bukan nomor tim.**
Urutannya dihitung di klien (`orderedTeamNumbers` di `EventLobby`), bukan di
DB: tim yang paling baru terisi naik ke atas, tim yang masih kosong turun ke
bawah dengan urutan nomor aslinya. Kuncinya waktu pendaftaran **terakhir** di
tim itu (bukan jumlah pendaftar), jadi tiap slot baru langsung menaikkan
timnya ke puncak.

Alasannya sosial, bukan teknis: yang membuat orang ikut mendaftar adalah
melihat orang lain sudah mendaftar. Dengan urutan nomor tim yang tetap, tim
yang ramai bisa terdampar di bawah lipatan dan pengunjung pertama kali
melihat tiga kotak kosong berturut-turut — persis sinyal sebaliknya.

Konsekuensi di jalur publik: `loadPublicSession` kini ikut memproyeksikan
`event_registrations.created_at` ke `PublicEventSlot`. Aman — itu stempel
waktu slot dikunci, bukan data pribadi; `contact_value` tetap tidak pernah
keluar (§29.4). Urutan hanya berubah saat polling membawa slot baru, dan
`key={teamNumber}` membuat React memindahkan kartu yang sudah ada alih-alih
me-mount ulang, jadi animasi `animate-rise-in` (entry-only) tidak terputar
lagi tiap 8 detik.

---

## 30. Backup Data Per-Bisnis

Jalur bagi pemilik bisnis untuk mengeluarkan seluruh datanya sendiri dari AXION.
Berbeda dari ekspor laporan (§ export PDF/Excel di `src/lib/export.ts`) yang
mengeluarkan *hasil kalkulasi*, backup mengeluarkan *data mentah* — transaksi,
jurnal, akun, kontak, katalog, booking, invoice — dalam bentuk utuh.

Fitur ini **murni baca**. Tidak ada migrasi, tidak menyentuh logic akuntansi,
dan tidak menulis apa pun ke database.

### 30.1 Bentuk keluaran

Dua format dari satu sumber data yang sama:

| Format | Sifat | Untuk |
|--------|-------|-------|
| JSON | Fidelitas penuh — JSONB, relasi, tipe data utuh | Format kanonik; fondasi restore di masa depan |
| Excel (.xlsx) | Lossy — kolom JSONB diringkas jadi teks | Dibaca & diaudit manusia |

Envelope JSON ber-versi (`schema_version`), berisi `counts` per tabel dan daftar
`excluded` — sehingga file backup bisa diverifikasi tanpa membedah isinya, dan
pembacanya tahu persis apa yang sengaja **tidak** ada di dalamnya.

Nama file: `axion-backup-{slug-bisnis}-{YYYY-MM-DD}.{json,xlsx}`

### 30.2 Manifest — aturan yang wajib dipatuhi

`src/lib/backup/manifest.ts` adalah sumber kebenaran tunggal.

> **SETIAP tabel baru di schema `public` wajib didaftarkan** — entah ke
> `BACKUP_MANIFEST` (ikut dibackup) atau ke `BACKUP_EXCLUSIONS` (tidak, dengan
> alasan tercatat). Tidak ada opsi ketiga.

Aturan ini ditegakkan mesin, bukan disiplin: `tests/unit/backupManifest.test.ts`
memegang snapshot seluruh tabel dan **gagal** begitu ada tabel yang belum
diputuskan nasibnya. Tanpa penjaga itu, backup akan membusuk diam-diam tiap kali
skema bertambah — dan baru ketahuan justru saat backup-nya dibutuhkan.

Per 28 Agustus 2026: 36 tabel ikut, 13 dikecualikan (total 49).

### 30.3 Scoping — tiga bentuk

| `scope.kind` | Cara menyaring | Contoh |
|--------------|----------------|--------|
| `root` | `.eq('id', businessId)` | `businesses` |
| `direct` | `.eq('business_id', businessId)` | `transactions`, `accounts` (27 tabel) |
| `via` | `.in(fk, <ID induk>)` | `journal_lines` lewat `transactions` (8 tabel) |

Entri `via` punya `order` lebih besar daripada induknya, dan
`orderedManifest()` menjamin induk selalu diambil lebih dulu.

`profiles` memakai `parentKey` khusus (`user_business_roles.user_id`) dan
**kolomnya dibatasi** ke `id, full_name, avatar_url` — cukup untuk menerjemahkan
`created_by`/`user_id` jadi nama terbaca, tanpa memuat PII lain.

### 30.4 Paginasi & chunking — dua kegagalan senyap

Keduanya menghasilkan backup yang tampak "sukses" tapi tidak lengkap, jadi
keduanya diuji di `tests/unit/backupCollect.test.ts`:

1. **Batas 1000 baris PostgREST.** Semua tabel diambil per halaman via `.range()`.
   `.order('id')` bukan kosmetik — tanpa ORDER BY yang stabil, LIMIT/OFFSET di
   Postgres boleh mengembalikan urutan berbeda tiap halaman, membuat baris
   terlewat atau terhitung dua kali. Semua tabel yang dibackup ber-PK `id`.
2. **Panjang URL pada `.in()`.** Filter PostgREST dikirim lewat query string.
   Bisnis terbesar di produksi punya >3.000 transaksi; daftar UUID sebanyak itu
   tidak muat di satu URL, jadi dipecah `IN_CHUNK_SIZE = 150`.

Logikanya sengaja tinggal di `src/lib/backup/collect.ts`, bukan di route handler,
supaya bisa diuji dengan client palsu tanpa database.

### 30.5 Yang sengaja tidak disertakan

| Alasan | Tabel |
|--------|-------|
| `credentials` | `channel_integrations`, `business_ecommerce_connections`, `telegram_connections`, `google_sheets_connections` |
| `cache` | `financial_summary_cache`, `business_transaction_versions`, `market_data_cache`, `ocr_scan_cache`, `ocr_usage`, `telegram_link_tokens`, `ecommerce_sync_logs`, `rate_limits` |
| `per-user` | `google_sheets_recent_files` |
| `deferred` | `audit_log` |

**`credentials` yang paling penting.** Tabel-tabel itu menyimpan token integrasi
terenkripsi. Kalau salah satunya ikut ke file yang diunduh user, itu bukan backup
— itu kebocoran kredensial. Tes manifest menguji keempatnya secara eksplisit,
termasuk memastikan alasannya tetap `credentials`.

**`audit_log` ditunda.** Tabel itu tidak punya `business_id`, hanya
(`table_name`, `record_id`). Menyaringnya per-bisnis berarti mencocokkan
`record_id` ke himpunan ID dari ~30 tabel lain: mahal, rawan meleset, dan
ukurannya (17,5rb baris) mendominasi file. Kandidat toggle opt-in tersendiri.

### 30.6 Excel — dua jebakan yang ditangani

- **Nama sheet maks 31 karakter.** Terpanjang saat ini `reconciliation_session_matches`
  (30) — muat, tapi guard truncate + dedupe tetap dipasang agar tabel baru tidak
  diam-diam menghasilkan file rusak.
- **Formula injection.** Nilai teks yang diawali `=`, `+`, `-`, `@`, tab, atau CR
  di-prefix apostrof. Data backup berisi input dari user dan pihak luar (nama
  kontak, isi pesan lead) yang tidak boleh tereksekusi saat file dibuka.

Konversi dikerjakan di browser (`src/lib/backup/toWorkbook.ts`, di-import
dinamis), bukan di server — route cukup mengirim JSON dan fungsi Vercel tetap
ringan.

### 30.7 Akses & lokasi UI

Route `GET /api/backup/[businessId]` memakai `createServerClient()` (RLS tetap
menyala sebagai jaring pengaman lapis kedua — **bukan** admin client) dan
menolak non-manager lewat `canManageBusiness()`. Investor bersifat read-only di
UI, tapi dump penuh tetap bukan haknya.

UI-nya di tab **Data** pada `/businesses/[id]/config` — bukan di `/settings`.
Konvensi repo: yang per-bisnis tinggal di konfigurasi bisnis (seperti
Instagram/WhatsApp), yang per-user tinggal di Pengaturan (Telegram, Google
Sheets). Lihat komentar di `src/components/google/GoogleSheetsCard.tsx`.

### 30.8 Belum dikerjakan

- **Restore.** Keputusan sadar: urutan FK, remap UUID, `created_by` yang menunjuk
  `auth.users` di tenant lain, dan trigger `log_audit_trail()` yang ikut menyala
  saat insert membuatnya jauh lebih berat dari backup. `schema_version` sudah
  disiapkan sebagai fondasinya. Bentuk teraman saat dibangun nanti: pulihkan
  sebagai bisnis **baru** (clone), bukan menimpa yang ada.
- **Backup terjadwal** (cron → Storage/Drive). Infrastruktur cron sudah ada
  (`/api/cron/sync-ical` + `vercel.json`), tinggal nebeng bila diperlukan.
- **Binary lampiran.** Mayoritas lampiran berupa URL eksternal; backup menyimpan
  URL-nya, bukan berkasnya.

### 30.9 File terkait

| File | Peran |
|------|-------|
| `src/lib/backup/manifest.ts` | Registry tabel + scope + urutan |
| `src/lib/backup/collect.ts` | Paginasi, chunking, eksekusi manifest |
| `src/lib/backup/toWorkbook.ts` | Envelope → workbook Excel |
| `src/lib/backup/types.ts` | Tipe envelope + `BACKUP_SCHEMA_VERSION` |
| `app/api/backup/[businessId]/route.ts` | Route handler (auth + gating) |
| `src/lib/api/backup.ts` | Klien browser + pemicu unduhan |
| `src/components/business/BackupCard.tsx` | UI tab Data |
| `tests/unit/backupManifest.test.ts` | Penjaga kelengkapan manifest |
| `tests/unit/backupCollect.test.ts` | Penjaga paginasi & chunking |

---

## 31. Export Transaksi (Import ⇄ Export)

Pasangan dari fitur import yang sudah ada. Sebelumnya data transaksi hanya bisa
**masuk** lewat Excel; sekarang bisa **keluar** juga.

Satu tombol di halaman Transaksi — label **"Import / Export"** — membuka modal
yang sama dengan empat tab: Smart Import, Import Lengkap, Channel CSV, dan
**Export**.

### 31.1 Kolom mengikuti data, bukan template import

Keputusan desain yang penting: kolom ekspor **tidak** meniru template Import
Lengkap.

Template import sengaja disederhanakan supaya orang mudah mengisi data baru —
ia tidak punya kolom kontak, nomor transaksi, mata uang asing, maupun baris
jurnal multi-line. Ekspor punya tugas kebalikannya: **mengeluarkan data yang
benar-benar ada**. Menyempitkan keluaran agar muat ke bentuk template justru
membuang data nyata (kontak yang tertaut ke transaksi, misalnya).

Konsekuensinya: file hasil ekspor **bukan** file yang dirancang untuk di-import
balik apa adanya. Itu pertukaran yang disengaja — kelengkapan didahulukan
daripada round-trip.

Sheet **Transaksi** (21 kolom): No Transaksi, Tanggal, Kategori, Kontak, Tipe
Kontak, Deskripsi, Jumlah, Mata Uang, Jumlah Asli, Kurs, Akun Debit + namanya,
Akun Kredit + namanya, Multi-line, Status, Kanal Penjualan, Rekonsiliasi,
Catatan, Akun (legacy), Dibuat.

Sheet **Jurnal** (hanya dibuat bila ada transaksi multi-line): satu baris per
baris jurnal — No Transaksi, Tanggal, Urutan, Kode & Nama Akun, Debit, Kredit,
Deskripsi Baris.

### 31.2 Multi-line: kolom kosong lebih jujur daripada kolom salah

Transaksi multi-line tidak muat di dua kolom Akun Debit/Kredit. Kolomnya
**dikosongkan**, bukan diisi salah satu baris jurnal — memaksakan satu baris ke
sana menghasilkan file yang terbaca sebagai transaksi yang salah. Kolom
`Multi-line` menandai barisnya, dan detail lengkapnya ada di sheet Jurnal.

### 31.3 Kontak: relasi diutamakan, `name` jadi cadangan

`contact.name` (relasi AR/AP) dipakai lebih dulu; kolom teks bebas `name`
warisan lama jadi cadangan, supaya transaksi lama yang belum ditautkan ke
kontak tidak keluar kosong.

**Kolom "Tipe Kontak" membedakan dua keadaan yang berbeda:**

| Keadaan | Isi sel |
|---------|---------|
| Tertaut ke kontak | tipe aslinya (`customer`, `vendor`, …) |
| Punya `name` tapi tanpa `contact_id` | `(belum ditautkan)` |
| Tidak ada nama sama sekali | kosong |

Per 28 Agustus 2026, **994 dari 1.495 transaksi aktif (66%) belum punya
`contact_id`** — hanya `name` teks bebas. Sel kosong akan terbaca ambigu
("datanya hilang?"), padahal jawabannya "transaksi ini belum ditautkan ke
kontak". Perbedaan itu ditulis eksplisit supaya pembacanya tahu ini soal
penautan, bukan data yang lenyap.

### 31.3a Relasi `contact` sempat tidak pernah di-join

Bug yang ditemukan saat memverifikasi hasil ekspor: **tidak satu pun** query
transaksi di `src/lib/api/transactions.ts` menyertakan embed `contact`, padahal
`Transaction.contact` sudah lama ada di tipe dan dipakai beberapa konsumen.
Akibatnya `tx.contact` selalu `undefined`, dan setiap pembacanya diam-diam
jatuh ke jalur cadangan.

Dampaknya melampaui fitur ekspor:

- `useArApAging.ts` — `contactType` di halaman AR/AP selalu `null`
- `invoiceFromTransaction.ts` — `customerPhone` pada invoice selalu kosong

Query baca (`getTransactions`, `getTransactionsPaginated`,
`getTransactionsForExport`; `getTransactionsByDateRange` dihapus 11 Des 2026) kini menyertakan
`contact:business_contacts!transactions_contact_id_fkey(*)`.

> Embed PostgREST tidak diperiksa TypeScript maupun build — nama constraint yang
> salah baru gagal saat runtime, dan relasi yang **hilang** tidak gagal sama
> sekali: ia hanya mengembalikan `undefined` diam-diam. Saat menambah konsumen
> `tx.<relasi>`, pastikan query-nya benar-benar meng-embed relasi itu.

### 31.4 Pengambilan data — dua hal yang dijaga

1. **Selalu lengkap.** `getTransactionsForExport()` di
   `src/lib/api/transactions.ts` memakai `fetchAllRows()`, sama dengan
   `getTransactions()` (Issue #50). Response PostgREST terpotong di 1000 baris;
   tanpa itu, bisnis yang tumbuh besar akan menghasilkan file yang tampak sukses
   padahal tidak lengkap. Hasilnya diurutkan dari tanggal terlama.
2. **Pratinjau pakai count murni.** `countTransactionsForExport()` memakai
   `head: true` + `count: 'exact'`. Pratinjau dihitung ulang tiap filter
   berubah; menariknya lewat query lengkap berarti mengunduh ribuan baris
   berikut join akun & jurnal hanya untuk menampilkan satu angka.

Tab Export mengambil datanya sendiri, **bukan** memakai daftar yang sedang
tampil di halaman — yang di layar sudah terpotong paginasi dan filter tab.

### 31.5 Filter & format

Periode (semua waktu / rentang tanggal) dan status (semua / posted / draft).
Jumlah yang akan terunduh ditampilkan sebelum tombol ditekan.

- **Excel (.xlsx)** — dua sheet, format lengkap.
- **CSV** — hanya sheet Transaksi; format satu-tabel tidak bisa membawa sheet
  Jurnal. Diberi BOM UTF-8 agar Excel di Windows membaca karakter non-ASCII
  dengan benar.

Sama seperti backup (§30), nilai teks yang diawali `=`, `+`, `-`, `@`, tab,
atau CR di-prefix apostrof — deskripsi, nama kontak, dan catatan berasal dari
input user.

### 31.6 File terkait

| File | Peran |
|------|-------|
| `src/lib/transactionExport.ts` | Baris & workbook ekspor |
| `src/lib/api/transactions.ts` | `getTransactionsForExport()`, `countTransactionsForExport()` |
| `src/components/transactions/TransactionExportTab.tsx` | UI tab Export |
| `src/components/transactions/TransactionImportModal.tsx` | Modal induk (4 tab) |
| `tests/unit/transactionExport.test.ts` | Penjaga kolom & keamanan sel |

---

## 32. Galeri Lampiran (lintas transaksi)

Lampiran transaksi sebelumnya hanya bisa dilihat satu-per-satu: buka transaksi,
buka detailnya, baru bukti dokumennya terlihat. Galeri ini membalik arahnya —
**semua bukti dokumen satu bisnis dalam satu halaman**, dengan transaksi asalnya
sebagai keterangan, bukan sebaliknya.

Batas lampiran per transaksi juga dinaikkan dari **3 → 5 file** (`MAX_FILES` di
`src/lib/storage/attachments.ts`). Angka itu satu-satunya sumber kebenaran:
kuota, pesan error, dan teks "up to N files" di dropzone semuanya membacanya.
Tidak ada validasi jumlah di server — batasnya murni UI, sama seperti sebelumnya.

### 32.1 Lokasi: menumpang halaman Transaksi, bukan menu sidebar baru

Galeri duduk di `/transactions/attachments` — **sub-route** halaman Transaksi,
bukan entri sidebar. Alasannya: lampiran tidak pernah berdiri sendiri, ia selalu
milik sebuah transaksi. Menaruhnya sebagai menu tingkat atas akan menyiratkan
"arsip dokumen" yang berdiri sendiri, padahal isinya bergantung penuh pada
transaksi.

Tiga pintu masuk, tidak satu pun menambah baris di sidebar:

| Pintu | Di mana | Untuk siapa |
|-------|---------|-------------|
| Tombol "Galeri Lampiran" | Header halaman `/transactions` | Semua role — sengaja **di luar** gate `canManageTransactions`, investor boleh melihat bukti meski tidak boleh mencatat |
| Tautan di blok "Source of Document" | Modal detail transaksi | Saat melihat satu bukti, orang justru teringat mencari yang lain |
| Hasil pencarian ⌘K | `searchablePages` di `app/(dashboard)/layout.tsx` | Tanpa ini fitur praktis tersembunyi |

### 32.2 Dua tab: Gambar vs File

Tab memisahkan lampiran gambar (foto nota, struk, bukti transfer) dari lampiran
file (PDF: faktur, kuitansi, kontrak) — dua cara baca yang berbeda: gambar
dipindai mata sebagai grid thumbnail, PDF dibaca sebagai daftar nama file.

Penentuan jenis ada di `getAttachmentKind()` dan **tidak boleh** bersandar pada
satu field saja:

1. `mime_type` mengandung `pdf` → file. Dicek **pertama**.
2. `mime_type` berawalan `image/` → gambar.
3. Ekstensi nama file (`.jpg/.png/.webp/…`) → gambar. Cadangan untuk lampiran
   lama yang mime-nya kosong.
4. `resource_type` Cloudinary → cadangan terakhir.

Urutannya penting: di data produksi ada **41 lampiran PDF yang tersimpan dengan
`resource_type: 'image'`** (warisan upload sebelum `/auto/upload` dipakai).
Menguji `resource_type` lebih dulu akan melempar puluhan PDF ke tab Gambar dan
merender thumbnail yang tidak akan pernah muncul. Dijaga oleh
`tests/unit/attachmentGallery.test.ts`.

### 32.3 Pengambilan data — ramping, disaring di server, terpaginasi

`getTransactionsWithAttachments()` sengaja **bukan** `getTransactions()`:

- **Proyeksi ramping, tanpa join.** Galeri hanya perlu identitas transaksi
  sebagai keterangan kartu. Menarik akun debit/kredit + baris jurnal berarti
  mengunduh berkali lipat data untuk ditampilkan sebagai satu baris teks.
- **Filter di server** lewat `.or('meta->attachments.not.is.null,meta->attachment.not.is.null')`
  — pola yang sama dipakai `bookings.ts`. Pada data saat ini itu memangkas 1.587
  transaksi menjadi ~200 baris yang benar-benar punya lampiran.
- **Lewat `fetchAllRows()`.** Response PostgREST terpotong di 1000 baris; galeri
  yang diam-diam kehilangan lampiran lama adalah jenis kegagalan yang paling sulit
  disadari.

Format lama (`meta.attachment` tunggal) tetap dibaca sebagai fallback — 56
transaksi masih memakainya.

Urutan kartu mengikuti **tanggal transaksi**, bukan waktu unggah: galeri ini
dibaca sebagai arsip bukti, jadi nota bulan lalu yang baru diunggah hari ini
tetap duduk di bulan lalu.

### 32.4 Biaya signed URL — dua peredam

Setiap lampiran Cloudinary `authenticated` butuh satu permintaan tanda tangan ke
server sebelum bisa dirender. Satu halaman galeri karena itu berpotensi memicu
ratusan request sekaligus. Dua peredam:

1. **Cache signed URL** (`signedUrl.ts`) — signature Cloudinary di route
   `cloudinary-sign` bersifat statis (tanpa `auth_token`/TTL), jadi hasilnya aman
   disimpan selama tab hidup. Yang di-cache adalah *promise*-nya, supaya N kartu
   atas file yang sama hanya memicu satu request; entry dibuang kalau gagal.
   Legacy Supabase Storage **tidak** ikut di-cache — signed URL-nya ber-TTL.
2. **Thumbnail baru di-mount saat mendekati viewport** (IntersectionObserver,
   `rootMargin: 300px`) dan render dibatasi 48 kartu per klik "Muat lebih banyak".

### 32.5 File terkait

| File | Peran |
|------|-------|
| `app/(dashboard)/transactions/attachments/page.tsx` | Halaman galeri: tab, pencarian, grid, kartu |
| `src/hooks/useAttachmentGallery.ts` | Fetch + ratakan jadi daftar per-file, `getAttachmentKind()`, filter tab/pencarian |
| `src/lib/api/transactions.ts` | `getTransactionsWithAttachments()` |
| `src/components/transactions/AttachmentLightbox.tsx` | Penampil layar penuh (panah kiri/kanan menjelajah seluruh daftar terfilter) |
| `src/components/transactions/SignedAttachmentViewers.tsx` | Primitif render ber-signed-URL, dipakai bersama modal detail transaksi |
| `src/lib/storage/attachments.ts` | `MAX_FILES` (5), validasi file |
| `tests/unit/attachmentGallery.test.ts` | Penjaga klasifikasi jenis & batas 5 file |

---

## 33. Site CMS — Konten Halaman Publik (migr 151)

Landing page, metadata SEO, halaman legal, dan indeks blog/market-insights tadinya
hardcode di kode: mengganti satu kalimat butuh commit + deploy. Sekarang ISI-nya
di DB dan disunting platform admin dari `/admin`.

### 33.1 Pola: section slot, bukan page builder

Yang pindah ke DB hanya isi — teks per bahasa, urutan section, flag on/off,
target link, sumber gambar. Layout, animasi, warna, dan komponen interaktif
(`SingleSourceOfTruth`, `OmnichannelSection`, `HealthScoreCalculator`) tetap di
kode.

Alasannya: desain landing page ini bespoke (grid berbeda tiap section +
framer-motion). Kebebasan penuh membuatnya gampang rusak, dan biaya
implementasinya berlipat. Menambah tipe section = tambah entri di
`src/lib/site/types.ts` + renderer-nya.

**Link mengikuti tujuannya.** Menyembunyikan section otomatis menghilangkan menu
navbar dan tombol hero yang menunjuk ke jangkarnya — link yang diklik lalu tidak
terjadi apa-apa lebih membingungkan daripada link yang tidak ada. Aturannya satu
tempat di `src/lib/site/landingNav.ts`, dipakai renderer maupun editor; editor
menampilkan penanda kuning supaya centang "Tampilkan menu ini" tidak terlihat
rusak. Section dianggap absen kalau `visible` mati ATAU key-nya tidak ada di
`sectionOrder`. Link non-anchor (`/blog`) tidak terpengaruh.

**Konsekuensi yang diterima sadar:** kelas pembungkus section diikat ke KEY-nya
(`SECTION_SHELL` di `LandingPageClient.tsx`), bukan ke posisi. Kalau admin menukar
urutan sampai dua section bertinta (omnichannel & health) berdampingan, keduanya
tampil sebagai satu blok abu panjang. Mengikat tinta ke posisi akan mengubah
tampilan yang sekarang, karena urutan default bukan alternasi.

### 33.2 Dua otoritas yang sengaja dipisah

| Fungsi | Cakupan | Dipakai untuk |
|--------|---------|---------------|
| `is_business_manager(bid)` | per-bisnis | data & pengaturan satu bisnis |
| `is_platform_admin()` | seluruh platform | konten situs publik |

Migrasi 072 sengaja mencabut semua policy superadmin global sehingga superadmin
jadi **membership-scoped**: berkuasa di bisnis yang dia ikuti, bukan di seluruh
platform. Konten axionventura.com bukan milik bisnis mana pun, jadi butuh gerbang
tingkat platform tersendiri.

**Jangan gabungkan keduanya.** `is_business_manager` yang ikut memberi akses CMS
akan membuat setiap manager bisnis bisa mengubah landing page.

Gerbangnya aman dipakai karena migrasi 089 memasang trigger
`prevent_default_role_self_promotion` — user terautentikasi tidak bisa menaikkan
`profiles.default_role`-nya sendiri ke `superadmin`.

**Tiga lapisan, bukan satu:**
1. RLS `site_pages` / `site_posts` / `site_page_versions` → `is_platform_admin()`
2. `requirePlatformAdmin()` di setiap route handler
3. Gate Server Component di `app/(dashboard)/admin/layout.tsx` → `notFound()`

Menu sidebar yang disembunyikan lewat `isSuperadmin` cuma kerapian UI, **bukan
penjagaan** — itu keputusan di browser.

### 33.3 Skema (migrasi 151)

| Tabel | Isi |
|-------|-----|
| `site_pages` | Satu baris per halaman. `draft_content` disunting, `published_content` dibaca publik |
| `site_page_versions` | Snapshot tiap publikasi, append-only, untuk rollback |
| `site_posts` | Artikel `/blog` & `/market-insights`, status `draft`/`published` |

`page_key`: `landing`, `seo`, `privacy`, `terms`, `blog_index`, `market_insights`.

Konten disimpan sebagai SATU dokumen JSONB per halaman, bukan satu baris per
section — penyuntingan selalu menyentuh halaman utuh, jadi draft → publish atomik
(satu UPDATE) dan rollback cuma menyalin balik satu nilai.

**Publik TIDAK diberi SELECT sama sekali**, termasuk untuk konten yang sudah
dipublikasikan. Kalau anon boleh SELECT, `draft_content` ikut terbaca lewat REST
Supabase. Jalur baca publik lewat `createAdminClient()` di dalam `unstable_cache`
yang hanya pernah mengeluarkan `published_content` — pola yang sama dipakai
`/api/stats`.

### 33.4 Jaring pengaman: merge di atas default kode

Halaman publik SELALU dirender dari `mergeSiteContent(DEFAULTS, dbContent)`.
Baris DB kosong, key hilang karena skema berkembang, JSONB rusak sebagian, atau
Supabase tak terjangkau → halaman tetap tampil utuh dengan teks kode. Landing page
tidak pernah blank gara-gara CMS.

**Aturan merge: object di-merge rekursif, ARRAY DIGANTI UTUH.**

Array sengaja tidak di-merge per elemen. Kalau ikut di-merge, admin tidak akan
pernah bisa MENGHAPUS item — menghapus item ke-3 dari daftar fitur akan
memunculkan kembali item ke-3 milik default. Aturan ini juga yang membuat
`sectionOrder` benar-benar bisa menyembunyikan section.

Default ada di `src/lib/site/defaults/` — `landing.ts`, `seo.ts`, `privacy.ts`,
`terms.ts`, `collections.ts`. **Jangan mengosongkan nilai di situ untuk "menghapus"
sesuatu dari halaman** — kosongkan lewat `/admin`. Menghapus key di default malah
membuat nilai dari DB ikut diabaikan.

### 33.5 Alur draft → pratinjau → publikasikan

Tiga langkah, bukan "simpan = tayang". Landing page adalah muka publik
axionventura.com; typo yang langsung tayang mahal.

- `PUT /api/admin/site/[pageKey]` — simpan draft, tidak menyentuh yang tayang
- `POST .../publish` — draft → published + snapshot versi + `revalidateTag(tag, 'max')`
- `GET/POST .../versions` — daftar & pulihkan versi **ke draft**, bukan langsung tayang

Publish memvalidasi ULANG, tidak hanya saat simpan: draft bisa berasal dari
dokumen lama yang tersimpan sebelum skema berubah, dan publish adalah satu-satunya
titik yang menentukan apa yang dilihat publik.

Publish juga menormalkan `draft_content` ke hasil merge tervalidasi, supaya badge
"ada perubahan belum dipublikasikan" tidak menyala terus setelah publish.

Pratinjau di route sendiri (`/preview/landing`), **bukan `/?preview=1`**: membaca
searchParams di `app/page.tsx` akan memaksa landing page jadi dynamic rendering
untuk SEMUA pengunjung demi fitur yang dipakai satu orang. `/` tetap statis (○).

### 33.6 Keamanan input

Nilai dari form admin berakhir di atribut `href` halaman publik, jadi form ini
berpotensi jadi jalur **stored XSS** bagi setiap pengunjung. Yang menutupnya:

- `safeHref` (Zod, `validation.ts`) menolak `javascript:`, `data:`, dan
  protocol-relative `//evil.com`. Hanya path relatif, anchor, http(s), mailto.
- `isSafeHref` (`inlineMarkup.ts`) memvalidasi ULANG saat render — dokumen yang
  tersimpan sebelum aturan itu ada tidak pernah lewat validasi tulis.
- Teks panjang memakai subset markup inline (`**tebal**`, `*miring*`, `` `kode` ``,
  `[teks](url)`), **bukan HTML mentah**. Tidak ada `dangerouslySetInnerHTML` di
  jalur konten CMS mana pun.

Batasan yang disengaja: URL berhenti di tanda tutup kurung pertama (sama seperti
markdown), jadi URL ber-tanda kurung tidak didukung. URL yang terpotong pun tetap
gagal saringan, jadi tidak ada yang lolos ke `href`.

### 33.6a Unggah gambar dari editor (5 Des 2026)

Field gambar di editor (logo & foto sampul bisnis portofolio, tangkapan layar,
sampul artikel) memakai `ImageField`: admin mengunggah file langsung, atau tetap
menempel URL. Hasil unggahan hanya **mengisi draft** — sama persis dengan URL yang
ditempel — jadi skema, merge, dan alur publikasi tidak berubah.

Alur: `GET /api/admin/site/upload-sign` (`requirePlatformAdmin`) menandatangani
`{ folder: 'axion/site', timestamp }` → browser mengirim file **langsung** ke
Cloudinary → `secure_url` masuk draft. Byte file tidak lewat server kita (batas
body Vercel 4,5 MB tidak berlaku; batas di klien 10 MB).

Keputusan yang disengaja:
- **Signed, bukan preset unsigned** galeri link-in-bio — preset itu terbaca di
  bundle JS dan bisa dipakai siapa saja. Yang dijaga di sini adalah *siapa* yang
  boleh mengunggah; filenya sendiri publik (`type: upload`), karena memang untuk
  halaman depan. Beda dengan lampiran transaksi yang `type: authenticated`.
- **HEIC/TIFF** diberi transformasi URL (`toDisplayUrl`): foto → `f_jpg`,
  logo → `f_png` supaya transparansi logo tidak berubah jadi kotak putih.
- **Gambar lama tidak dihapus** saat diganti — versi terbit sebelumnya dan
  riwayat versi (rollback) bisa masih menunjuk ke sana.

### 33.7 Halaman legal: satu bahasa, dan kenapa

`/privacy` & `/terms` **satu bahasa (Indonesia)**, sesuai versi yang selama ini
tayang. Menerjemahkan dokumen yang mengikat secara hukum butuh penerjemah, bukan
field kosong di form admin.

Karena itu `ContentBlock` juga satu bahasa. Kebahasaan ditangani satu tingkat di
atas: artikel menyimpan `body` terpisah per bahasa (`SitePostContent.locales`).
Menempelkan dua bahasa ke setiap blok akan memaksa keduanya punya struktur
paragraf identik — asumsi yang tidak berlaku untuk prosa panjang.

⚠️ **Kedua URL ini diverifikasi Google saat consent screen OAuth dipublish ke
production.** Menghapus bagian tentang data Google, izin `drive.file`, atau
komitmen *Limited Use* bisa membuat verifikasi ditolak dan login Google pengguna
ikut terdampak. Route-nya wajib tetap statis dan tetap `index: true`. Editor di
`/admin` memasang peringatan ini di layar.

### 33.8 Blog: artikel kode & artikel CMS hidup bersama

Artikel yang sudah ada **tetap di kode** (`src/lib/blog/posts.ts` +
`app/blog/<slug>/page.tsx`) karena body-nya JSX bespoke 400+ baris yang sudah
terindeks Google. Menyandikannya ulang jadi blok berarti mengorbankan halaman yang
sudah bekerja demi keseragaman internal.

Indeks `/blog` MENGGABUNGKAN dua sumber lewat `getPostSummaries()`, terurut dari
yang terbaru; bagi pembaca keduanya tidak terlihat bedanya. Sitemap juga memuat
keduanya.

**Jebakan yang ditutup:** route statis `app/blog/<slug>/page.tsx` menang atas
`[slug]` di Next.js, jadi artikel CMS dengan slug yang sama akan tersimpan rapi di
DB tapi **tidak pernah bisa dibuka** — gagal diam-diam. `isCodePostSlug()` menolak
slug itu di route admin.

Artikel memakai satu kolom `status`, bukan draft→publish dua tingkat seperti
halaman: halaman selalu ada di situs dan yang berubah hanya isinya, sedangkan
artikel bisa memang belum layak tayang.

`/market-insights` hanya kepala halamannya yang dikelola CMS. Isinya — kurs, makro,
berita — data hidup dari API eksternal lewat `src/lib/marketData/service.ts`.

### 33.9 Yang SENGAJA tidak dikelola CMS

| Hal | Alasan |
|-----|--------|
| `metadataBase`, `icons`, `alternates.canonical`, `verification` | Terikat domain & berkas `/public`; salah ketik merusak seluruh situs tanpa gejala yang kelihatan saat menyunting |
| Target link `/privacy` & `/terms` di footer | Diverifikasi Google; hanya labelnya yang bisa diubah |
| Angka statistik trust strip | Dihitung dari data platform (`/api/stats`); hanya labelnya |
| Kurasi logo marquee | Sudah ada: toggle `businesses.show_in_logo_slide` per bisnis |
| Layout, animasi, warna | Lihat §33.1 |

### 33.10 File kunci

| File | Peran |
|------|-------|
| `database/migrations/151_site_cms.sql` | `is_platform_admin()`, 3 tabel, RLS, seed baris halaman |
| `src/lib/site/types.ts` | Bentuk semua dokumen konten |
| `src/lib/site/merge.ts` | Jaring pengaman merge (array diganti utuh) |
| `src/lib/site/validation.ts` | Skema Zod ketat + `safeHref` |
| `src/lib/site/server.ts` | Jalur baca publik (`unstable_cache` + admin client) |
| `src/lib/site/posts.ts` | Artikel; penggabungan kode + CMS, `isCodePostSlug` |
| `src/lib/site/inlineMarkup.ts` | Parser subset markup, `isSafeHref` |
| `src/lib/site/cache.ts` | Tag cache CMS (terpisah dari `publicPageCache.ts`) |
| `src/lib/api/server/platformAdmin.ts` | `requirePlatformAdmin()`, `isPlatformAdmin()` |
| `src/lib/site/imageUpload.ts` | Unggah gambar situs: validasi file, signed upload, `toDisplayUrl` (§33.6a) |
| `app/api/admin/site/upload-sign/route.ts` | Tanda tangan unggahan Cloudinary — platform admin saja |
| `src/components/landing/LandingPageClient.tsx` | Renderer template SaaS |
| `src/components/landing/portfolio/PortfolioLandingClient.tsx` | Renderer template Portofolio (§33.11) |
| `src/components/landing/LandingFooter.tsx` | Footer bersama kedua template (link legal) |
| `src/lib/site/defaults/portfolio.ts` | Isi bawaan template Portofolio |
| `src/components/admin/PortfolioEditor.tsx` | Form template Portofolio + impor bisnis |
| `src/components/legal/ContentBlocks.tsx` | Renderer blok konten |
| `src/hooks/useSiteEditor.ts` | State editor: draft / savedDraft / isDirty / hasUnpublishedChanges |
| `tests/unit/siteCms.test.ts` | 22 test: `parseInlineMarkup` & `mergeSiteContent` |
| `tests/unit/landingPortfolio.test.ts` | 15 test: kompatibilitas `variant`, skema portofolio, penekanan `*kata*`, host gambar |
| `tests/unit/siteImageUpload.test.ts` | 6 test: validasi file unggahan & konversi format HEIC |

### 33.11 Template halaman depan: SaaS ↔ Portofolio (5 Des 2026)

`/` bisa menampilkan salah satu dari dua template, dipilih platform admin di
**/admin/landing → "Template halaman depan"**:

| `variant` | Renderer | Isi |
|-----------|----------|-----|
| `saas` (default) | `LandingPageClient` | Landing produk AXION — accounting engine, SSOT, omnichannel, ecommerce, health score |
| `portfolio` | `PortfolioLandingClient` | Etalase bisnis yang dibangun & dijalankan Katalis Ventura |

**Satu dokumen, bukan `page_key` baru.** `LandingContent` mendapat dua field:
`variant` dan `portfolio` (seluruh isi template Portofolio). Konsekuensinya:
- Ganti template = satu publikasi atomik, ikut riwayat versi & rollback yang sama.
- Tidak butuh migrasi: dokumen lama tanpa `variant` di-merge di atas default
  `variant: 'saas'`, jadi halaman depan **tidak pernah berganti sendiri**.
- Isi template yang tidak aktif tetap tersimpan & tervalidasi; bisa disiapkan
  dulu, dinyalakan belakangan.
- `footer` dipakai bersama lewat `LandingFooter` — link `/privacy` & `/terms`
  (diverifikasi Google, §33.7) wajib terjangkau dari `/` apa pun templatenya.

**Pratinjau tanpa mengaktifkan:** `/preview/landing?variant=portfolio` merender
template itu dari draft tanpa mengubah `variant` di draft. Editor mengarahkan
tombol Pratinjau ke tab yang sedang disunting.

**SEO.** Saat `variant = portfolio`, `app/page.tsx#generateMetadata` memakai
`portfolio.seo.title/description`. `openGraph` & `twitter` ditulis ulang utuh
(gambar diambil dari dokumen `seo`) karena metadata Next di-merge dangkal per key —
objek `openGraph` dari halaman mengganti milik layout, jadi gambar/url/siteName
hilang kalau hanya title/description yang dikirim. `/` tetap statis (○).

**Daftar bisnis (`sections.ventures.items`) adalah isi CMS, bukan view data
bisnis.** Tombol "Impor dari bisnis di AXION" di editor mengisi awal kartu dari
`/api/public-businesses` (nama, sektor, kota, logo, foto galeri pertama, link
`/slug`); setelahnya isinya milik CMS. Disengaja: deskripsi portofolio ditulis
untuk calon partner, dan bisnis yang tampil di sini adalah keputusan editorial,
bukan semua yang `is_public`. Tahun berdiri dikosongkan di default karena
`businesses.created_at` = tanggal daftar ke AXION, bukan tanggal berdiri.

**Keamanan input** mengikuti §33.6: `href` kartu/CTA lolos `safeHref` saat tulis
(string kosong = tanpa tombol) dan `isSafeHref` lagi saat render. Gambar dari host
di luar `images.remotePatterns` dirender `unoptimized` (`canOptimizeImage`) —
`next/image` melempar error untuk host tak terdaftar, dan satu URL salah tempel
tidak boleh menjatuhkan halaman depan.

**Motion** lebih ekspresif dari template SaaS (judul kinetik, kartu bertumpuk,
rel mendatar, marquee berkecepatan scroll, smooth scroll Lenis) — aturannya di
`docs/DESIGN_SYSTEM.md` §8.6.

---

## 34. Rate Card Halaman Publik (migr 152)

Daftar harga layanan/produk di halaman bio `/[slug]`, berdampingan dengan kartu
"Book Your Spot" (§29). Kasus pertama: **Telcantik**, yang menjual Paid Promote
per Story/Feeds. **Dampak akuntansi: nol** — tidak ada tulisan ke ledger;
didokumentasikan di sini karena menumpang fondasi yang sama dengan §27 (katalog)
dan §29 (halaman publik).

### 34.1 Yang digantikan: rate card sebagai gambar

Sebelum ini, rate card ditempel sebagai **gambar** di showcase. Akibatnya: tidak
terbaca screen reader, tidak bisa disalin calon klien, tidak terindeks, dan tiap
kali harga berubah harus diedit di aplikasi desain lalu di-upload ulang. Karena
itu komponen publiknya memakai `<dl>` — tiap baris pasangan nama→harga yang
betulan, bukan dua kolom yang kebetulan sejajar.

### 34.2 Keputusan arsitektur: wire dari katalog, BUKAN tabel baru

Sumber barisnya `catalog_items`, mengikuti preseden Produk Unggulan (migr 111).

Alasannya sama dengan penolakan ledger paralel di §28.1: **harga yang dipajang
ke publik wajib harga yang sama dengan yang dipakai picker transaksi EARN**.
Tabel rate card sendiri akan jadi sumber harga KEDUA yang bisa menyimpang diam-
diam — persis kelas bug yang paling mahal dideteksi, karena tidak ada yang
error, cuma angkanya beda.

Konsekuensi yang disengaja: **mengubah harga = mengubah item di Katalog**, bukan
mengetik ulang angka di konfigurasi halaman publik.

Kenapa tidak memakai Produk Unggulan saja: bentuknya menjawab pertanyaan
berbeda. Produk Unggulan = kartu ber-foto untuk 1–3 item (etalase); Rate Card =
daftar padat 2–12 baris tanpa gambar (referensi harga).

### 34.3 Skema (migrasi 152)

Empat kolom di `business_omni_channels`, nol tabel baru → nol policy RLS baru:

| Kolom | Catatan |
|-------|---------|
| `show_rate_card` | BOOLEAN, default **false** — tidak ada halaman existing yang berubah |
| `rate_card_item_ids` | UUID[], urutan array = urutan tampil (pola `featured_item_ids`) |
| `rate_card_title` | NULL → fallback `"Rate Card"` di kode |
| `rate_card_note` | Catatan kaki, mis. "Harga belum termasuk pajak" |

Kartu hanya tampil bila `show_rate_card` **dan** daftar itemnya tidak kosong.
Item yang dinonaktifkan/di-soft-delete di Katalog otomatis rontok (query publik
menyaring `is_active` + `deleted_at`), jadi id basi tidak pernah jadi baris
kosong.

### 34.4 Jalur data — satu query, bukan dua

Rate Card dan Produk Unggulan sama-sama membaca `catalog_items`, jadi id-nya
**digabung** (`[...new Set([...featuredIds, ...rateCardIds])]`) ke query yang
sudah ada di `fetchPublicPageData`, lalu dipetakan dua kali dari satu `Map`.

Ini bukan optimasi spekulatif: halaman `/[slug]` baru saja dibenahi khusus soal
TTFB 2,3–4,0 detik yang penyebabnya round trip berurutan ke Supabase. Menambah
satu round trip ke tabel yang SAMA demi kenyamanan menulis kode akan memakan
balik sebagian perbaikan itu.

### 34.5 Konfigurasi

`OmniChannelRateCardConfig` (section `rate-card`, surface `public-page`) —
kembar dari `OmniChannelFeaturedProductConfig`, dengan dua beda:

1. **Ada tombol naik/turun.** Di daftar harga, urutan punya arti; memilih lewat
   klik saja (seperti Produk Unggulan) tidak cukup. Item terpilih juga naik ke
   atas daftar, supaya urutan yang baru diatur tidak "hilang" di tengah daftar
   panjang dan tombolnya terasa tidak melakukan apa-apa.
2. **Tanpa gating sektor.** Daftar harga relevan untuk jasa, produk, maupun
   dagang — beda dari §29 yang di-gate `jasa` + `creative_agency` karena butuh
   tabel & halaman Lobby sendiri. Yang menentukan tampil cuma toggle-nya.

Link "Katalog" di section ini mengikuti hub per kategori usaha
(`jasa` → `/calendar`, lainnya → `/point-of-sales`).

**Panel pratinjau kanan sengaja tidak menampilkan Rate Card** — panel itu mock
parsial (galeri + widget + link cards); Produk Unggulan & kartu event juga tidak
ada di sana. Verifikasi lewat tombol buka halaman publik.

### 34.6 Invalidasi cache — lubang yang ikut ditambal (27 Nov 2026)

Dilaporkan: event sudah di-set `open`, status di dashboard benar, tapi kartunya
**tidak muncul** di halaman bio. Bukan bug logika — data & gating keduanya
benar. Penyebabnya: data `/[slug]` di-cache 60 detik (`unstable_cache`), dan
mutasi event ditulis **langsung lewat Supabase client** (`src/lib/api/events.ts`,
tanpa route handler), sehingga tidak ada satu pun tempat di server yang bisa
memanggil `revalidateTag`. Owner melihat halaman bio-nya kosong dan menyimpulkan
fiturnya rusak, padahal cuma perlu menunggu.

Perbaikannya `POST /api/omni-channel/[businessId]/revalidate` (auth +
`canManageBusiness`, cari slug, buang tag) yang dipanggil `revalidatePublicPage()`
setelah tiap mutasi event: ubah status, simpan sesi, tambah/hapus tanggal, pilih
pemenang, batalkan slot. Best-effort dan tidak di-await — aksinya sudah tersimpan
di DB, gagal membuang cache itu soal kesegaran, bukan kegagalan aksi.

**Aturan umumnya:** setiap jalur tulis client-side yang mengubah isi halaman
publik wajib memanggil `revalidatePublicPage()`. Yang masih terbuka: ubah harga
item di Katalog. Endpoint-nya sudah ada bila nanti perlu.

**60 detik bukan batas atas (diperbaiki 1 Jan 2027, Issue #68).** Entri yang lewat
60 detik, dan entri yang dibuang dengan `revalidateTag(tag, 'max')`, tetap
disajikan ke satu pengunjung lagi sambil diperbarui di belakang. Untuk Rate Card
dan isi halaman lain ini dibiarkan. Harga kalender tidak boleh begitu, jadi
memakai cache sendiri: menit berjalan ikut jadi kunci, dan dibuang dengan
`{ expire: 0 }`.

### 34.7 File terkait

| File | Peran |
|------|-------|
| `database/migrations/152_omnichannel_rate_card.sql` | 4 kolom di `business_omni_channels` |
| `src/components/omnichannel/OmnichannelRateCard.tsx` | Kartu publik (`<dl>`, warna brand) |
| `src/components/business/OmniChannelRateCardConfig.tsx` | Panel konfigurasi (pilih item + urutan + teks) |
| `app/[slug]/page.tsx` | Query katalog gabungan + proyeksi `PublicRateCardItem` |
| `app/api/omni-channel/[businessId]/revalidate/route.ts` | Buang cache halaman publik atas permintaan dashboard |
| `src/lib/api/omniChannel.ts` | `revalidatePublicPage()` best-effort |

---

## Appendix C: Glossary

| Term | Arti |
|------|------|
| Normal Balance | Sisi yang menambah saldo akun (DEBIT untuk Asset/Expense, CREDIT untuk Liability/Equity/Revenue) |
| Double-Entry | Setiap transaksi dicatat di minimal 2 akun: satu debit, satu credit |
| Chart of Accounts (CoA) | Daftar semua akun yang digunakan untuk mencatat transaksi |
| Retained Earnings | Akumulasi laba/rugi yang belum dibagikan (Revenue - Expenses) |
| CAPEX | Capital Expenditure - pengeluaran untuk membeli aset tetap |
| OPEX | Operating Expense - biaya operasional rutin |
| COGS / VAR | Cost of Goods Sold / Variable Cost - biaya yang berubah sesuai volume |
| Prive | Penarikan modal oleh pemilik untuk keperluan pribadi |
| RLS | Row Level Security - PostgreSQL feature untuk access control per-row |
| totalInterest | Subset dari FIN: hanya yang debit ke EXPENSE (bunga/biaya keuangan) |
| totalFin | Semua transaksi FIN termasuk equity/liability movements |
| Matching Principle | Prinsip akuntansi: beban dicatat pada periode yang sama dengan pendapatan terkait |
| Contra Account | Account dengan saldo berlawanan dari normal balance-nya |
