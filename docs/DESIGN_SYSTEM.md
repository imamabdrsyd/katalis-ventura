# AXION Design System

> **Live document** — setiap perubahan pada token, komponen kanonik, atau pattern UI wajib update dokumen ini di sesi yang sama.
> Source of truth untuk semua keputusan visual di Katalis Ventura (branding: **AXION**).
>
> Terakhir diupdate: 1 Januari 2027 (§4.3 `SlowLoading`, ikon halaman yang bergerak di atas skeleton untuk halaman yang memuatnya lama, tanpa kotak dan tanpa tulisan, sekaligus pengecualian keempat di §1.11; §1.13 ikon halaman baru perlu `motion`; §3.13 Filter & Pilih Banyak di Timeline pindah ke baris tab mulai `xl`; §3.9 nama tag menyusut lebih dulu daripada tab); sebelumnya 31 Desember 2026 (§3.14 nomor transaksi di dalam teks jadi tautan; §3.6 tombol kembali di header modal); sebelumnya 29 Desember 2026 (§1.13 ikon dua gaya kini juga di judul halaman, kartu KPI, dan kartu hub, menyala saat disorot atau terpilih; menu aktif bernama hitam tebal, bukan indigo; §3.9 batas bulan tanpa garis tebal; §4.1 ikon di judul halaman; §1.13 Pustaka Ikon di Pengaturan; §4.1 form dengan panel pilihan di samping: panelnya jadi deretan chip di bawah `lg`); sebelumnya 24 Desember 2026 (§4.1 bar atas aplikasi: urutan bagian yang menyusut di layar sempit; §1.13 ikon menu dua gaya, dipilih di Pengaturan, aksen indigo hanya saat disorot atau aktif; §4.1 teks aksi sekunder lebih halus; §1.11 menu sidebar terangkat saat disorot, `.nav-item`; §1.2 warna nominal: hanya pendapatan yang berwarna; §3.9 sel dipangkas `ClampedText`, arah kas, menu Tag; §4.1 aksi sekunder tanpa kotak di md+); sebelumnya 22 Desember 2026 (§3.13 garis pemisah antar hari di Timeline HP; §4.1 header dengan beberapa aksi; §3.13: panah detail & "pilih semua" hanya menyentuh baris yang tampil); sebelumnya 21 Desember 2026 (§3.13 Timeline transaksi, tampilan kedua di `/transactions`; hari yang sama: §3.12 `FlipCard` — kartu KPI dashboard berputar jadi popup asal angka, sekaligus pengecualian ketiga di §1.11; sebelumnya 5 Desember 2026: §1.11 pengecualian kedua: kartu lipat `SectionCard` beranimasi tinggi 0↔auto; §8.6 pola landing Portofolio — motion sinematik + serif display, pengecualian terdokumentasi dari §8.5.6; sebelumnya 4 Desember 2026: §1.4a palet tipe akun kini satu modul `accountTypeColors.ts`, §3.1 warna track toggle, §4.3 reduced-motion global, §7.1 anti-slop +5 pola; sebelumnya §5 famili neutral tunggal, §6 ambang tap target, §1.12 avatar, §4.6 kartu KPI hero, §8.5.5 varian panel gelap)

---

## 0. Product Identity

**AXION (Katalis Ventura)** — platform akuntansi dan pembukuan double-entry untuk UKM Indonesia.

- **Stack UI:** Next.js App Router + Tailwind CSS + TypeScript, tiga tema (Terang / Gelap / Midnight) via `next-themes` (class-based) — lihat §1.5
- **Bahasa UI:** Bahasa Indonesia (prioritas), English (fallback untuk istilah teknis)
- **Audience:** Pemilik UKM & investor — **bukan akuntan profesional**. UI harus terasa seperti aplikasi fintech modern, bukan software akuntansi enterprise
- **Nada visual:** Bersih, airy, ramah. Rounded-corners generous (xl/2xl), shadow ringan, transisi halus

---

## 1. Design Tokens

### 1.1 Warna Brand

Primary scale (indigo) — definisi di [tailwind.config.js](../tailwind.config.js):

```js
primary: {
  50:  '#eef2ff',
  100: '#e0e7ff',
  200: '#c7d2fe',
  300: '#a5b4fc',
  400: '#818cf8',
  500: '#6366f1',  // <-- primary default
  600: '#4f46e5',
  700: '#4338ca',
  800: '#3730a3',
  900: '#312e81',
}
```

**Aturan pakai:**
- `primary-500` untuk tombol utama, link aktif, fokus ring
- `primary-600` untuk hover state
- `primary-50/100` untuk background subtle (info banner, badge accent terang)
- `primary-400` di dark mode sebagai text/icon accent
- **Jangan** pakai indigo-* mentah dari Tailwind — selalu pakai `primary-*` supaya themeable
- **Jangan** pakai gradient sebagai warna brand (`from-indigo-500 to-purple-500` dsb). Brand AXION = satu hue solid. Gradient indigo→purple adalah penanda visual generik dan `purple` sudah punya arti lain — lihat §1.4a.

### 1.2 Warna Semantik

| Semantik | Light | Dark | Pakai untuk |
|----------|-------|------|-------------|
| Success | `emerald-500/600` | `emerald-400` | Pendapatan, kenaikan, koneksi aktif, saldo positif |
| Danger | `red-500/600` | `red-400` | Delete, error, rugi, saldo minus |
| Warning | `amber-500/600` | `amber-400` | Peringatan, draft, data belum final |
| Info | `primary-500` | `primary-400` | Aksen netral, link, active state |
| Neutral | `gray-500/600` | `gray-400` | Teks sekunder, icon inactive |

**Nominal transaksi: hanya pendapatan yang berwarna** (`emerald-700`, dark `emerald-400`). Beban,
pembelian, dan pelunasan piutang netral. Itu mayoritas baris dan bukan masalah; kalau semuanya merah,
merah tidak lagi menandai apa-apa. Satu sumber untuk daftar, kartu HP, Timeline, dan dashboard:
`amountToneClass()` di [`RowBadges.tsx`](../src/components/transactions/RowBadges.tsx). Pakai
`emerald-700` untuk teks angka: 5,5:1 di kartu putih, sedangkan `emerald-500` hanya 2,5:1.

### 1.3 Warna Kategori Transaksi

**Source of truth: [`src/lib/categoryColors.ts`](../src/lib/categoryColors.ts)** — `CATEGORY_BADGE_CLASSES` (badge bertulisan) dan `CATEGORY_DOT_CLASSES` (titik/strip solid, untuk penanda yang terlalu kecil memuat teks).
Gunakan `<CategoryBadge category={...} />` atau import langsung dari `categoryColors.ts`. **Label** kategori TIDAK ada di sana — itu milik `t.categories` di kamus i18n, karena label ikut bahasa aplikasi sedangkan warna tidak.

| Kategori | Hue | Teks badge | Titik | Kontras light (teks di `bg-*-50`) |
|----------|-----|------------|-------|-----------------------------------|
| EARN | emerald | `text-emerald-700 dark:text-emerald-300` | `bg-emerald-500` | 5.21 ✓ |
| OPEX | rose | `text-rose-700 dark:text-rose-300` | `bg-rose-500` | 5.72 ✓ |
| VAR | pink | `text-pink-700 dark:text-pink-300` | `bg-pink-500` | 5.53 ✓ |
| CAPEX | blue | `text-blue-600 dark:text-blue-300` | `bg-blue-500` | 4.75 ✓ |
| TAX | amber | `text-amber-700 dark:text-amber-300` | `bg-amber-500` | 4.84 ✓ |
| FIN | indigo | `text-indigo-600 dark:text-indigo-300` | `bg-indigo-500` | 5.62 ✓ |
| SETTLE | gray | `text-gray-600 dark:text-gray-400` | `bg-gray-400 dark:bg-gray-500` | 6.87 ✓ |

> **Keluarga hue badge dan titik WAJIB sama.** Pernah tidak: titik filter memakai `red-500`/`yellow-500` sementara badge-nya rose/amber, jadi dua penanda kategori yang sama tampil beda hue di satu layar. Itu sebabnya kedua peta sekarang duduk di berkas yang sama.

> **Semua pasangan badge lolos WCAG AA (≥4.5:1) untuk teks normal**, terverifikasi hitung (light + dark). OPEX & VAR sempat pakai `-600` (4.28 & 4.21 — gagal AA) → dinaikkan ke `-700`. CAPEX/FIN aman di `-600` karena hue lebih gelap. Saat menambah/mengubah warna kategori, **hitung ulang kontras** sebelum commit.

> `.badge-earn`/`.badge-opex`/… di `globals.css` sudah **dihapus** (11 Sep 2026) — nol pemakai dan nilainya sudah drift dari `categoryColors.ts`. Yang tersisa cuma kelas dasar `.badge`.

### 1.4 Warna Tipe Kontak

Disimpan di komponen ContactList & memory:

| Tipe | Color |
|------|-------|
| customer | emerald / green |
| vendor | blue |
| partner | indigo |
| staff | amber / orange |
| investor | indigo |
| other | gray |

### 1.4a Warna Tipe Akun (Account Type)

Dipakai di CoA, trial balance, general ledger, dan picker akun untuk menandai
`account_type`. **Ini warna semantik, bukan dekorasi** — `purple` di sini berarti
EQUITY, jangan dipakai ulang untuk hiasan.

**Source of truth: [`src/lib/accountTypeColors.ts`](../src/lib/accountTypeColors.ts)** —
pasangan `categoryColors.ts` untuk sumbu akun. Tiga peta, hue-nya wajib sama:

| Tipe | Hue | `ACCOUNT_TYPE_BADGE_CLASSES` (teks) | Kontras light |
|------|-----|-------------------------------------|---------------|
| ASSET | `blue` | `text-blue-700 dark:text-blue-300` | 6.16 ✓ |
| LIABILITY | `amber` | `text-amber-700 dark:text-amber-300` | 4.84 ✓ |
| EQUITY | `purple` | `text-purple-700 dark:text-purple-300` | 6.51 ✓ |
| REVENUE | `emerald` | `text-emerald-700 dark:text-emerald-300` | 5.21 ✓ |
| EXPENSE | `red` | `text-red-700 dark:text-red-300` | 5.91 ✓ |

- `ACCOUNT_TYPE_BADGE_CLASSES` — badge bertulisan (`bg-{hue}-50 dark:bg-{hue}-900/20`
  + teks di atas). Dipakai trial balance, buku besar, modal detail transaksi.
- `ACCOUNT_TYPE_TEXT_CLASSES` — teks berwarna tanpa latar sendiri (judul grup &
  chip kode akun di picker Entri Cepat). Shade-nya sama dengan badge: `-700` lolos
  AA sampai di atas `gray-100` (terendah amber 4.56); `-300` lolos di atas
  `gray-700` (terendah red 5.43). **`-400` di mode gelap gagal** untuk
  blue/purple/red di atas `gray-700` — jangan diturunkan.
- `ACCOUNT_TYPE_DOT_CLASSES` — strip/titik solid `-500 dark:-400` (strip akun induk di CoA).

Sejarah drift-nya (dikonsolidasi 4 Des 2026): palet ini dulu disalin di lima
berkas. REVENUE `green` di tiga berkas vs `emerald` di dua — dipilih **emerald**
karena sehue dengan kategori EARN. Yang lebih serius, teks badge
LIABILITY/EQUITY/EXPENSE memakai `-500` (kontras **2.07** / 3.69 / 3.44, gagal
AA) sementara ASSET & REVENUE di peta yang sama sudah `-700` — kesalahan yang
sama persis dengan OPEX/VAR di §1.3 sebelum diperbaiki.

### 1.5 Surface (Background)

| Token | Light | Dark |
|-------|-------|------|
| Page background | `bg-gray-50` | `dark:bg-gray-900` |
| Card surface | `bg-white` | `dark:bg-gray-800` |
| Card elevated / modal | `bg-white` | `dark:bg-gray-800` |
| Nested panel (info box) | `bg-gray-50` | `dark:bg-gray-800` *(lihat catatan)* |
| Input bg | `bg-white` | `dark:bg-gray-700` |
| Subtle button / chip | `bg-gray-100` | `dark:bg-gray-700` |
| Code inline | `bg-gray-200` | `dark:bg-gray-700` |

**Catatan nested surface:** di halaman (yang body-nya `gray-50`), nested panel pakai `bg-gray-50` — tapi di dalam card putih, nested panel harus kontras, pakai `bg-gray-100` atau `bg-gray-50` dengan border. Hindari "bg-gray-50 di atas bg-white" yang nyaris invisible.

#### Tiga tema — dan kenapa tabel di atas cuma dua kolom

Tema ada tiga: **Terang**, **Gelap** (abu kebiruan, default lama), dan **Midnight** (near-black netral, ala terminal trading). Tapi dari sisi komponen tetap **dua state saja** — Midnight bukan varian ketiga yang perlu ditulis di call-site.

Caranya: seluruh skala `gray-*` dialiaskan ke CSS variable di [tailwind.config.js](../tailwind.config.js), nilainya diisi per tema di `:root` / `.midnight` ([app/globals.css](../app/globals.css)). `darkMode` juga diset ke daftar selector supaya varian `dark:` menyala untuk `.dark` **dan** `.midnight`:

```js
darkMode: ['variant', ['&:is(.dark *)', '&:is(.midnight *)']]
```

Konsekuensi praktis untuk siapa pun yang menulis UI:

| Aturan | Alasan |
|--------|--------|
| Permukaan/border/teks netral **wajib** lewat `gray-*`, jangan hex mentah (`bg-[#1f2937]`) | Hex mentah tidak ikut ter-remap → jadi kotak navy nyangkut di kanvas hitam |
| Tetap tulis pasangan `dark:` seperti biasa, **tanpa** `midnight:` | Varian `midnight:` tidak ada; `dark:` sudah mencakup keduanya |
| Di JS, jangan cek `resolvedTheme === 'dark'` | Midnight akan salah terbaca terang. Pakai `useThemeMode()` / `useChartPalette()` dari [src/hooks/useThemeMode.ts](../src/hooks/useThemeMode.ts) |
| Warna chart ambil dari `useChartPalette()` | Chart.js butuh nilai konkret; palet per tema terkunci di satu tempat |

Nilai netral per tema (`--c-gray-*`):

| Shade | Terang & Gelap (gray Tailwind) | Midnight | Peran di tema gelap |
|-------|-------------------------------|----------|---------------------|
| 900 | `#111827` | `#0d0d11` | Latar aplikasi |
| 800 | `#1f2937` | `#18181e` | Kartu & panel |
| 700 | `#374151` | `#282830` | Border, bg input, tombol sekunder |
| 600 | `#4b5563` | `#383842` | Border tegas, hover |
| 400 | `#9ca3af` | `#9696a2` | Teks sekunder (6.2:1 di atas panel) |
| 100 | `#f3f4f6` | `#eeeef3` | Teks utama |

Warna brand (indigo) dan warna kategori **tidak** berubah antar tema gelap — yang bergeser hanya kanvasnya.

### 1.6 Border

| Token | Light | Dark |
|-------|-------|------|
| Card border | `border-gray-100` | `dark:border-gray-700` |
| Divider | `border-gray-100` | `dark:border-gray-700` |
| Input border | `border-gray-200` | `dark:border-gray-600` |
| Input border (emphasized) | `border-gray-300` | `dark:border-gray-600` |

### 1.7 Radius

| Token | Pakai untuk |
|-------|-------------|
| `rounded` (4px) | Tag kecil, inline code |
| `rounded-lg` (8px) | Badge, tab item (child) |
| `rounded-xl` (12px) | Button, input, small card, tab container |
| `rounded-2xl` (16px) | Card utama, modal |
| `rounded-full` | Pill, avatar, segmented toggle, chip |

**Aturan nesting:** container selalu lebih besar radius-nya dari child. Contoh: segmented toggle `rounded-full` dengan button child `rounded-full` (keduanya full karena pill), atau tab container `rounded-xl` dengan button child `rounded-lg`.

### 1.8 Shadow

Gaya shadow card mengikuti Airbnb: **lembut, diffuse, tanpa border di light mode** — separasi card dari background datang murni dari shadow. Token custom didefinisikan di `tailwind.config.js` (`theme.extend.boxShadow`).

| Token | Nilai | Pakai untuk |
|-------|-------|-------------|
| `shadow-card` | `0 1px 2px rgba(0,0,0,.08), 0 4px 12px rgba(0,0,0,.05)` | Card resting (semua card/panel di atas `bg-gray-50`) |
| `shadow-card-hover` | `0 6px 16px rgba(0,0,0,.12)` | Card hover/elevated (dipakai `.card` saat hover) |
| `shadow-sm` | Tailwind default | Active toggle button, tab indicator, kontrol kecil — **bukan card** |
| `shadow-2xl` | Tailwind default | Modal |
| `shadow-none` | — | Flat panel, nested surface |

**Aturan border card:** light mode `border-transparent` (borderless, Airbnb-style); dark mode tetap `dark:border-gray-700` karena shadow tidak terlihat di background gelap. Border dipertahankan hanya bila elemen butuh definisi saat overlap konten (contoh: sticky toolbar, chat bubble, sub-card di atas parent putih).

### 1.9 Typography

```
font-bold      18-24px  Heading utama (h2/h3) — warna gray-800 / dark:gray-100
font-semibold  14-16px  Label form, button, angka penting
font-medium    13-14px  Body emphasis, sub-label
font-normal    14px     Body default
```

**Text colors:**
- Primary text: `text-gray-800 dark:text-gray-100` (heading) / `text-gray-900 dark:text-gray-100` (body)
- Secondary text: `text-gray-600 dark:text-gray-300`
- Tertiary / muted: `text-gray-500 dark:text-gray-400`
- Disabled: tambah `opacity-50`

### 1.10 Spacing

Ikut skala Tailwind default. Padding kanonik per komponen:

| Komponen | Padding |
|----------|---------|
| Card | `p-6` |
| Modal header/footer | `px-5 py-4` |
| Button default | `px-4 py-2` |
| Button small | `px-3 py-1.5` |
| Input | `px-4 py-3` |
| Badge | `px-3 py-1` |
| Toggle container | `p-1` |

### 1.11 Transition

Default: `transition-colors` untuk perubahan warna, `transition-all` untuk kombinasi color + shadow + transform. Durasi default Tailwind (150ms). **Jangan** pakai animasi custom kecuali untuk empat hal berikut:

1. **Modal** — `animate-in fade-in zoom-in-95 duration-200`.
2. **Panel lipat (collapse/expand)** — isi panel yang muncul/hilang tanpa animasi
   membuat seluruh konten di bawahnya melompat, dan mata kehilangan jejak posisi.
   Pola kanoniknya `SectionCard` (`src/components/admin/SiteEditorFields.tsx`):
   - `AnimatePresence initial={false}` + `motion.div` `height 0 ↔ 'auto'`, `overflow-hidden`
   - Buka: tinggi `0.32s`, opasitas `0.22s` dengan `delay 0.06` (isi tidak tampil sebelum ada ruang)
   - Tutup: tinggi `0.26s`, opasitas `0.12s` (isi hilang duluan)
   - Kurva `[0.22, 1, 0.36, 1]`; chevron `transition-transform duration-300 ease-out`
   - `useReducedMotion()` → `duration: 0` (framer tidak ikut aturan reduced-motion global CSS)
3. **Kartu berputar jadi popup** — `FlipCard` (§3.12). Putarannya membawa arti: sisi
   belakang kartu adalah penjelasan sisi depannya. Jangan dipakai sebagai hiasan.
4. **Menunggu halaman yang lama** — ikon halaman di `SlowLoading` (§4.3). Satu-satunya yang berulang
   terus, dan berhenti begitu isi halaman tampil. Jangan dipakai di tombol, panel, atau daftar.

**Menu sidebar terangkat saat disorot** (`.nav-item`, §2): naik 2px dengan `shadow-card`, 200ms
`ease-out`. Saat ditekan turun kembali.
- Menu aktif tidak ikut terangkat. Latar indigo berarti "kamu di sini", kartu putih berarti "kursor
  di sini"; keduanya tidak boleh tertukar.
- Hanya di perangkat berkursor (`hover: hover` dan `pointer: fine`): di layar sentuh, hover menempel
  setelah tap. Dengan `prefers-reduced-motion` latar dan bayangannya tetap, gerakannya tidak.
- Pemicunya hover di pembungkus `.group` yang diam, bukan di menunya. Kalau menunya sendiri yang jadi
  pemicu, kursor di tepi bawah membuatnya naik-turun terus.
- Jangan dipakai di baris tabel. Di sana kursor melintasi puluhan baris; cukup ganti latar.

---

### 1.12 Avatar & Blok Identitas

Avatar (user, bisnis, member), badge logo header, dan ikon identitas halaman
memakai **fill solid**, tidak pernah gradient:

```tsx
// ✅ avatar / logo fallback
<div className="w-9 h-9 rounded-full bg-primary-500 text-white
                flex items-center justify-center font-semibold">
  {initials}
</div>
```

- Fill: `bg-primary-500 text-white`
- Highlight member aktif: `ring-2 ring-primary-500 dark:ring-primary-400` — **bukan**
  glow gradient ber-`blur`
- Placeholder gambar yang gagal/kosong: netral (`bg-gray-100 dark:bg-gray-800`),
  bukan warna brand — placeholder bukan momen branding

Dulu ada 11 implementasi inline `bg-gradient-to-br from-indigo-500 to-purple-500`
yang diseragamkan 12 Sep 2026. Jangan diperkenalkan lagi.

> Catatan: [`BusinessInitialsAvatar`](../src/components/omnichannel/BusinessInitialsAvatar.tsx)
> masih memakai bahasa lain (pastel rotasi 5 warna, **tanpa pasangan `dark:`**).
> Dua sistem avatar masih hidup berdampingan — belum dikonsolidasi.

### 1.13 Ikon Dua Gaya (menu, judul halaman, kartu)

Ikon menu, judul halaman, kartu hub, dan kartu KPI ada dua gaya, dipilih user di Pengaturan →
**Gaya Ikon** dan tersimpan per perangkat:

- **AXION** (default): bendanya garis netral, ditambah **satu cincin dan satu garis di bawahnya**
  dari huruf O di logo AXION. Digambar sendiri.
- **Klasik**: ikon lucide yang dipakai sebelumnya, dengan satu bagiannya sebagai aksen.

Aturan warnanya sama untuk kedua gaya. **Aksen indigo hanya muncul saat disorot atau terpilih**, dan
ikonnya tidak pernah indigo seluruhnya.

| Tempat | Kelas | Saat diam | Menyala kalau |
|---|---|---|---|
| Menu sidebar | `.nav-icon` di dalam `.nav-item` | `gray-400` / `dark:gray-500` | menunya disorot atau aktif |
| Kartu KPI & kartu hub | `.card-icon` di dalam kartu ber-`.group` | ikut teks pembungkusnya | kartunya disorot, atau popup-nya terbuka |
| Judul halaman | `.page-icon` | — | selalu, karena halamannya sedang dibuka |
| Ikon pemuatan halaman (§4.3) | `.nav-icon-on` + `.loading-icon` | — | selalu, dan bergerak |
| Tab, ⌘K, tombol, empty state | tanpa kelas | satu warna mengikuti teks | tidak pernah |

Menyala berarti garis netralnya `gray-600` / `dark:gray-300` dan aksennya `primary-500` /
`dark:primary-400`.

- **Menu aktif:** latar indigo muda, namanya hitam tebal (`gray-900` / `dark:gray-100`), bukan
  indigo. Huruf tebal lebih lebar, jadi periksa label terpanjang di kedua bahasa. "Laporan Keuangan"
  hanya muat dengan jarak huruf yang dirapatkan (`SidebarHubSection`).
- **Kotak di belakang ikon kartu tetap abu-abu muda** (`bg-gray-100 dark:bg-gray-700`) saat kartunya
  disorot. Yang menyala ikonnya, bukan kotaknya.
- **Cara kerjanya:** tiap ikon di [`src/lib/navIcons.ts`](../src/lib/navIcons.ts) (menu dan halaman)
  dan [`src/lib/kpiIcons.ts`](../src/lib/kpiIcons.ts) (kartu KPI) memuat kedua gaya dalam satu SVG,
  dan CSS menampilkan salah satunya menurut `data-nav-icons` terdekat di atasnya (`axion` atau
  `classic`; tanpa atribut = AXION). Pilihannya dibaca skrip kecil di `<head>`
  ([`src/lib/navIconStyle.ts`](../src/lib/navIconStyle.ts)) sebelum halaman digambar, supaya gayanya
  tidak berkedip saat dimuat ulang. Komponen tidak perlu tahu gaya mana yang aktif.
- **Satu tujuan, satu ikon.** Halaman memakai ikon yang sama di menu, judul, kartu hub, ⌘K, tab, dan
  pintasannya. Dua pasang sengaja berbagi gambar: Neraca dengan Laporan Keuangan (timbangan), dan
  Omni-Channel dengan Konten Situs (globe). Ikon lucide yang mirip (`Users`, `Contact`,
  `CalendarDays`) dipakai untuk isi, bukan untuk menandai tujuan.
- **Pustaka Ikon** (Pengaturan → Gaya Ikon → Lihat semua ikon) menampilkan ikon dua gaya beserta
  namanya, selalu menyala. Superadmin melihat semuanya, bisnis mana pun yang sedang dipilih;
  pengguna lain hanya melihat ikon yang ada di bisnisnya. Tombol AXION/Klasik di dalamnya hanya
  untuk melihat, tidak mengubah gaya yang dipakai. Isinya dari
  [`src/lib/iconLibrary.ts`](../src/lib/iconLibrary.ts): menu diambil dari `buildNavSections()` yang
  juga dipakai sidebar, sedangkan ikon tab dan kartu KPI didaftarkan di sana. Ikon baru yang belum
  terdaftar membuat `tests/unit/iconLibrary.test.ts` gagal.
- **Menggambar ikon baru:** lewat `navIcon()`, dan **isi kedua gayanya**. Untuk Klasik ambil bentuk
  lucide lalu tentukan satu bagian sebagai aksen. Untuk AXION: kanvas 24, tebal garis 2. Cincin `r`
  1,9–2,9 (globe `4.2` karena cincinnya memang bendanya). Garisnya di `y=21` kalau jadi alas bendanya,
  atau di dalam bingkai kalau bendanya tertutup (kartu, balon, kalkulator). Beri celah minimal 1 unit
  antar garis yang tidak bersentuhan; kurang dari itu garisnya menyatu di 20px. Periksa di 20px dan
  16px, di ketiga tema.
- **Ikon halaman juga perlu `motion`**, gerakannya saat halamannya lama dimuat (§4.3): seberapa jauh
  cincinnya boleh naik (`up`) dan turun (`down`) tanpa menabrak garis lain, atau goresan `body` mana
  yang berayun (`swing`) kalau cincinnya poros. Yang lupa membuat `tests/unit/getPageIcon.test.ts` gagal.

---

## 2. Utility Classes (`app/globals.css`)

Preferensikan utility class sebelum menulis classes Tailwind panjang. Yang tersedia:

| Class | Definisi singkat |
|-------|------------------|
| `.card` | Card default dengan hover lift |
| `.card-static` | Card tanpa hover (untuk dashboard/detail) |
| `.btn-primary` | Tombol utama indigo solid — untuk aksi dalam modal/tabel/footer |
| `.btn-primary-glow` | CTA primer high-emphasis — gradien + glow, untuk auth & form halaman penuh |
| `.btn-secondary` | Tombol sekunder abu solid |
| `.btn-outline` | Tombol border primary (aksi penting tapi bukan CTA utama, contoh: Quick Entry) |
| `.btn-ghost` | Tombol dengan border abu (secondary action, cancel, import) |
| `.btn-icon` | Tombol icon-only square, tidak ada teks |
| `.btn-danger` | Tombol destructive merah |
| `.input` | Input/select/textarea standar |
| `.label` | Label form standar |
| `.nav-item` | Menu sidebar: terangkat saat disorot (§1.11). Wajib anak langsung sebuah `.group` |
| `.nav-item-active` | Tambahan untuk menu halaman yang sedang dibuka: latar indigo muda, nama hitam tebal, tetap datar |
| `.nav-icon` | Ikon 20px di dalam `.nav-item`; abu-abu saat diam, aksennya indigo saat menunya disorot atau aktif (§1.13) |
| `.card-icon` | Ikon di dalam kartu ber-`.group`; aksennya indigo saat kartunya disorot atau popup-nya terbuka (§1.13) |
| `.page-icon` | Ikon 28px di judul halaman, aksennya selalu indigo (§1.13) |
| `.nav-icon-on` | Memaksa ikon dua gaya menyala di tempat lain (contoh di Pengaturan, kepala popup KPI) |
| `.badge` | Bentuk dasar badge (pill). Untuk badge **kategori** jangan pakai ini — pakai `<CategoryBadge>` |
| `.h-screen-dvh` | Tinggi layar penuh dengan `100dvh` + fallback `100vh` — pakai ini, bukan `h-screen`, untuk elemen full-height (URL bar mobile) |
| `.max-h-modal` | `max-height: 90dvh` + fallback `90vh` — untuk container modal |

**Kalau butuh variant baru** (misal `.btn-ghost`, `.badge-status`) — tambahkan di `globals.css`, jangan inline.

**Mobile/webview (sudah global — jangan duplikasi di call-site):**
- CSS var `--safe-area-top` / `--safe-area-bottom` (`env(safe-area-inset-*)`) — dipakai elemen `fixed` yang nempel tepi layar: `pt-[var(--safe-area-top)]`, `bottom-[calc(1.25rem+var(--safe-area-bottom))]`, dll. Viewport di-set `viewport-fit=cover` di `app/layout.tsx`.
- Form control otomatis min 16px di layar <768px (anti auto-zoom iOS) — jangan lawan dengan `!text-*` kecil di mobile.
- `-webkit-tap-highlight-color` sudah transparent global — feedback sentuh datang dari `active:scale` di utility button.

---

## 3. Komponen Kanonik

### 3.1 Segmented Toggle (Binary / Pill)

**Pakai untuk:** switch 2-3 state yang mutually exclusive, nilai setara (Monthly/Yearly, Draft/Posted, Harian/Mingguan).

**Referensi kanonik:** [MonitoringChart.tsx:262-283](../src/components/charts/MonitoringChart.tsx#L262-L283)

**Anatomi:**
```tsx
<div className="inline-flex p-1 bg-[#EEF0F2] dark:bg-gray-700 rounded-full">
  <button
    onClick={() => setValue('a')}
    className={`px-4 py-1.5 text-sm rounded-full transition-all ${
      value === 'a'
        ? 'bg-white dark:bg-gray-600 text-indigo-500 dark:text-indigo-400 font-semibold shadow-sm'
        : 'bg-transparent text-gray-500 dark:text-gray-400 font-normal hover:text-gray-700 dark:hover:text-gray-200'
    }`}
  >
    Option A
  </button>
  {/* ...option B */}
</div>
```

**Spec:**
- Container: `rounded-full` + `bg-[#EEF0F2] dark:bg-gray-700` + `p-1` — track abu yang sama dengan `<Tabs>` (§3.2). Hex di sisi terang aman untuk Midnight karena sisi `dark:`-nya tetap `gray-*` (§5)
- Child: `rounded-full` + `px-4 py-1.5` + `text-sm`
- Active: `bg-white dark:bg-gray-600` + `text-indigo-500 dark:text-indigo-400` + `font-semibold shadow-sm`
- Inactive: `bg-transparent` + `text-gray-500 dark:text-gray-400` + `font-normal` + hover warna naik 1 level
- Transition: `transition-all` (karena shadow ikut berubah)
- Icon (opsional): pakai size `w-3.5 h-3.5` dengan `gap-1.5`

**Jangan:**
- ❌ Active pakai fill solid (`bg-primary-500 text-white`) — itu Button pattern, bukan Toggle
- ❌ Pakai border di container — container transparan dengan soft bg saja
- ❌ Pakai `rounded-xl` untuk toggle binary — itu tab pattern

### 3.2 Tab Navigation (Multi-item)

**Pakai untuk:** navigasi antar view dalam halaman yang sama (Overview/Input/Variance, Balance/Match Statement, Active/Archived).

**Selalu pakai komponen `<Tabs>`** — jangan tulis inline. Komponen sudah terekstraksi di [`src/components/ui/Tabs.tsx`](../src/components/ui/Tabs.tsx).

```tsx
import { Tabs } from '@/components/ui/Tabs';

<Tabs
  value={activeTab}
  onChange={setActiveTab}
  tabs={[
    { value: 'overview', label: 'Overview', icon: <LayoutIcon className="w-4 h-4" /> },
    { value: 'input',    label: 'Input' },
  ]}
/>
```

Props: `tabs` (dengan `icon?`, `badge?`, `hidden?`), `value`, `onChange`, `scrollable?`, `iconOnlyMobile?`, `className?`.

**Spec (variant `pill` — satu-satunya canonical variant):**
- Container: `bg-[#EEF0F2] dark:bg-gray-800` + `rounded-xl` + `p-1`
- Child: `rounded-lg` + `px-4 py-1.5` + `text-sm font-medium`
- Active indicator: `motion.span` dengan `layoutId` — **spring sliding** (`stiffness: 400, damping: 35`), `bg-white dark:bg-gray-700 shadow-sm`
- Active text: `text-gray-800 dark:text-gray-100`
- Inactive text: `text-gray-500 dark:text-gray-400` + hover `text-gray-700 dark:text-gray-300`
- Overflow mobile: tambahkan `scrollable` prop → wraps dengan `overflow-x-auto scrollbar-hide`
- Ruang sempit di mobile: `iconOnlyMobile` → di bawah `sm` hanya ikon yang tampil (label jadi `aria-label`), tinggi tetap sama. Pakai hanya kalau tab harus sebaris dengan kontrol lain dan judul halaman sudah menyebut tab aktif (contoh: Kalender/Layanan di `HubPage`)

**Kapan pilih Tab vs SegmentedToggle?**
- **2 opsi binary, switch sangat cepat** → `<SegmentedToggle>` (pill full-rounded)
- **2+ opsi, navigasi view/section** → `<Tabs>` (rounded-xl container)

**Underline tab bar (standalone, bukan komponen `<Tabs>`)** — dipakai untuk tab tingkat-halaman di dalam card besar (AR/AP: AR/AP/Payment History; Transactions: All/Draft/Posted/Unsettled/Recurring). Bukan pill — deretan tombol di atas garis `border-b`, dengan indikator underline animasi. **Semua tab underline seperti ini wajib pakai animasi Framer**, bukan `border-b-2` statis:
- Container: `flex` di atas `border-b border-gray-200 dark:border-gray-700`
- Child: `relative px-4 py-2.5 text-sm font-medium border-b-2 border-transparent transition-colors` (border child selalu transparan — underline datang dari `motion.span`)
- Active text: `text-indigo-600 dark:text-indigo-400` — inactive `text-gray-500 dark:text-gray-400` + hover `text-gray-700 dark:text-gray-300`
- Indikator: `motion.span` dengan `layoutId` yang di-share (via `useId()`), dirender hanya di tab aktif:
  ```tsx
  <motion.span layoutId={tabLayoutId}
    className="absolute bottom-[-1px] left-0 right-0 h-0.5 bg-indigo-500 dark:bg-indigo-400"
    transition={{ type: 'spring', stiffness: 500, damping: 40 }} />
  ```
- Count badge: pill kecil `min-w-[20px] h-5 px-1.5 rounded-full text-xs font-semibold`, netral di semua tab: `bg-gray-200 dark:bg-gray-600 text-gray-700 dark:text-gray-300`. Hitungan bukan status, jadi jangan diberi warna berbeda per tab
- Label tab tanpa ikon, kecuali semua tab di baris itu punya ikon

**Jangan:**
- ❌ Tulis inline — selalu pakai `<Tabs>`
- ❌ Pakai `variant="underline"` — sudah tidak digunakan, `pill` adalah satu-satunya canonical variant

### 3.3 Button

Semua variant sudah di `globals.css`. Aturan:

- **`.btn-primary`** — 1 aksi utama per view (Submit, Save, Create)
- **`.btn-primary-glow`** — CTA primer yang perlu lebih menonjol: halaman auth (Sign In, Create Account), onboarding, form simpan transaksi. Gradien `indigo-500→600` + `shadow-indigo-500/20`. Gunakan sebagai pengganti `.btn-primary` saat tombol adalah satu-satunya CTA di layar atau butuh emphasis visual lebih tinggi.
- **`.btn-ghost`** — aksi sekunder dengan border (Cancel/Batal, Import, Copy, secondary CTA berpasangan dengan primary)
- **`.btn-secondary`** — aksi netral tanpa border, background abu (filter, toggle mode, aksi yang tidak bersebelahan dengan primary)
- **`.btn-danger`** — aksi destructive (Delete, Hapus, Disconnect)
- **`.btn-icon`** — icon-only, tidak ada teks. Wajib `title` + `aria-label`. Contoh: Settings gear, close X di toolbar

**Kapan pakai `.btn-primary` vs `.btn-primary-glow`:**

| Konteks | Variant |
|---------|---------|
| Tombol di dalam form multi-field di halaman penuh (Tambah Transaksi, Edit Akun) | `.btn-primary-glow` |
| Tombol CTA tunggal di halaman auth / onboarding | `.btn-primary-glow` |
| Tombol di dalam modal, dropdown, row tabel | `.btn-primary` |
| Tombol berpasangan dengan secondary/cancel di footer modal | `.btn-primary` |

**Ukuran (sudah ter-include):**
- Default: `px-4 py-2 text-sm` — standar semua button utama
- Icon di dalam: append `flex items-center gap-2` + icon `w-4 h-4`
- Full-width: append `w-full` atau `flex-1`
- Icon-only: `p-2` square + min `44x44` untuk tap target mobile (pola berbeda, bukan pakai `.btn-primary`)

**Interaction states (sudah ter-include di semua varian — jangan tambahkan lagi di call-site):**
- Press feedback: `active:scale-[0.98]` (`.btn-icon` pakai `active:scale-95` karena kecil) + `motion-reduce:transform-none`
- Keyboard focus: `focus-visible:ring-2` warna primary (varian danger/emerald pakai warna semantiknya) + `ring-offset-2` + `dark:focus-visible:ring-offset-gray-900`
- Transisi: `transition-all duration-150` (bukan `transition-colors` — scale ikut dianimasikan)

**Jangan** tulis `px-4 py-2 bg-primary-500 text-white rounded-xl hover:bg-primary-600` inline — pakai `.btn-primary`. Kalau butuh beda ukuran/warna di luar varian yang ada, **tambah varian baru di `globals.css`** (misal `.btn-primary-lg`), jangan improvisasi di call-site.

### 3.4 Badge

Badge **kategori transaksi**: pakai komponen [`<CategoryBadge>`](../src/components/ui/CategoryBadge.tsx) — sudah membawa warna dari `categoryColors.ts` dan label dari kamus (`showLabel`). Untuk badge custom (status, tipe kontak), pakai `.badge` lalu ikut pola:
```
inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold bg-{color}-50 dark:bg-{color}-900/30 text-{color}-600 dark:text-{color}-400
```

**Size:**
- Default badge kategori: `px-3 py-1 text-xs`
- Badge chip kecil (di list padat): `px-2 py-0.5 text-[10px]` atau `text-xs`
- Badge prominent (di header detail): `px-3 py-1.5 text-sm`

**Varian ghost** (badge outline tanpa fill) — dipakai untuk chip status yang tidak perlu menonjol berat (mis. Pay Debt / Receive Payment di halaman AR/AP). Warna semantik ada di border + teks, tanpa background:
```
px-2 py-0.5 rounded-full text-xs font-semibold border border-{color}-200 dark:border-{color}-800/60 text-{color}-600 dark:text-{color}-400
```

### 3.5 Card

Pakai `.card` (dengan hover) atau `.card-static` (tanpa hover).

- **`.card`** — clickable card, list item yang bisa di-klik (Business card, invoice row). Hover: `shadow-card-hover` + lift `-translate-y-1`
- **`.card-static`** — KPI card, chart wrapper, info panel di halaman detail
- **`<KpiCard>`** ([`src/components/dashboard/KpiCard.tsx`](../src/components/dashboard/KpiCard.tsx)) — empat kartu KPI di `/dashboard`. Bisa diklik: berputar jadi popup asal angkanya (§3.12)

Anatomi (Airbnb-style, lihat §1.8): `bg-white dark:bg-gray-800 rounded-2xl shadow-card border border-transparent dark:border-gray-700 p-6` — **tanpa border terlihat di light mode**, separasi dari shadow diffuse.

**Jangan** tumpuk `.card` di dalam `.card` — pakai nested panel biasa: `bg-gray-50 dark:bg-gray-800 rounded-xl p-4`.

### 3.6 Modal

Komponen: [`src/components/ui/Modal.tsx`](../src/components/ui/Modal.tsx). Selalu pakai komponen ini — **jangan** bikin modal manual dengan `fixed inset-0`.

- Max-width default: `sm:max-w-md`. Kalau butuh lebih lebar, override via props (perlu extend komponen — tambahkan prop `size` kalau belum ada).
- Footer opsional. Tombol di footer: primary di kanan, secondary/cancel di kiri.
- Backdrop: `bg-black/40 backdrop-blur-sm` (sudah built-in).
- `headerAction` (opsional): elemen aksi di header, dirender tepat di kiri tombol close. `closeButtonClassName` (opsional): kelas tambahan untuk tombol close (mis. `sm:hidden`). Kombinasi keduanya dipakai mis. di TransactionDetailModal — di desktop tombol Duplicate menggantikan icon close (close diwakili klik di luar modal/Esc), di mobile tombol close tetap ada.
- **`back`** (opsional): panah kembali di kiri judul, untuk modal yang isinya berganti ke tingkat
  berikutnya. Kirim `{ onClick, label }`, dan `undefined` di tingkat pertama. `label` menyebut
  tujuannya ("Kembali ke TXN-2026-0238") karena jadi tooltip dan dibaca screen reader. Jangan taruh
  tombolnya di dalam `title`: isi judul ikut menjadi nama dialog.
- **`zIndexClassName`** (opsional, default `z-50`): kelas z-index overlay. Modal yang
  dibuka **dari dalam overlay full-screen** WAJIB menaikkannya di atas overlay induk,
  kalau tidak modal ter-render di belakang dan klik terlihat "tidak bereaksi" (bug nyata
  di PaymentModal: Mode Kasir `z-[80]` menimbun modal `z-50`). Tangga z-index yang
  dipakai sekarang: `z-50` modal biasa · `z-[60]` lightbox AiKnowledgePanel ·
  `z-[80]` overlay Mode Kasir · `z-[90]` PaymentModal.
- **`confirmOnClose`** (opsional, default `false`): pasang di modal yang membungkus
  **form panjang** (mis. Tambah/Edit Transaksi). Saat aktif, menutup modal via **Escape,
  klik backdrop, atau tombol X** memunculkan konfirmasi inline "Buang perubahan?" bila
  ada input yang sudah disentuh — mencegah kehilangan data karena salah tap. Deteksi
  dirty **otomatis** lewat event `input`/`change` di dalam modal, jadi caller tidak perlu
  melacak state form-nya sendiri (heuristik: ketik lalu hapus lagi tetap terhitung dirty).
  **Tidak** menjaga tombol "Batal/Cancel" di dalam form — itu aksi dismiss yang disengaja.
  Submit sukses menutup modal via `isOpen=false`, bukan lewat guard, jadi tak terganggu.
  Teks konfirmasi dwibahasa via `t.common.unsavedTitle/unsavedMessage/keepEditing/discardChanges`.

**Kontrak aksesibilitas (built-in, tidak perlu diulang di call site).** Panel modal
punya `role="dialog"` + `aria-modal="true"` + `aria-labelledby` yang menunjuk ke `<h2>`
judulnya, dan tombol close sudah ber-`aria-label` (`t.common.close`). Perilaku fokus
ditangani hook [`useDialogA11y`](../src/hooks/useDialogA11y.ts):

| Perilaku | Keterangan |
|----------|-----------|
| Fokus awal | Masuk ke kontrol fokusable pertama di panel; kalau tidak ada, ke panel itu sendiri (`tabIndex={-1}`) |
| Kurungan Tab | Tab & Shift+Tab berputar di dalam panel, tidak bocor ke halaman di belakang |
| Escape | Diteruskan ke `onEscape` pemanggil — Modal memakainya untuk guard `confirmOnClose` |
| Kunci scroll body | Dihitung (counter), jadi modal bertingkat tidak saling membuka kunci |
| Kembalikan fokus | Fokus balik ke elemen pemicu saat ditutup, kecuali elemennya sudah tak ada di DOM |

**`AnimatedDialog`** ([`src/components/ui/AnimatedDialog.tsx`](../src/components/ui/AnimatedDialog.tsx))
memakai hook yang sama dan kini punya kontrak identik. Bedanya dengan `Modal`: tanpa
header/footer bawaan, jadi judulnya dirender pemanggil — karena itu **wajib** kirim
`ariaLabel` (string) **atau** `ariaLabelledBy` (id heading di dalamnya). Tanpa salah
satunya, dialog diumumkan tanpa identitas.

**Konfirmasi — `useConfirm()`, jangan `window.confirm()`.** Dialog native memblokir
thread, tak bisa di-styling, dan teksnya tak ikut pilihan bahasa. Provider-nya sudah
terpasang di root ([`src/context/ConfirmContext.tsx`](../src/context/ConfirmContext.tsx)),
jadi call site cukup memanggil hook-nya. Bentuknya sengaja memetakan 1:1 ke pemakaian
lama:

```tsx
const confirm = useConfirm();

// dulu: if (!confirm('Hapus link ini?')) return;
if (!(await confirm({ title: 'Hapus link ini?' }))) return;
```

| Opsi | Default | Catatan |
|------|---------|---------|
| `title` | — | Wajib. Boleh satu kalimat penuh; tanpa `message`, bobot judul otomatis diturunkan agar kalimat panjang tetap terbaca |
| `message` | — | Konsekuensi yang perlu dibaca sebelum lanjut |
| `tone` | `'danger'` | Hampir semua konfirmasi di app ini aksi merusak. `'default'` untuk yang bukan |
| `confirmLabel` / `cancelLabel` | `t.common.confirm` / `t.common.cancel` | Sudah dwibahasa tanpa perlu diisi |

Escape dan klik backdrop me-resolve `false`, sama seperti `window.confirm`.

### 3.7 Input / Form Field — Floating Label (Google/Material "underline")

**Pola default field berlabel** = komponen `<FloatingField>` / `<FloatingSelect>` di
[`src/components/ui/FloatingField.tsx`](../src/components/ui/FloatingField.tsx). Varian Material
**"standard / underline"**: tanpa kotak, hanya garis bawah; label ada sejajar teks saat kosong,
lalu **mengambang** ke atas + mengecil saat difokus/terisi. Garis bawah & label jadi indigo saat aktif.

```tsx
import FloatingField, { FloatingSelect } from '@/components/ui/FloatingField';

// Input teks / number / date / email — ikon & trailing opsional
<FloatingField
  label="Nama Bisnis *"
  type="text"
  value={value}
  onChange={onChange}
  placeholder="cth: Katalis Studio"   // HANYA bila hint asli (bukan mengulang label)
  icon={<Mail className="w-4 h-4" />}  // opsional (leading)
  trailing={<button…/>}               // opsional (mis. show/hide password)
/>

// Dropdown — chevron otomatis; label jadi placeholder saat kosong
<FloatingSelect label="Kategori *" value={value} onChange={onChange} required>
  <option value="" disabled hidden />   {/* placeholder WAJIB kosong+disabled+hidden */}
  {opts.map(o => <option key={o} value={o}>{label}</option>)}
</FloatingSelect>
```

**Aturan penting:**
- **Placeholder ≠ label.** Beri `placeholder` HANYA kalau itu hint informatif (mis.
  "Contoh: Bank BCA, Listrik"). Jangan mengulang label ("Kode Akun" → placeholder "Kode akun")
  → itu bikin double saat fokus. Tanpa placeholder, label sendiri berperan sebagai hint saat kosong.
- **Hint muncul hanya saat fokus** (transparent → gray), jadi tak pernah tabrakan dengan label.
- **`FloatingSelect` placeholder option** harus `<option value="" disabled hidden />` (teks kosong) —
  supaya label jadi placeholder & tak muncul baris kosong tercentang di dropdown. Untuk select
  opsional yang boleh dikosongkan lagi, pakai `<option value="">— Tanpa … —</option>` (selectable).
- **Spacing form**: pakai `space-y-5` (form padat) s/d `space-y-7` (modal lega) — field floating
  lebih tinggi (`pt-5`), butuh napas antar-field.
- **Tanpa notch/background patch** → aman di atas latar warna apa pun (beda dari varian outlined).
- **`label` menerima `ReactNode`** (boleh string atau JSX kecil), tapi hindari JSX kompleks
  (ikut mengecil saat floating) — taruh hint tambahan di `<p>` bawah field.
- **Pesan validasi lewat prop `error`, bukan `<p>` lepas di bawah field.** Prop ini
  merender pesannya, mewarnai garis bawah merah, dan yang terpenting memasang
  `aria-invalid` + `aria-describedby` sehingga pesan tertaut ke input-nya. Tipenya
  `ReactNode`, jadi pesan ber-ikon tetap bisa: `error={err && <span className="flex
  items-center gap-1"><AlertCircle className="w-3 h-3" /> {err}</span>}`. Kalau satu
  field punya beberapa pesan yang bergantian (mis. kode akun di `AccountForm`:
  hasil validasi + hint + error rentang + error field), kumpulkan semuanya di satu
  `<div aria-live="polite">` lalu tunjuk dengan `aria-describedby` manual — prop
  bawaan komponen di-override oleh props yang dikirim call site.

**Field angka (kuantitas) — pakai `<NumberStepperField>`:**
Spinner bawaan `<input type="number">` **tidak dirender sama sekali di browser mobile**
(iOS Safari, Chrome Android) dan target kliknya terlalu kecil di desktop. Untuk field
kuantitas (stok, lot size, jumlah unit) pakai
[`src/components/ui/NumberStepperField.tsx`](../src/components/ui/NumberStepperField.tsx) —
wrapper `FloatingField` yang mematikan spinner native lalu menyediakan tombol −/+ sendiri
(pola tombol sama dengan stepper qty di `CatalogQuickPicker`):

```tsx
<NumberStepperField
  label={tc.stockQtyLabel}
  min={0}                       // tombol − disabled saat menyentuh min
  step={1}                      // default 1; ketik manual tetap bebas desimal
  value={formData.stock_qty ?? 0}
  onValueChange={(v) => setFormData(prev => ({ ...prev, stock_qty: v }))}
  unit={formData.unit?.trim() || undefined}   // teks satuan di kiri tombol
/>
```

Nilai di-clamp ke `min`/`max` saat blur (selama fokus isian dibiarkan apa adanya supaya
bisa dikosongkan sementara). `FloatingField` punya prop `trailingPad` untuk memperbesar
padding kanan input bila `trailing` berisi lebih dari satu ikon.

**Field komposit — pakai `.input-underline` (label eksternal di atas):**
Untuk komponen yang tak bisa jadi `<FloatingField>` (punya tombol/pill/autocomplete internal),
`globals.css` menyediakan `.input-underline` (garis bawah, `px-0`, fokus indigo):
- **Amount/Currency** → `<CurrencyInputWithCalculator>` — input underline, label + CurrencyPill
  tetap di baris atas; `colorVariant` mewarnai garis bawah
- **`<ContactAutocomplete>`** → pass `className="input-underline"` di form standar
  (TransactionForm, MultiLineJournalForm, journal-entry, BookingModal); default `input`
  tetap untuk widget kompak (QuickTransactionForm, CashierScreen)
- **`<AccountDropdown>`** → otomatis: `label` terisi = floating underline (label mengambang
  saat terpilih/terbuka); `label=""` = cell tabel kompak boxed (dense journal editor)

**Yang TETAP `.input` (boxed), bukan floating/underline:**
- **`<textarea>`** → tetap `.input` boxed
- **Search bar** (`.input-search`) & **filter dropdown inline** di halaman laporan
- **Cell tabel per-baris** di journal editor (dense, `text-sm py-1`, `AccountDropdown label=""`)
- **Widget kompak** `QuickTransactionForm` / `CashierScreen` (micro-label khusus)

`.input` / `.label` di `globals.css` masih ada untuk kasus di atas + backward-compat.

### 3.8 Chart

Pakai Recharts. Warna default:
- Line/bar primary: `#6366f1` (primary-500)
- Revenue/income: `#10b981` (emerald-500)
- Expense: `#ef4444` (red-500)
- Grid: `#e5e7eb` light, `#374151` dark (set via `<CartesianGrid stroke="...">`)

Card wrapper chart: `.card-static` dengan `h-80` atau `h-96` untuk chart container.

### 3.9 Tabel Data — Divider Kolom & Kolom Resizable

Referensi implementasi: `src/components/transactions/TransactionList.tsx`.

**Divider antar kolom** (opsional) — bila diperlukan, pasang di elemen `<table>` via arbitrary variant (bukan per-cell):

```
[&_th:not(:last-child)]:border-r [&_th:not(:last-child)]:border-gray-200 dark:[&_th:not(:last-child)]:border-gray-700
[&_td:not(:last-child)]:border-r [&_td:not(:last-child)]:border-gray-200 dark:[&_td:not(:last-child)]:border-gray-700
```

Warna sama dengan garis horizontal antar baris (`gray-200`/`gray-700`) agar grid konsisten. **Catatan:** di `TransactionList` divider vertikal sengaja dibiarkan transparan (keputusan desain) — hanya garis horizontal antar baris yang tampil; kolom tetap resizable tanpa perlu divider terlihat.

**Kolom resizable** (drag dari header):
- Tabel `table-fixed`; lebar per kolom (px) di state, di-apply via `<col style={{ width }}>`. Satu kolom fleksibel (mis. Description) dibiarkan tanpa width — menyerap sisa ruang.
- Handle = strip `w-2` absolut di tepi kanan `<th>` (`relative`), `cursor-col-resize touch-none`, indikator garis `w-0.5` warna `primary-300/400` (dark: `primary-500/600`) muncul saat hover/drag.
- Drag pakai Pointer Events (`pointerdown` di handle + `pointermove`/`pointerup` di `window`); saat drag set `document.body` `cursor: col-resize` + `user-select: none`.
- Untuk kolom **di kanan** kolom fleksibel, handle di boundary me-resize kolom kanan dengan delta **dibalik** (invert) supaya garis yang di-drag mengikuti kursor.
- Lebar di-clamp min/max per kolom, dipersist ke `localStorage` setelah drag selesai, double-click handle = reset ke default. **Hanya kolom yang digeser yang disimpan.** Dulu semuanya ikut tersimpan begitu halaman dibuka, jadi perubahan default tidak pernah sampai ke browser yang sudah pernah membukanya.

**Teks yang dipangkas** — [`<ClampedText>`](../src/components/ui/ClampedText.tsx), dipakai kolom Kontak & Keterangan:
- Satu baris di `xl`+, paling banyak dua baris di bawahnya. Di layar sempit kolom Keterangan tinggal ±120px, dan satu baris hanya memuat satu-dua kata.
- Kalau terpangkas, teks penuhnya muncul di bubble saat kursor berhenti 300ms. Bubble lewat portal, karena wadah tabel yang bisa di-scroll memotongnya di baris atas.
- Di mode satu baris dipotong per huruf (`break-all`). Tanpa itu "Nadia Kusumawardhani" tinggal "Nadia…".
- Jangan memangkas nominal dan tanggal.

**Warna di baris:** badge kategori, nominal pendapatan (§1.2), dan panah uang masuk. Selain itu netral, termasuk panah uang keluar: arahnya sudah dibaca dari bentuk panah. Arahnya ikut kas yang berpindah, bukan kategori (`ACCOUNTING_LOGIC.md` §8.2). Chip dan lingkaran kontak jadi putih saat baris disorot (`group-hover/row:`), supaya tidak menyatu dengan latar abu baris.

**Filter tag** — [`TagFilterMenu`](../src/components/transactions/TagFilterMenu.tsx): satu tombol di baris tab (`lg`+), isinya daftar centang. Tag yang aktif tertulis di tombolnya, jadi daftar tidak pernah tersaring tanpa kelihatan sebabnya. Di bawah `lg` tetap chip di baris sendiri yang digeser. Jangan taruh chip berjajar di baris tab: chip menutupi hitungan tab, dan sisanya terpotong tanpa tanda. Kalau baris tab sesak, nama tag yang menyusut duluan (`shrink-[9999]`), bukan tabnya.

**Batas bulan** tidak diberi garis khusus: garis antar baris sama semua, tanggalnya sudah ada di tiap baris. Bulannya disebut penanda di bawah ini.

**Penanda bulan saat scroll** (list panjang yang diurut tanggal):
- Pill di tengah tepi atas area list, isinya bulan + tahun penuh (`t.dashboard.months`) dari baris teratas yang terlihat. Muncul hanya selama di-scroll, memudar 900ms setelah berhenti.
- Visual netral, bukan warna kategori: `rounded-full bg-gray-900/85 text-white dark:bg-gray-100/90 dark:text-gray-900 px-3.5 py-1.5 text-xs font-semibold shadow-card backdrop-blur-sm`, `transition-opacity` + `motion-reduce:transition-none`.
- `position: fixed` di-portal ke `<body>`, `pointer-events-none`, `aria-hidden` (tanggal sudah ada di tiap baris). `z-20` — di bawah header dashboard (`z-30`).
- Tepi atas = `max(top wadah scroll terdekat, tinggi header fixed)`. Wadah dicari dari DOM (ancestor dengan `overflow-y` auto/scroll yang benar-benar overflow), jadi sama-sama jalan di md+ (wadah `max-h-[70vh]`) dan HP (scroll dokumen).
- Baris ditandai `data-tx-date`; baris teratas dicari dengan binary search atas `getBoundingClientRect()`, di-throttle `requestAnimationFrame`.

**Header kolom sticky + header halaman menyempit saat scroll** (md+, `/transactions`):
- Scroll horizontal & vertikal harus di **satu** elemen (`overflow-auto` + `max-h`, lewat prop `scrollClassName`). `<thead sticky>` menempel ke wadah overflow terdekat — pembungkus `overflow-x-auto` terpisah di dalam wadah `max-h` membuatnya diam-diam tidak menempel.
- `<thead>` berlatar solid (`bg-white dark:bg-gray-800`); garis bawahnya pseudo-element `after:`, karena border `<tr>` di tabel `border-collapse` tidak ikut menempel.
- Saat tabel ter-scroll (`onScrolledChange`): judul `text-3xl` → `text-lg`, jarak tombol sekunder merapat, CTA utama tinggal tombol plus bulat (`aria-label` tetap, `title` muncul). Kembali ke paling atas = pulih.
- Wadah tabel meninggi **persis** sebesar ruang yang dilepas header (44px), jadi tinggi halaman tetap. Ubah ukuran header → hitung ulang angka ini.
- Ambang masuk (24px) ≠ keluar (4px), dan daftar yang nyaris muat diabaikan — tanpa itu status berkedip bolak-balik. Transisi 200ms, `motion-reduce:transition-none`.

### 3.10 Color Picker (Warna Brand)

Komponen: [`src/components/ui/ColorPickerField.tsx`](../src/components/ui/ColorPickerField.tsx).
Dipakai untuk warna yang **ditentukan pemilik bisnis** — warna tombol halaman
publik (`business_omni_channels.button_color`) dan warna tim event (migr 137).

```tsx
<ColorPickerField value={brandColor} onChange={setBrandColor} />
<ColorPickerField value={teamColor} onChange={setTeamColor} size="sm" showPresets={false} trailing={resetBtn} />
```

Anatomi: swatch `w-10 h-10 rounded-xl` (input `type="color"` transparan ditumpuk
di atasnya, jadi klik membuka picker OS termasuk eyedropper) · isian hex
`font-mono` · deret preset bulat `w-6 h-6` dengan `Check` di preset aktif.
Props: `label`, `description`, `size` (`md`/`sm`), `showPresets`, `presets`,
`trailing`, `disabled`.

**Aturan penting — jangan campur dua sistem warna:**

- Warna brand **bukan token UI**. Nilainya hex bebas dari owner, jadi diterapkan
  lewat `style={{ ... }}`, bukan kelas Tailwind. Sebaliknya UI aplikasi (tombol
  dashboard, badge, tab) TETAP pakai `primary-*` / `gray-*` — jangan diwarnai
  brand hanya karena bisa.
- Teks di atas warna brand **wajib** lewat `readableTextColor()` di
  [`src/lib/colorUtils.ts`](../src/lib/colorUtils.ts), yang memilih putih atau
  near-black berdasarkan rasio kontras. Menebak (`text-white` hardcoded) membuat
  chip kuning tak terbaca — kasus nyata: `#eab308` luminansinya 0,50 sehingga
  aturan ambang memberinya teks putih dengan kontras 1,9:1.
- Latar lembut dari warna brand pakai `tint(hex, persen)` (`color-mix` ke
  transparan), gradien tombol pakai `brandGradient(hex)` — jangan menempel
  string alpha hex (`${hex}0f`) karena patah kalau hex-nya 3 digit.
- Ketikan hex dinormalisasi saat **blur**, bukan tiap keystroke: `#9b6` adalah
  langkah sah menuju `#9b6a8f`.
- `readableTextColor(hex)` mengevaluasi SATU titik warna — dipakai saat teks
  duduk di atas `backgroundColor` solid (chip tim, badge). Punya bias 8% ke
  teks gelap saat kontras putih vs gelap berdekatan (`DARK_TEXT_BIAS`), karena
  warna pastel medium seperti plum `#9b6a8f` "menang tipis" secara angka murni
  untuk putih (4.33:1 vs 4.10:1) tapi tetap terasa buram di layar HP — kontras
  segitu mepet ambang AA (4.5:1).
- `readableTextColorOnGradient(hex)` **wajib** dipakai saat teks duduk di atas
  `brandGradient(hex)` (bukan `readableTextColor` biasa). Gradiennya turun ke
  82% campur hitam di bagian bawah, dan untuk warna gelap-medium titik BAWAH
  itu bisa membalik keputusan yang benar untuk titik ATAS — bug nyata:
  `#b3729d` menang tipis ke teks gelap di titik atas (4.91:1 vs 3.61:1), tapi
  di titik bawah (`#935d81`) teks gelap jatuh ke 3.48:1 (gagal AA) sementara
  putih 5.09:1, sehingga tombolnya buram meski logika titik-tunggal "benar".
  Fungsi ini mengambil kontras TERLEMAH dari kedua ujung gradien — **tanpa**
  `DARK_TEXT_BIAS` (menambahkannya di sini membalik keputusan yang sudah benar
  karena worst-case sudah lebih ketat daripada evaluasi satu titik).
- **Override manual warna teks (migr 138)**: `resolveTeamTextColor(bg, override)`
  memakai override `'light'|'dark'` bila owner sudah menentukannya (klik chip
  pratinjau tim di `EventSessionModal` — `toggleTextColorOverride()` membalik
  dari warna yang SEDANG tampil, bukan dari hitungan ulang), kalau kosong baru
  jatuh ke `readableTextColor(bg)` otomatis. Override sengaja dibatasi ke dua
  nilai itu saja (bukan hex bebas) — pilihannya cuma "hitam atau putih", bukan
  warna teks arbitrer yang bisa tak terbaca sama sekali. Dipakai konsisten di
  3 tempat yang menampilkan chip nama tim: form admin, grid slot admin, dan
  Lobby publik — ketiganya membaca `event_sessions.team_text_colors` yang sama.

---

### 3.11 Motion — transisi drill-down & entrance (halaman publik)

Utility di `app/globals.css`, dipakai Lobby event dan kartu omnichannel:

| Kelas | Untuk |
|-------|-------|
| `.animate-screen-in-forward` / `.animate-screen-in-back` | Layar yang menggantikan layar lain (drill-down). Arahnya mengikuti perjalanan: masuk lebih dalam bergeser dari kanan, kembali dari kiri. |
| `.animate-rise-in` | Item daftar yang muncul bersama layarnya. Beri `style={{ animationDelay }}` bertingkat (40–60ms) untuk stagger. |
| `.animate-pop-in` | Konfirmasi setelah aksi berhasil (banner "slot terkunci", sel yang baru terisi). |
| `.animate-bar-grow` | Bar progres tumbuh dari kiri saat pertama tampil (`scaleX`, jalan di compositor). Perubahan nilai berikutnya tetap ditangani `transition-all` di elemennya. |

Aturan:

- **Ganti `key` elemen untuk memutar ulang animasi.** Animasi CSS hanya jalan saat
  elemen mount; `<section key={step}>` memberi replay tiap pindah layar tanpa
  state animasi apa pun.
- Semua kelas memakai fill-mode `both`, jadi item ber-delay tetap tersembunyi
  sampai gilirannya — jangan menambahkan `opacity-0` sendiri di call-site.
- Semuanya dimatikan di `@media (prefers-reduced-motion: reduce)`. Untuk
  transform berbasis Tailwind (mis. `active:scale`), tetap pasangkan
  `motion-reduce:transform-none`.
- **Di cabang publik, animasi = CSS, bukan framer-motion.** Halaman publik belum
  memuat library animasi sama sekali dan dibuka dari in-app browser di jaringan
  seluler; puluhan KB JS untuk transisi 260ms tidak sepadan. Framer tetap dipakai
  di dashboard (Tabs, SegmentedToggle) yang bundle-nya memang sudah memuatnya.

### 3.12 Flip Card — kartu yang berputar jadi popup

Komponen: [`src/components/ui/FlipCard.tsx`](../src/components/ui/FlipCard.tsx). Diklik,
kartunya terangkat dari halaman, berputar 180°, dan membesar jadi popup di tengah layar.
Ditutup (X, Escape, klik di luar), ia berputar balik ke tempatnya.

**Pakai untuk:** kartu ringkas yang punya penjelasan lebih panjang tentang isi kartu itu
sendiri. Satu-satunya pemakai sekarang: `<KpiCard>` di dashboard. Untuk form, konfirmasi,
atau detail objek lain tetap `<Modal>` (§3.6).

```tsx
<FlipCard
  hint="Lihat asal angka ini"            // tooltip kartu
  panelClassName="max-w-xl"              // lebar popup, default max-w-lg
  back={({ titleId, close }) => (
    <div className="p-6">
      <h2 id={titleId}>Laba/Rugi</h2>    {/* wajib: nama dialog untuk screen reader */}
      <button onClick={close} aria-label={t.common.close}>…</button>
      …
    </div>
  )}
>
  {/* sisi depan: isi kartu */}
</FlipCard>
```

| Hal | Nilai |
|-----|-------|
| Buka | spring `visualDuration 0.5`, `bounce 0.14` |
| Tutup | `0.42s`, `cubic-bezier(0.4, 0, 0.2, 1)` |
| Latar | `bg-black/50`, sama dengan `<Modal>` |
| Reduced motion | tanpa putaran, popup memudar masuk `0.15s` |
| Aksesibilitas | `useDialogA11y` yang sama dengan `<Modal>`; kartunya `role="button"`, bisa dibuka dengan Enter/Spasi |

**Aturan:**

- Animasi isi popup baru mulai setelah sisi belakang menghadap ke depan (±0,32 detik),
  supaya tidak habis diputar selagi tidak terlihat.
- Sisi depan yang berputar adalah **salinan DOM** kartu, bukan render ulang: render ulang
  memutar lagi animasi masuknya (`AnimatedNumber` menghitung dari nol).
- Kedua sisi ditukar lewat `opacity` tepat di sudut 90°, bukan `backface-visibility`.
  Ukurannya berubah dengan cara berbeda (depan: lebar/tinggi asli supaya isinya tidak
  gepeng, belakang: `scale`), jadi keduanya tidak bisa berbagi satu pembungkus yang diputar.
- Klik di latar diabaikan selama popup masih membuka. Tanpa ini, klik kedua dari klik
  ganda langsung menutup popup yang baru terbuka.

**Ilustrasi asal angka** ([`KpiBreakdown.tsx`](../src/components/dashboard/KpiBreakdown.tsx)):
batang air terjun memakai satu hue, `primary-500` untuk yang menambah dan `primary-300`
untuk yang mengurangi (sama dengan batang minus di sparkline kartunya). Batang penutup
mengikuti warna angka di kartu: hijau/merah untuk laba, hitam untuk kas dan pendapatan.

> Foto layar Playwright di WebKit salah menggambar `perspective()` (sisi depan tampak
> seperti cermin). Di layar Safari hasilnya benar. Untuk memeriksa putaran di WebKit,
> rekam video, jangan pakai `page.screenshot()`.

### 3.13 Timeline Transaksi

Komponen: [`TransactionTimeline.tsx`](../src/components/transactions/TransactionTimeline.tsx),
dirender oleh `<TransactionList view="timeline">`. Data disusun
[`transactionTimeline.ts`](../src/lib/transactionTimeline.ts) (aturan angkanya:
`ACCOUNTING_LOGIC.md` §8.2).

**Pakai untuk:** mengingat kembali ("hari Minggu itu ngapain saja"). Daftar (§3.9) untuk
mencari dan membandingkan. Karena itu yang menonjol di sini hari, siapa, dan untuk apa;
bukan kolom. Untuk riwayat perubahan satu data pakai §4.5.

| Bagian | Isi |
|--------|-----|
| Judul bulan | Nama bulan, jumlah transaksi, uang masuk & keluar. Judulnya sekaligus pemilih bulan (`<select>` native transparan di atasnya) |
| Kolom tanggal | Angka besar + nama hari; "Hari ini" memakai `primary`. Menempel selama harinya masih terlihat. Di HP jadi satu baris: "Minggu, 20 Desember", diawali garis tipis (lihat aturan) |
| Simpul 28px di garis | Arah uang, sama dengan daftar transaksi kontak: hijau masuk, merah keluar, abu bila kas tidak bergerak. Merahnya sengaja beda dengan panah abu di daftar (§3.9): di sini abu sudah berarti "kas tidak bergerak". Di mode pilih jadi checkbox |
| Isi | Nama + badge kategori, lalu keterangan (maks. 2 baris) |
| Kanan | Nominal, lalu keterangan pendek: "ke Bank", "Belum lunas", "Lunas 20 Des" |

**Aturan:**

- **Satu kolom ke bawah, bukan zig-zag kiri-kanan.** Mata turun lurus, bentuknya sama di
  HP dan desktop, dan urutan DOM = urutan waktu.
- **Bahasa sehari-hari.** Label kategori lengkap (`<RowBadges showLabel>`), bukan kode OPEX/VAR.
- **Jeda ≥ 3 hari ditandai garis putus-putus** ("5 hari tanpa transaksi"), hanya saat daftar
  tidak difilter. Dengan filter aktif kalimat itu tidak benar.
- **Satu hari tidak pernah terpotong.** Dirender ±60 transaksi, dibulatkan ke akhir hari,
  lalu tombol "Tampilkan yang lebih lama". Bukan infinite scroll.
- **Lompat bulan tanpa animasi.** Gulir halus melewati ribuan piksel makan lebih dari sedetik.
- **Di HP tiap hari diawali garis tipis**, kecuali hari pertama bulan (sudah di bawah garis judul
  bulan). Di sana tanggal sebaris dengan isi dan setebal nama transaksi, jadi jarak saja tidak
  cukup memisahkan hari. Garisnya mulai sejajar teks (`left-11`), tidak memotong garis waktu,
  dan tanggal lebih dekat ke transaksinya (12px) daripada ke garis (16px). Warnanya sama dengan
  garis waktu (`gray-200`/`gray-700`), bukan token Divider `gray-100`: di atas kartu terang
  `gray-100` hanya 1,09:1 (tema gelap 1,46:1), nyaris hilang di layar HP. Di md+ kolom tanggal
  sudah memisahkan hari, jadi tanpa garis.
- **Judul bulan hanya sticky di md+.** Di HP yang bergulir dokumennya, sedangkan `<main>`
  ber-`overflow-auto`, jadi `sticky` tidak menempel; di sana dipakai pill bulan (§3.9).
- **Seluruh baris bisa diklik lewat tombol judulnya** (`after:absolute after:inset-0`), bukan
  `role="button"` di pembungkus. Dengan begitu ikon ubah/hapus tidak bersarang di dalam tombol.
- **Panah ← → di modal detail dan "pilih semua" hanya menyentuh baris yang tampil**, di kedua
  tampilan, jadi filter tag ikut. Transaksi yang dibuka dari luar daftar itu (lewat transaksi
  terkait) tidak punya tetangga: kedua panahnya mati, bukan melompat ke baris pertama.
- Lebar isi `TIMELINE_WIDTH` (`max-w-4xl` mulai 1400px) supaya nama dan nominal masih terbaca
  sebagai satu baris.

**Tombol ganti tampilan** memakai `<SegmentedToggle>`: di baris tab untuk md+, di sebelah
tombol Filter untuk HP. Ikon saja di bawah 1400px (`ariaLabel` wajib). Pilihan disimpan per
perangkat (`katalis_tx_view`), bawaannya daftar.

**Filter & Pilih Banyak** ([`TransactionListTools.tsx`](../src/components/transactions/TransactionListTools.tsx)).
Timeline tidak punya header kolom, jadi keduanya butuh tempat sendiri:

- **Mulai `xl` di baris tab**, di kiri menu Tag, supaya isinya langsung di bawah tab (naik 42px).
  Di bawah `xl` tab saja sudah hampir memenuhi baris itu, jadi keduanya tetap di baris sendiri.
- **Gayanya `tabToolClass()`, sama dengan menu Tag:** seredup tab yang tidak dipilih, dan jadi pil
  indigo selama sedang menyaring. Selama panelnya terbuka latarnya abu, karena panel itu muncul di
  bawah baris tab, tidak menempel ke tombolnya.
- **Pilih Banyak paling kiri.** Ia hilang di mode pilih dan di tab Belum Lunas; dari posisi itu
  hilangnya tidak menggeser tombol lain. Kalau bisnisnya punya tag, tulisannya baru tampil mulai
  `2xl`; di bawah itu ikon saja.
- Menambah alat di baris ini: ukur dulu di 1280, 1400, dan 1536px, dalam dua bahasa, dengan hitungan
  tab tiga digit serta filter dan tag yang sedang aktif.

### 3.14 Nomor Transaksi di Dalam Teks

Nomor transaksi lain yang disebut di keterangan ("Penyesuaian TXN-2026-0236: …") adalah tautan ke
transaksi itu. Di modal detail, tampilkan teksnya lewat
[`<TransactionRefText>`](../src/components/transactions/detail/TransactionRefText.tsx).

- **Klik membuka sumbernya di modal yang sama** (`onOpen`). Cmd/Ctrl+klik membukanya di tab baru.
- **Panah di kiri judul kembali ke transaksi sebelumnya** (`back`, §3.6). `TransactionDetailModal`
  mencatat jejaknya sendiri untuk semua tautan di dalamnya, termasuk riwayat pembayaran dan stok
  terjual, sampai modalnya ditutup. Panah ← → tidak dicatat: itu pindah ke baris sebelah.
- **Garis bawahnya selalu tampil**, tidak menunggu disorot. `primary-600` di tengah teks `gray-900`
  hanya berbeda 2,8:1, dan di HP tidak ada hover.
- **Nomor yang tidak ketemu tetap teks biasa**, mis. karena transaksinya sudah dihapus.
- **Di baris daftar dan Timeline nomornya tetap teks**, karena seluruh barisnya sudah bisa diklik.

---

---

## 4. Layout Patterns

### 4.1 Halaman Dashboard (`(dashboard)/` routes)

Struktur standar:
```tsx
<div className="space-y-6">
  {/* Header */}
  <div className="flex items-center justify-between">
    <h1 className="flex items-center gap-3 text-2xl font-bold text-gray-800 dark:text-gray-100">
      <LedgerIcon className="page-icon" />  {/* ikon yang sama dengan menunya, §1.13 */}
      Judul Halaman
    </h1>
    <button className="btn-primary">Aksi Utama</button>
  </div>

  {/* KPI cards (opsional) */}
  <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
    {/* ... */}
  </div>

  {/* Main content */}
  <div className="card-static">{/* ... */}</div>
</div>
```

**Header dengan beberapa aksi** (contoh: `/transactions`). Di md+ sidebar memakan 224px, jadi pada
768px konten tinggal ±480px, tidak cukup untuk judul + empat tombol berlabel. Aturannya:
- Label tombol **tidak pernah pecah baris** (`whitespace-nowrap`). Yang menyesuaikan lebar adalah
  tata letaknya, bukan teksnya.
- Judul dan aksi **ditumpuk sampai lebarnya terbukti cukup** (di `/transactions`: sebaris mulai
  `lg`), dan baris aksi diberi `flex-wrap` sebagai jaring pengaman. Judul yang dibiarkan menyusut
  (`min-w-0`) di baris yang sesak akan menimpa tombol.
- Tombol sekunder boleh **ikon saja** di lebar menengah, dengan `aria-label` + `title`, dan 44×44
  di HP (§6). Tingginya disamakan dengan yang berlabel (ikon `my-0.5`), karena tinggi baris dipakai
  menghitung header yang menyempit saat daftar digulir.
- Di md+ aksi sekunder **tanpa kotak**; kotaknya baru muncul saat disorot. Dengan begitu CTA utama
  satu-satunya yang berbentuk tombol. Bordernya transparan, bukan dihapus, karena tingginya ikut
  hitungan di atas. Di HP kotaknya tetap, sebagai penanda area sentuh. Selama header masih bertumpuk
  (`md`), `-ml-3` menyejajarkan ikon pertama dengan judul.
- Teks aksi sekunder itu senada menu sidebar yang diam (`font-medium text-gray-500`) dan baru
  `gray-800` saat disorot. Yang berubah hanya warnanya: tebal huruf yang ikut berubah menggeser tombol
  di sebelahnya. Ikonnya `gray-400` selama labelnya tampil; kalau tinggal ikon, warnanya sama dengan
  teks (`gray-400` di latar terang cuma 2,5:1).
- **Jangan ulang tujuan yang sudah ada di sidebar.** Di md+ sidebar selalu terlihat, jadi pintasan
  Kontak di `/transactions` hanya tampil di HP.
- **Di HP, jangan ulang CTA "tambah"** yang sudah ada sebagai FAB Entri Cepat di
  `app/(dashboard)/layout.tsx`: tombol header seperti itu `hidden md:flex`.
- Ukur, jangan menebak: cek 320–1440px di kedua bahasa (label Inggris lebih panjang).

**Form dengan panel pilihan di samping** (contoh: Journal Entry). Panel 288px + sidebar hanya
menyisakan ±160px untuk form di tablet, dan nol di HP. Aturannya:
- Dua panel berdampingan **baru mulai `lg`**. Di bawah itu pilihannya jadi deretan chip setinggi 44px
  di atas form: satu baris yang digeser di HP (`overflow-x-auto scrollbar-hide`), turun baris di `md`.
  Chip yang terpilih digeser ke tengah supaya tidak terpotong tepi layar.
- Isian berpasangan satu kolom di HP, dua kolom mulai `sm`.
- **Tabel isian** (baris jurnal) jadi kartu bertumpuk di bawah `lg`, dan nama kolomnya pindah ke atas
  tiap isian. Kalau digeser, akun dan nominalnya tidak pernah terlihat bersamaan.
- **Tabel baca** yang tidak muat menurunkan rinciannya ke baris kedua. Angka yang dicari user (sisa
  hak, sisa tagihan) harus terlihat tanpa menggeser.
- Keterangan di bawah judul kartu memakai lebar penuh di HP, tidak berbagi baris dengan tombol.

**Bar atas aplikasi** ([`Header.tsx`](../src/components/layout/Header.tsx)). Semua isinya anak langsung
satu baris flex. Kalau ruangnya kurang, yang mengalah selalu dengan urutan ini:
1. **Pencarian** menyusut dulu, dari 360px sampai 160px. Di `md` tinggal ikonnya.
2. Setelah itu **nama bisnis** dipotong (`truncate`, nama lengkapnya di `title`). Label jenis bisnis
   baru tampil mulai `lg`.
3. **Nama dan peran user** baru tampil mulai `xl`, paling lebar 160px. Di bawah itu tetap terbaca
   pembaca layar (`sr-only xl:not-sr-only`).

Entri Cepat, lonceng, dan profil tidak pernah menyusut (`flex-shrink-0`), jadi pintu ke Pengaturan dan
Keluar selalu terlihat. Elemen baru di bar ini wajib punya aturan yang sama: tidak menyusut, dan jelas
mulai lebar berapa ia tampil. Uji dengan nama bisnis dan nama user yang panjang, sidebar lebar dan
diciutkan; dengan nama pendek saja masalahnya tidak kelihatan.

### 4.2 Empty State

**Selalu pakai komponen `<EmptyState>`** — jangan tulis inline. Terekstraksi di [`src/components/ui/EmptyState.tsx`](../src/components/ui/EmptyState.tsx). Menyeragamkan state kosong lintas halaman daftar (sebelumnya ad-hoc: `Inbox` + `<p>` abu-abu, kartu indigo, dll).

Dua varian:
- **`neutral`** (default) — ikon abu-abu, untuk daftar yang kebetulan kosong (mis. "belum ada lead pada filter ini", "tidak ada bisnis aktif").
- **`accent`** — kartu indigo bernada ajakan, untuk momen first-use / "aha" (mis. dashboard tanpa transaksi → dorong aksi pertama).

`size="sm"` untuk panel/kolom sempit (padding lebih kecil), `md` default. `action` menerima node bebas (pakai `.btn-primary` / `.btn-ghost`).

```tsx
// First-use (momen aha) — dashboard kosong
<EmptyState
  variant="accent"
  icon={ClipboardList}
  title={t.dashboard.noTransactions}
  description={t.dashboard.noTransactionsDesc}
  action={<button onClick={...} className="btn-primary">{t.dashboard.addFirstTransaction}</button>}
/>

// Daftar kosong biasa (netral, panel sempit)
<EmptyState size="sm" icon={Inbox} title="Belum ada lead." />
```

### 4.3 Loading Skeleton

**Untuk initial page-load, pakai skeleton berbentuk konten — bukan spinner terpusat.** Skeleton menahan layout agar tidak "melompat" saat data masuk (KB §5 konsistensi internal). Bentuk kanonik di [`src/components/ui/PageSkeleton.tsx`](../src/components/ui/PageSkeleton.tsx):

**Skeleton se-halaman** (punya header sendiri — dipakai sebagai `return` awal atau `Suspense` fallback):

| Komponen | Untuk halaman |
|----------|---------------|
| `<PageSkeleton>` | dashboard-style (header + KPI cards + chart + list) |
| `<ReportSkeleton>` | laporan (cash-flow, income-statement, balance-sheet, scenario-modeling) — 2 chart + summary |
| `<TableSkeleton>` | tabular (trial-balance, ar-ap, transactions, invoices, general-ledger) — header + baris tabel |
| `<FormSkeleton>` | halaman pengaturan 2 panel (settings) — header + panel profil + tumpukan kartu isian |
| `<HubSkeleton>` | Konten Situs (`/admin`) — header + grid kartu menu; dipasang dari layout dashboard |
| `<CardFormSkeleton>` | kartu form terpusat di luar layout dashboard (setup-business, join-business); taruh di dalam pembungkus kanvas halaman (`bg-gray-50 dark:bg-gray-900`, sama dengan shell aplikasi) |

**Skeleton region** (tanpa header — untuk bagian yang memuat sendiri sementara header/tab halaman sudah tampil):

| Komponen | Untuk region |
|----------|--------------|
| `<CardGridSkeleton count={6}>` | grid kartu (daftar bisnis) |
| `<ListSkeleton rows={8} className="p-3">` | daftar/panel sempit (sidebar akun di buku besar, daftar bisnis di join-business) |

```tsx
// Page-load state & Suspense fallback pakai skeleton yang sama
if (loading) return <ReportSkeleton />;
// ...
<Suspense fallback={<ReportSkeleton />}>
  <ReportPageInner />
</Suspense>
```

Semua skeleton dibungkus `SkeletonRoot`: `role="status"` + `aria-busy` + teks `sr-only` dari `t.common.loading`, supaya status memuat tetap terbaca screen reader setelah teks "Memuat…" milik spinner dihapus. Skeleton yang ditulis langsung di halamannya juga memakai pembungkus ini.

**Balok di dalam kartu memakai `dark:bg-gray-700/60`, bukan `gray-800`.** Kartu gelap sendiri berwarna `gray-800`, jadi balok `gray-800` tidak terlihat dan halamannya tampak kosong. `ListSkeleton` sudah begitu karena dipakai di kanvas maupun di dalam kartu.

**Halaman yang memuatnya lama: `SlowLoading` di atas skeleton.** Skeletonnya tetap. Layout menambahkan ikon halaman itu yang bergerak, di tengah isi ([`SlowLoading.tsx`](../src/components/layout/SlowLoading.tsx); kapan tampilnya diatur [`pageLoading.ts`](../src/lib/pageLoading.ts)).

**Ikonnya saja, tanpa kotak dan tanpa tulisan** (keputusan user, 1 Januari 2027: harus menyatu dengan halaman). Kotak di tengah layar terbaca seperti popup, dan tulisannya keburu hilang sebelum dibaca karena pemuatannya cuma 0,5–1,5 detik. Supaya tetap terbaca tanpa kotak, skeleton di belakangnya berhenti berdenyut, dan di tema gelap diredupkan separuh (`[data-behind-icon]` di `globals.css`).

| Rata-rata muat halaman itu di browser ini | Ikon tampil setelah |
|---|---|
| lama (≥ 0,4 detik) | 0,1 detik, hampir bersamaan dengan skeleton |
| belum pernah dibuka | 0,4 detik |
| cepat | 0,7 detik, kalau kali ini ternyata lama |

- **Halaman baru tidak perlu memasang apa pun** selain skeletonnya. Skeleton se-halaman dan `CardGridSkeleton` melapor sendiri. `ListSkeleton` dan `SkeletonRoot` melapor bila diberi prop `page`: pakai bila ia isi utama halaman, jangan untuk panel kecil. Skeleton yang tidak bisa dibungkus `SkeletonRoot` (Market) memanggil `usePageLoadingSignal()` sendiri dan memasang kembaliannya sebagai `data-behind-icon`.
- **Hanya saat masuk halaman atau ganti bisnis.** Ganti filter, segarkan, dan pemuatan ulang setelah menyimpan cukup skeleton; ikon yang muncul tiap kali di situ mengganggu.
- **Tab yang memuat datanya sendiri dihitung seperti halaman** (pengaturan bisnis): panggil `startTabVisit()` saat pindah tab, dan pakai `<ListSkeleton page>` selama isinya dimuat, bukan spinner atau kosong. Lamanya dicatat terpisah dari membuka halamannya dari menu, supaya tab yang cepat tidak berkedip.
- **Tab yang kodenya dipisah (`dynamic()`) diunduh lebih dulu,** begitu isi tab pertama tampil. Fungsi pemuatnya satu untuk `dynamic()` dan untuk pengunduhan awalnya, karena `import()` yang ditulis dua kali menjadi dua berkas. Nilai tabnya lewat `useDeferredValue`. Tanpa keduanya React menahan skeletonnya minimal 0,3 detik walau kodenya sudah ada (contoh: pengaturan bisnis). Unduhan awal yang gagal harus ditangani (`orReload` di halaman itu): berkasnya tidak dicoba lagi sampai halaman dimuat ulang.
- **Isi tidak pernah menunggu ikonnya.** Begitu data datang ikonnya pudar, dan selama tampil klik tetap menembusnya.
- **Letaknya mengikuti skeleton,** supaya tidak bertumpuk dengan tulisan atau tombol. Biasanya di tengah isi. Kalau kepala halamannya setinggi itu (Point of Sales di HP), ia turun sampai masuk ke skeleton; kalau yang dimuat hanya panel daftar (Buku Besar, Leads), ia ke tengah panel itu. Saat skeletonnya berganti, ikonnya bergeser 0,3 detik, tidak melompat.
- **Ikonnya ikon menu halaman itu, dalam gaya yang dipilih user (§1.13).** AXION: cincinnya melompat lalu mendarat, atau jarum dan lengannya berayun kalau cincinnya poros (Dashboard, Neraca). Klasik: seluruh ikonnya melompat. Gerakannya di `globals.css` (`.loading-icon`). Halaman tanpa ikon menu (Pengaturan, Agentic Workspace) memakai huruf O dari logo.
- Ikonnya dari `getPageIcon` di `src/lib/navigation.ts`. Halaman yang tidak ada di menu perlu ditambahkan di sana; `tests/unit/getPageIcon.test.ts` gagal kalau ada yang terlewat, atau kalau ikonnya beda dengan yang di judul halaman.
- Reduced motion: ikonnya diam.
- `/admin` memeriksa hak akses di server sebelum menggambar apa pun, jadi skeletonnya dipasang layout dashboard lewat `<Suspense>` setelah pindah menu. Jangan diganti `loading.tsx`: orang luar yang membuka `/admin` akan menerima status 200, padahal harus 404.

**Reduced motion — sudah global, jangan diulang di call site.** `app/globals.css` mematikan `animate-pulse`, `animate-ping`, dan `animate-bounce` di bawah `prefers-reduced-motion: reduce` (elemennya tetap tampil diam, jadi statusnya tetap terbaca). Aturan per-call-site `motion-reduce:animate-none` dulu wajib, tapi per Desember 2026 baru 3 dari 63 pemakaian yang menulisnya — makanya dipindah ke satu tempat. `animate-spin` sengaja **tidak** ikut: spinner yang berhenti terbaca seperti macet.

**Spinner (`animate-spin`) tetap benar untuk aksi inline** — tombol Save/Submit yang sedang proses, ikon Refresh yang berputar — bukan untuk memuat seluruh halaman atau region daftar. Pakai `<Loader2 className="w-4 h-4 animate-spin" />` dari lucide, bukan `div` ber-`border-t-transparent` buatan tangan atau SVG sendiri, dan bukan ikon aksi yang dibuat memantul/berdenyut (`Download` + `animate-bounce`/`animate-pulse`) — itu bukan pola loading yang dikenali pengguna.

### 4.4 Nested Panel (info box)

```tsx
<div className="bg-gray-50 dark:bg-gray-800 rounded-xl p-4">
  <p className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Judul</p>
  <p className="text-xs text-gray-500 dark:text-gray-400">Deskripsi...</p>
</div>
```

### 4.6 Kartu KPI Hero (angka penutup laporan)

Kartu bertekst putih yang menutup laporan — Laba Bersih di income statement, Arus
Kas Bersih di cash flow. **Fill solid semantik, bukan gradient.**

```tsx
const surface =
  value === 0  ? 'bg-gray-500 shadow-gray-500/10 dark:shadow-gray-900/20'
: value >  0   ? 'bg-emerald-500 shadow-emerald-500/10 dark:shadow-emerald-900/20'
               : 'bg-red-500 shadow-red-500/10 dark:shadow-red-900/20';

<div className={`relative rounded-2xl p-6 text-white shadow-lg ${surface} mt-4`}>
```

- Warna dari §1.2 (Success/Danger/Neutral) — angkanya yang bercerita, bukan warnanya
- **Jangan** tambahkan blob `blur-3xl` di pojok kartu
- **Jangan** `bg-gradient-to-br from-emerald-500 via-emerald-500 to-teal-500` — `from`
  dan `via` sama persis, jadi itu gradient palsu yang cuma menyelipkan hue kedua
- Warna shadow harus ikut varian; sebelum 12 Sep 2026 `shadow-emerald-*` ter-hardcode
  walau kartunya merah

### 4.5 Timeline Riwayat (audit / diff)

Untuk daftar kejadian berurutan waktu — riwayat perubahan transaksi, jejak audit.
Untuk menampilkan transaksinya sendiri menurut waktu, lihat §3.13.
Referensi: bagian *Riwayat Perubahan* di [`TransactionDetailModal.tsx`](../src/components/transactions/TransactionDetailModal.tsx).

```tsx
<ol className="space-y-5">
  {entries.map((e, i) => (
    <li key={e.id} className="relative pl-5">
      {/* rel: -bottom-5 harus sama dengan space-y-5 induknya; sembunyikan di entri terakhir */}
      {i < entries.length - 1 && (
        <span aria-hidden className="absolute left-[3px] top-4 -bottom-5 w-px bg-gray-200 dark:bg-gray-700" />
      )}
      <span aria-hidden className="absolute left-0 top-[7px] w-[7px] h-[7px] rounded-full bg-primary-500" />
      {/* kepala: aksi + waktu + pelaku */}
      {/* isi: <dl className="grid grid-cols-[6rem_minmax(0,1fr)] gap-x-3 gap-y-1.5 text-xs"> */}
    </li>
  ))}
</ol>
```

**Aturan diff nilai lama → baru:**

- Satu baris per field: label (kolom kiri, `text-gray-500`) + nilai. Jangan pakai blok "Before:"/"After:" bertumpuk — tinggi tiga kali lipat untuk informasi yang sama.
- Nilai lama `text-gray-400 dark:text-gray-500 line-through`, panah `ArrowRight` `w-3 h-3 text-gray-300 dark:text-gray-600`, nilai baru `font-medium text-gray-800 dark:text-gray-100`.
- **Tanpa latar merah/hijau.** Arah perubahan sudah terbaca dari urutan + coretan + panah; blok warna di sini melanggar aturan §7 (warna untuk kategori, bukan dekorasi). Warna hanya di titik & label aksi: dibuat `emerald`, diubah `primary`, dihapus `red`.
- Baris memakai `display: contents` (`<div className="contents">`) supaya tetap satu grid dua kolom walau dibungkus elemen ber-`key`.

**Nilai yang ditampilkan wajib sudah diformat.** Nilai mentah dari DB (UUID akun, ISO timestamp, enum huruf kecil, dump JSON) tidak boleh sampai ke layar — pakai `formatAuditValue(value, { field, resolveAccount, labels })` di [`src/lib/api/audit.ts`](../src/lib/api/audit.ts), dan simpan nilai asli di `title` untuk yang dipendekkan.

---

## 5. Dark Mode

- Class-based via `next-themes`: kelas `.dark` ditambahkan ke `<html>`
- **Setiap color utility wajib punya pasangan `dark:`** — tidak ada pengecualian. CI akan menangkap inline class yang lupa dark variant suatu saat.
- Hindari `bg-white` tanpa `dark:bg-gray-800`, `text-gray-800` tanpa `dark:text-gray-100`, dst.
- Reference mapping ada di [docs/dark-mode-hover-locations.md](./dark-mode-hover-locations.md)

**Satu famili neutral saja: `gray-*`.** Ada tiga tema (Terang / Gelap / Midnight)
tapi hanya dua state yang ditulis — Midnight adalah remap near-black atas skala
`gray-*`, dan `dark:` sudah mencakupnya (tidak ada varian `midnight:`).
Konsekuensinya, **`slate-*` / `zinc-*` / `neutral-*` / `stone-*` tidak ikut
ter-remap**: di Midnight mereka duduk sebagai tambalan navy (slate) atau
coklat (stone) di atas kanvas hitam. Berlaku juga untuk hex mentah
(`bg-[#1f2937]`).

Yang bermasalah khususnya adalah pasangan yang **kedua sisinya** non-gray
(`text-slate-600 dark:text-slate-400`) — sisi dark-nya tidak akan ikut Midnight.
Kalau sisi `dark:`-nya sudah `gray-*` (mis. `bg-stone-800 dark:bg-gray-100` pada
bubble chat outbound), nilai non-gray itu hanya tampil di tema Terang dan aman.

Per 13 Sep 2026 seluruh `slate-*` (46 titik: modal Memory Vault di /agent,
OcrResultPreviewModal, /cek-bisnis, journal-entry) sudah dipindah ke `gray-*`.

---

## 6. Accessibility

- **Tap target mobile — dua ambang, jangan dicampur.** **24×24 adalah lantai yang tidak boleh dilanggar** (WCAG 2.5.8 AA): tombol ikon di toolbar/baris padat cukup segini, pakai `min-w-[24px] min-h-[24px]` + `inline-flex items-center justify-center`. **44×44 untuk aksi utama** dan kontrol yang berdiri sendiri (hamburger, tutup modal, tombol di header) — `min-h-[44px] min-w-[44px]`. Membesarkan semua ikon ke 44px akan merusak baris padat; yang dikejar adalah lantai 24px, bukan keseragaman 44px.
  - Menghitungnya: ukuran = ikon + 2×padding. `p-1` + ikon `w-3.5` = 22px (**gagal**), `p-1.5` + `w-3.5` = 26px (lolos). Hati-hati membaca kelas Tailwind desimal — `p-1.5` bukan `p-1`.
- **Landmark:** sidebar dibungkus satu `<nav aria-label>` (bukan per-blok), `<main id="main-content" tabIndex={-1}>` jadi target skip-link yang ada di `app/(dashboard)/layout.tsx`. Halaman yang tidak punya judul terlihat tetap wajib `<h1>` — render `sr-only`, jangan memaksa judul visual yang tidak ada di desain.
- **Focus ring:** pakai `focus:ring-2 focus:ring-primary-500` (sudah di `.input`). Jangan hapus outline tanpa pengganti.
- **Disabled state:** `disabled:opacity-50 disabled:cursor-not-allowed`
- **Alt text:** semua `<img>` wajib ada alt. Icon decoratif di dalam button yang sudah ada label text tidak perlu alt.
- **Aria label:** button icon-only wajib `aria-label`
- **Error form wajib tertaut ke input-nya.** Border merah saja tidak terbaca screen reader maupun pengguna buta warna. Jangan render `<p>` error lepas di call site — kirim lewat prop `error` (`FloatingField`, `FloatingSelect`, `AccountDropdown`, `CurrencyInputWithCalculator`, `ContactAutocomplete`), yang memasang `aria-invalid` + `aria-describedby` sekaligus. Pesan tingkat form (gagal simpan, debit≠kredit) bukan error field: beri `role="alert"`, dan untuk error submit di form panjang pindahkan fokus ke sana.
- **State memuat = skeleton, bukan spinner.** Spinner hanya untuk indikator di dalam tombol atau ikon refresh. Untuk halaman/panel/daftar pakai varian di [`PageSkeleton.tsx`](../src/components/ui/PageSkeleton.tsx) — `PageSkeleton`, `TableSkeleton`, `ReportSkeleton`, `FormSkeleton`, `CardFormSkeleton`, `CardGridSkeleton`, `ListSkeleton`. Semuanya sudah membawa `role="status"` + `aria-busy` dan `motion-reduce`. Tiap route dashboard juga punya `loading.tsx` yang me-render varian yang cocok (kecuali stub hub statis & route redirect).
- **State kosong = `<EmptyState>`.** Jangan bikin ikon + `<p>` abu-abu sendiri; komponennya ada di [`EmptyState.tsx`](../src/components/ui/EmptyState.tsx) dengan `variant` (`neutral`/`accent`), `size` (`sm`/`md`), dan slot `action` untuk tombol/link jalan keluar.
- **Dialog:** selalu lewat `<Modal>`, `<AnimatedDialog>`, atau `<FlipCard>` (§3.12) — ketiganya sudah membawa kontrak fokus & ARIA di §3.6. Jangan bikin `fixed inset-0` sendiri.
- **Jangan pakai dialog native.** `window.confirm()` diganti `useConfirm()` (§3.6); `alert()` diganti `toast.error()` dari sonner. Keduanya sudah nol pemakaian di repo — kalau muncul lagi, itu regresi.
- **Kegagalan yang dipicu user wajib terlihat.** `catch` yang cuma `console.error` di alur submit/hapus/simpan = kegagalan senyap. Kalau kegagalannya memang tidak perlu diumumkan (aksi utamanya sudah berhasil, sisanya cuma pembersihan), tulis alasannya di komentar — supaya pembaca berikutnya tahu itu keputusan, bukan kelalaian.
- **Umpan balik dinamis:** konten yang berubah tanpa navigasi (jumlah hasil pencarian, progress) wajib diumumkan ke screen reader. Toast pakai `sonner` — sudah punya live region internal. Untuk region kustom (mis. hasil ⌘K), bungkus status dengan `<div className="sr-only" role="status" aria-live="polite">`.
- **Kontras teks:** minimum WCAG AA 4.5:1 untuk teks normal. Warna kategori sudah diverifikasi (§1.3) — hitung ulang saat menambah warna baru.

---

## 7. Do / Don't Quick Reference

| Kasus | ✅ Do | ❌ Don't |
|-------|------|---------|
| Warna brand | `bg-primary-500` | `bg-indigo-500` |
| Button primary | `className="btn-primary"` | Inline `px-4 py-2 bg-primary-500...` |
| Badge kategori | `<CategoryBadge category="EARN" />` | `.badge-earn` (sudah dihapus) atau custom `bg-green-100 text-green-700` |
| Binary toggle (2 opsi) | `rounded-full` pill, active `bg-white text-indigo-500` | `bg-primary-500 text-white` fill |
| Tab navigation | `rounded-xl` container + `rounded-lg` child | Toggle pattern untuk 4+ tab |
| Card | `.card` atau `.card-static` | Inline `bg-white rounded-2xl shadow-sm...` |
| Modal | `<Modal>` component | Custom fixed inset-0 |
| Dark mode | Selalu pair `dark:` | `text-gray-800` tanpa pasangan |
| Avatar / logo | `bg-primary-500 text-white` solid | `bg-gradient-to-br from-indigo-500 to-purple-500` |
| Kanvas auth & onboarding | `bg-gray-50 dark:bg-gray-900` (= shell app) | Wash pastel `from-indigo-50 via-white to-purple-50` |
| Warna tipe akun | Hue semantik §1.4a | Meminjam hue-nya untuk dekorasi |

### 7.1 Anti-slop — berlaku di **seluruh** aplikasi

Aturan di §8.5.8 awalnya cuma untuk landing page. Sejak 12 Sep 2026 aturan ini
berlaku di dashboard, onboarding, modal, dan halaman publik juga:

- ❌ Gradient text `bg-clip-text text-transparent`
- ❌ Gradient multi-hue sebagai fill brand (indigo→purple/violet)
- ❌ Wash pastel 3-stop sebagai background halaman
- ❌ Blob dekoratif `blur-2xl`/`blur-3xl` di dalam kartu
- ❌ Shimmer sweep (`-translate-x-full` + gradient overlay) saat hover
- ❌ Emoji di dalam UI copy atau sebagai ikon — pakai lucide
- ❌ Glyph teks `✓ ✕ ✗ ⚠ ▲ ▼` sebagai ikon — pakai lucide, supaya berat & warnanya terkontrol. Untuk disclosure: `ChevronDown` + `rotate-180` saat terbuka, dan tombolnya wajib `aria-expanded`

Ditambahkan 4 Des 2026 dari sapuan ulang (semuanya ditemukan di kode nyata):

- ❌ **Progres palsu** — frasa status bertahap yang digilir pakai timer untuk satu
  request ("Menganalisis layout…", "Mencocokkan akun…", "Hampir selesai…"). Pengguna
  membaca itu sebagai laporan progres; kalau server tidak mengirim progres sungguhan,
  itu bohong — apalagi bila gilirannya berputar ulang sehingga "Hampir selesai" muncul
  sebelum langkah pertama. Pakai SATU status jujur + `Loader2` (contoh: `OCRScanButton`)
- ❌ **Glassmorphism** di luar backdrop modal & header sticky — `backdrop-blur-md/xl` +
  `bg-white/70` + `border-white/30` + bayangan glow berwarna
- ❌ **Bar aksen gradient** di samping judul section (`w-1 bg-gradient-to-b from-indigo-400 …`)
  atau di tepi baris. Status sudah dibawa border/badge/aksi barisnya
- ❌ Blob blur ukuran berapa pun — aturan `blur-2xl/3xl` di atas juga berlaku untuk `blur-xl`
- ❌ **Menulis ulang `.btn-primary-glow` inline** (`bg-gradient-to-b from-indigo-500 to-indigo-600 … shadow-indigo-500/20`).
  Kalau glow memang tepat, pakai kelasnya; kalau tombolnya di modal/baris, `.btn-primary` (§3.3)
- ❌ Glyph Unicode di PDF — `jsPDF` dengan font bawaan (helvetica, encoding WinAnsi) tidak
  punya `✓ ⚠ ≠ → −`; begitu satu karakter itu muncul, seluruh baris ditulis sebagai byte
  UTF-16 dan tercetak sebagai `'` + huruf berspasi. Di PDF pakai teks polos. Excel &
  Google Sheets aman

Ukurannya sederhana: **kalau elemen itu dihapus dan tidak ada informasi yang
hilang, elemen itu dekorasi.** Hapus.

**Yang sudah diperiksa dan SENGAJA dipertahankan** (jangan "diperbaiki" di sapuan berikutnya):
- Orb gradient radial pada FAB AI & tombol kirim agent (`c2d837f`) — identitas visual AI yang dipilih user
- Hover-lift pada panel dashboard, KPI kalender, widget Import Revenue (`c0dda6f`, `d878325`, `a085122`) — keputusan user
- Hover-lift pada menu sidebar (`.nav-item`, §1.11) — permintaan user, 24 Des 2026
- Gradient fungsional: scrim foto (`from-black/70`), papan catur pratinjau transparansi, mask tepi marquee, `brandGradient()` warna owner, gradient logo Instagram
- Titik `animate-ping` status "live"/agent berjalan & titik `animate-bounce` indikator mengetik — membawa status, dan sudah dimatikan otomatis saat reduced-motion (§4.3)
- Emoji di bot Telegram (medium chat teks polos) dan `⚠️`/`📎` di konten pesan chat AI (butuh state pesan tersendiri — perubahan model, bukan pass visual)

---

## 8. Roadmap Komponen

Status ekstraksi ke `src/components/ui/`:

- [x] `<SegmentedToggle>` — pattern Section 3.1 → [src/components/ui/SegmentedToggle.tsx](../src/components/ui/SegmentedToggle.tsx). **Wajib** digunakan untuk semua binary/ternary toggle — jangan tulis inline lagi.
- [x] `<Tabs>` — [`src/components/ui/Tabs.tsx`](../src/components/ui/Tabs.tsx). **Wajib** digunakan untuk semua tab navigation — jangan tulis inline. Canonical variant: `pill` (spring sliding). `variant="underline"` deprecated.
- [ ] `<Button>` — wrapper dengan variant prop (primary/secondary/danger/ghost + size)
- [ ] `<Badge>` — wrapper dengan variant prop (category/status/custom color)
- [ ] `<EmptyState>` — wrapper pattern Section 4.2

Sampai diekstraksi, **copy pattern dari Section 3** — jangan improvisasi.

### `<SegmentedToggle>` usage

```tsx
import { SegmentedToggle } from '@/components/ui/SegmentedToggle';

<SegmentedToggle
  value={period}
  onChange={setPeriod}
  options={[
    { value: 'monthly', label: 'Monthly' },
    { value: 'yearly', label: 'Yearly' },
  ]}
  ariaLabel="Period"
/>
```

Props: `options` (dengan `icon?` opsional), `value`, `onChange`, `fullWidth?` (untuk modal/auth page), `disabled?`, `ariaLabel?`, `className?`.

---

## 8.5 Landing Page Pattern (Editorial)

Landing page publik ([app/page.tsx](../app/page.tsx)) memakai gaya **editorial fintech** — disiplin tipografi & whitespace, minim gradient, motion restrained-expressive via `framer-motion`. Pola ini terpisah dari dashboard (yang lebih utilitarian).

### 8.5.1 Eyebrow text

Label kecil di atas setiap heading section. Selalu uppercase, tracking lebar, neutral gray.

```tsx
<p className="text-xs font-semibold tracking-[0.18em] uppercase text-gray-500 dark:text-gray-400 mb-5">
  {eyebrow}
</p>
```

- **Jangan** pakai badge berwarna (`bg-indigo-100 text-indigo-700`) untuk eyebrow landing — itu pola dashboard.
- **Jangan** pakai dot `animate-pulse` di samping eyebrow — overdone.

### 8.5.2 Type scale landing

Lebih besar & lebih ketat dari dashboard. Inter, weight 600/700.

| Token | Class | Pakai untuk |
|-------|-------|-------------|
| Display | `text-[clamp(2.75rem,7.2vw,5.75rem)] font-bold leading-[0.95] tracking-[-0.035em]` | Hero h1 |
| Section heading | `text-3xl md:text-4xl lg:text-[2.75rem] font-bold leading-[1.05] tracking-[-0.02em]` | Heading section (h2) |
| Closing heading | `text-4xl md:text-5xl lg:text-6xl font-bold leading-[1.05] tracking-[-0.025em]` | Closing CTA band |
| Lead | `text-base md:text-lg leading-relaxed` (atau `text-lg md:text-xl` di hero) | Paragraf intro |
| Body | `text-sm md:text-base leading-relaxed` | Body item list |

**Aturan warna heading:** solid `text-gray-900 dark:text-gray-100`. **Jangan** pakai gradient text `bg-clip-text` di landing — sudah dianggap "AI-slop". Untuk menekankan, pakai split warna: 1 baris solid + 1 baris `text-gray-400 dark:text-gray-600`.

### 8.5.3 Section rhythm

- **Container:** `container mx-auto px-6 max-w-6xl`
- **Section padding:** `py-24 md:py-32` (closing & hero boleh lebih).
- **Alternating surface:** putih → `bg-gray-50 dark:bg-gray-900/40` dengan `border-y border-gray-200 dark:border-gray-800` → putih. Hindari shadow tebal untuk separasi section.
- **Closing band:** `bg-gray-950 text-white` untuk kontras akhir.

### 8.5.4 Editorial split list (pengganti feature-card-3-kolom)

Untuk daftar 3 fitur, **jangan** pakai 3 card seragam dengan icon di kiri atas (cliché AI). Pakai **editorial split**:

```tsx
<div className="grid grid-cols-[auto_1fr] gap-x-6 md:gap-x-10 py-7 border-b border-gray-200 dark:border-gray-800">
  <span className="text-sm font-mono font-medium text-gray-400 dark:text-gray-600 pt-1 tabular-nums">
    01
  </span>
  <div>
    <h3 className="text-lg md:text-xl font-semibold mb-2 group-hover:text-primary-600 dark:group-hover:text-primary-400 transition-colors">
      {title}
    </h3>
    <p className="text-sm md:text-base text-gray-600 dark:text-gray-400 leading-relaxed">
      {body}
    </p>
  </div>
</div>
```

- Nomor `01/02/03` mono + tabular-nums di kolom kiri sebagai grid marker.
- Border tipis sebagai pemisah, bukan card surface.
- Hover berubah warna heading ke `primary-*`, **bukan** `-translate-y-*` (anti AI-slop).

### 8.5.5 CTA primer

Landing pakai pill rounded penuh + neutral inverse (bukan `.btn-primary` indigo) **dengan hover ke primary-* untuk aksen brand**. Ini sengaja beda dari dashboard: rest state neutral untuk kontras maksimum + nuansa editorial, hover memunculkan warna brand.

```tsx
<Link
  href="/login"
  className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-gray-900 text-white text-sm font-semibold hover:bg-primary-600 dark:bg-white dark:text-gray-900 dark:hover:bg-primary-500 dark:hover:text-white transition-colors cursor-pointer"
>
  {label}
  <ArrowRightIcon />
</Link>
```

**Varian panel gelap.** Di section yang latarnya selalu gelap (mis.
[HealthScoreCalculator](../src/components/landing/HealthScoreCalculator.tsx) di atas
`bg-gray-900`), pakai lengan dark dari pola di atas secara permanen — bukan
gradient, bukan `hover:scale`:

```tsx
className="group flex items-center justify-center gap-2 rounded-full bg-white
           px-6 py-4 text-base font-semibold text-gray-900
           transition-colors hover:bg-primary-500 hover:text-white"
```

Untuk de-emphasis heading di panel gelap, `text-gray-500` (bukan `text-gray-600`
seperti di §8.5.2) — gray-600 di atas gray-900 hanya ~2:1, gagal AA.

CTA sekunder = text link dengan ikon arrow yang nudge:

```tsx
<a className="inline-flex items-center gap-1.5 text-sm font-medium text-gray-700 dark:text-gray-300 hover:text-gray-900 dark:hover:text-gray-100 transition-colors group cursor-pointer">
  {label}
  <span className="transition-transform group-hover:translate-x-1">→</span>
</a>
```

### 8.5.6 Motion (framer-motion)

`framer-motion` v12 terdaftar di [package.json](../package.json). Pola yang dipakai:

| Pola | Kapan | Konfig |
|------|-------|--------|
| `fadeUp` section enter | Setiap section selain hero | `opacity 0→1`, `y 16→0`, `duration 0.5`, `ease [0.22,1,0.36,1]`, `viewport once: true` |
| `fadeUpStagger` parent | Container yang membungkus beberapa anak `fadeUp` | `staggerChildren 0.08`, `delayChildren 0.05` |
| Hero word reveal | Hanya h1 hero | Tiap kata `motion.span` dengan `opacity 0→1`, `y 24→0`, di-stagger lewat parent |
| `useReducedMotion()` | Selalu | Skip animasi jika user prefer reduced motion |

Definisi variants ada di [LandingPageClient.tsx](../src/components/landing/LandingPageClient.tsx). **Jangan** tambah scroll-linked parallax atau infinite loop animation — itu masuk kategori AI-slop untuk produk fintech.

> Larangan di atas berlaku untuk template **SaaS**. Template **Portofolio** (§8.6) sengaja memakai motion scroll-driven atas permintaan user — jangan "membersihkannya" di sapuan anti-slop berikutnya, dan jangan menyalin polanya ke template SaaS atau dashboard.

### 8.5.7 Trust strip (logo marquee + inline stats)

Logo bisnis pelanggan ditampilkan **warna asli** (no grayscale filter). Marquee tetap dipakai untuk social proof.

Stats menggunakan layout **inline baseline** — angka besar dan label uppercase tiny **sejajar pada baseline yang sama**, bukan stacked vertical. Ini supaya selaras secara optis dengan eyebrow text di sisi kiri trust strip:

```tsx
function Stat({ value, label }: { value: string; label: string }) {
  return (
    <div className="flex items-baseline gap-2.5">
      <span className="font-semibold text-gray-900 dark:text-gray-100 text-lg tabular-nums leading-none">
        {value}
      </span>
      <span className="text-[11px] font-medium tracking-[0.12em] uppercase text-gray-500 dark:text-gray-500">
        {label}
      </span>
    </div>
  );
}
```

### 8.5.8 Apa yang tidak boleh muncul di landing

- ❌ Hero gradient text `from-indigo-600 to-purple-600 bg-clip-text text-transparent`
- ❌ Background indigo-50 untuk shell page
- ❌ CTA dengan `bg-gradient-to-r animate-...` bg-position trick
- ❌ Badge eyebrow berwarna dengan dot pulse
- ❌ 3 feature cards seragam icon-top-left dengan `hover:-translate-y-1`
- ❌ Shadow blur tebal sebagai pemisah section
- ❌ Emoji sebagai icon (pakai SVG / lucide)

### 8.6 Landing Pattern — Template Portofolio (Sinematik)

Template halaman depan kedua ([PortfolioLandingClient.tsx](../src/components/landing/portfolio/PortfolioLandingClient.tsx)),
dipilih di /admin/landing. Etalase bisnis Katalis Ventura, bukan halaman produk.
Basisnya tetap editorial §8.5 (eyebrow, pill CTA netral → hover `primary-*`,
palet gray + aksen primary), dengan dua tambahan yang disengaja:

**1. Serif display untuk penekanan.** `Instrument Serif` italic (dimuat hanya di
template ini lewat `portfolio/fonts.ts`) untuk kata yang diapit `*bintang*` di
judul/manifesto, nomor langkah, dan tagline bisnis. Ini **pengganti** gradient
text yang dilarang §7.1 — penekanan lewat rupa huruf, bukan warna.

**2. Motion scroll-driven** (Motion v12 + Lenis). Setiap efek membawa isi:

| Efek | Komponen | Isi yang dibawa |
|------|----------|-----------------|
| Judul huruf-per-huruf dari balik masker | `KineticTitle` | Pernyataan utama |
| Deretan foto bisnis, clip-path reveal + geser saat scroll | `HeroFilmStrip` | Wajah portofolio di atas lipatan |
| Paragraf menyala kata demi kata | `ScrollRevealText` | Manifesto, dibaca sesuai ritme scroll |
| Kartu bisnis bertumpuk (sticky + skala + redup) | `VentureStack` | Satu bisnis per layar |
| Gelembung "Kunjungi" mengikuti kursor | `VentureStack` | Penanda foto bisa diklik (mouse saja) |
| Rel langkah mendatar (section di-pin) | `ApproachRail` | Cara kerja, berurutan |
| Angka menghitung naik | `CountUpStat` | Statistik |
| Screenshot rebah → tegak | `TiltShowcase` | Produk yang dipakai semua bisnis |
| Marquee berkecepatan scroll | `VelocityMarquee` | Ajakan penutup |
| Progres baca (bar `primary-500` 2px) | page | Posisi di halaman panjang |
| Navbar sembunyi saat scroll turun | page | Ruang baca |

**Aturan yang tetap mengikat:**
- **Reduced motion wajib.** Halaman dibungkus `<MotionConfig reducedMotion="user">`;
  komponen yang mengganti STRUKTUR (sticky stack → daftar, rel → grid, marquee →
  diam, Lenis tidak dipasang) memakai `useSafeReducedMotion()` — bukan
  `useReducedMotion()` langsung, karena nilai server (`null`) ≠ nilai browser dan
  struktur DOM yang berbeda memicu hydration mismatch.
- **Anti-slop §7.1 tetap berlaku**: tanpa gradient text, blob, glow, glassmorphism
  (kecuali header sticky), shimmer. Scrim `from-black/70` hanya di atas FOTO.
- **Plat logo bisnis putih di kedua tema** (`bg-white dark:bg-white`) — logo merek
  didesain di atas putih; di latar gelap banyak yang hilang.
- **Band gelap** (`bg-gray-950 text-white`, rel langkah & closing) diberi
  `border-y border-gray-800` supaya tetap terpisah di dark mode.
- Gambar dari CMS lewat `canOptimizeImage()` → host di luar `remotePatterns` =
  `unoptimized`, bukan error.
- Teks animasi tetap teks asli: judul kinetik punya `aria-label` utuh dengan span
  huruf `aria-hidden`; angka count-up merender nilai akhir di HTML server.

---

## 9. Export ke Claude Design

Dokumen ini + folder berikut dirancang untuk dikonsumsi Claude Design saat "Set up your design system":

- **Link code:** arahkan ke repo GitHub ini. Prioritaskan folder:
  - `src/components/ui/` — komponen primitif
  - `app/globals.css` — token CSS + utility classes
  - `tailwind.config.js` — design tokens (warna primary)
  - `docs/DESIGN_SYSTEM.md` — dokumen ini (narasi & spec)
- **Company blurb:** "AXION (Katalis Ventura) — platform akuntansi double-entry untuk UKM Indonesia. Next.js + Tailwind, dark/light mode, bahasa utama Indonesia."
- **Assets:** logo AXION (ikon bintang oranye), font default Tailwind (sans-serif)

Ketika menambah/merubah komponen kanonik, update dokumen ini terlebih dahulu sebelum commit — supaya Claude Design selalu menerima spec yang sinkron.
