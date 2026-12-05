'use client';

/**
 * Editor isi template halaman depan "Portofolio".
 *
 * Bagian dari dokumen `landing` yang sama dengan template SaaS (lihat
 * `LandingContent.portfolio`), jadi simpan/pratinjau/publikasikan & riwayat
 * versinya ikut `LandingEditor`. Komponen ini hanya form-nya.
 *
 * Urutan kartu mengikuti urutan halaman: navbar → hero → section (bisa digeser)
 * → closing → SEO.
 */

import { useState } from 'react';
import { ArrowDown, ArrowUp, Download, Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import {
  ArrayEditor,
  LocalizedField,
  SectionCard,
  TextField,
  emptyLocalized,
} from './SiteEditorFields';
import {
  isPortfolioSectionRendered,
  portfolioAnchorSectionKey,
} from '@/lib/site/landingNav';
import { BUSINESS_SECTOR_PRESETS, type BusinessSectorPreset } from '@/lib/businessSectors';
import type {
  LocalizedText,
  PortfolioLandingContent,
  PortfolioSectionKey,
  PortfolioVenture,
  SiteCta,
} from '@/lib/site/types';

type Updater = (updater: (prev: PortfolioLandingContent) => PortfolioLandingContent) => void;

interface PortfolioEditorProps {
  content: PortfolioLandingContent;
  onChange: Updater;
  openCards: Record<string, boolean>;
  onToggleCard: (key: string) => void;
}

const SECTION_META: Record<PortfolioSectionKey, { title: string; description: string }> = {
  manifesto: {
    title: 'Section — Manifesto',
    description: 'Pernyataan besar yang menyala kata demi kata saat di-scroll',
  },
  ventures: {
    title: 'Section — Portofolio bisnis',
    description: 'Kartu bisnis yang saling menumpuk + deretan foto di hero',
  },
  approach: {
    title: 'Section — Cara kami membangun',
    description: 'Langkah bernomor yang bergeser mendatar',
  },
  numbers: {
    title: 'Section — Angka',
    description: 'Statistik besar yang menghitung naik',
  },
  platform: {
    title: 'Section — Dijalankan di AXION',
    description: 'Tangkapan layar AXION yang tegak saat di-scroll',
  },
};

/** Label sektor dua bahasa untuk impor — diturunkan dari preset resmi. */
const SECTOR_ID_LABEL: Record<BusinessSectorPreset, string> = {
  agribusiness: 'Agribisnis',
  personal_care: 'Perawatan diri',
  accommodation: 'Akomodasi',
  creative_agency: 'Media kreatif',
  food_and_beverage: 'Makanan & minuman',
  finance: 'Keuangan',
};

function sectorLabel(sector: string | null): LocalizedText {
  const preset = BUSINESS_SECTOR_PRESETS.find((item) => item.value === sector);
  if (preset) return { id: SECTOR_ID_LABEL[preset.value], en: preset.label };
  return { id: sector ?? '', en: sector ?? '' };
}

/** Kunci stabil dari nama: "elvéa Indonesia" → "elvea-indonesia". */
function slugKey(name: string): string {
  const base = name
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 50);
  return base || `bisnis-${Date.now()}`;
}

interface PublicBusinessLite {
  id: string;
  business_name: string;
  slug: string | null;
  business_sector: string | null;
  city: string | null;
  logo_url: string | null;
  gallery?: { url: string }[];
}

export function PortfolioEditor({ content, onChange, openCards, onToggleCard }: PortfolioEditorProps) {
  const hiddenTarget = (href: string): string | null => {
    const key = portfolioAnchorSectionKey(href);
    if (!key) return null;
    return isPortfolioSectionRendered(content, key) ? null : SECTION_META[key].title;
  };

  const updateSection = <K extends PortfolioSectionKey>(
    key: K,
    patch: Partial<PortfolioLandingContent['sections'][K]>
  ) =>
    onChange((prev) => ({
      ...prev,
      sections: { ...prev.sections, [key]: { ...prev.sections[key], ...patch } },
    }));

  return (
    <>
      {/* ───────── Navbar ───────── */}
      <SectionCard
        title="Navbar"
        description="Menu atas & tombol masuk"
        open={Boolean(openCards['p-nav'])}
        onToggleOpen={() => onToggleCard('p-nav')}
      >
        <ArrayEditor
          label="Menu navigasi"
          items={content.nav.items}
          max={8}
          addLabel="Tambah menu"
          itemLabel={(item) => item.label.id || item.key}
          makeEmpty={() => ({
            key: `menu-${Date.now()}`,
            label: emptyLocalized(),
            href: '#portfolio',
            visible: true,
          })}
          onChange={(items) => onChange((prev) => ({ ...prev, nav: { ...prev.nav, items } }))}
          renderItem={(item, _index, onItemChange) => (
            <>
              {hiddenTarget(item.href) && (
                <p className="rounded-lg bg-amber-50 px-3 py-2 text-xs text-amber-800 dark:bg-amber-900/20 dark:text-amber-200">
                  Menu ini menunjuk ke {hiddenTarget(item.href)} yang sedang disembunyikan, jadi
                  ia tidak tampil di navbar.
                </p>
              )}
              <LocalizedField
                label="Label"
                value={item.label}
                onChange={(label) => onItemChange({ ...item, label })}
              />
              <div className="grid gap-4 sm:grid-cols-2">
                <TextField
                  label="Link"
                  hint="#about, #portfolio, #approach, #numbers, #platform, atau path"
                  value={item.href}
                  onChange={(href) => onItemChange({ ...item, href })}
                />
                <div className="flex items-end pb-1">
                  <label className="inline-flex cursor-pointer items-center gap-2 text-sm text-gray-700 dark:text-gray-300">
                    <input
                      type="checkbox"
                      checked={item.visible}
                      onChange={(event) => onItemChange({ ...item, visible: event.target.checked })}
                      className="h-4 w-4 rounded border-gray-300 text-primary-500 focus:ring-primary-500 dark:border-gray-600"
                    />
                    Tampilkan menu ini
                  </label>
                </div>
              </div>
            </>
          )}
        />
        <CtaFields
          label="Tombol kanan atas"
          value={content.nav.cta}
          onChange={(cta) => onChange((prev) => ({ ...prev, nav: { ...prev.nav, cta } }))}
        />
      </SectionCard>

      {/* ───────── Hero ───────── */}
      <SectionCard
        title="Hero"
        description="Judul kinetik raksasa + deretan foto bisnis"
        open={Boolean(openCards['p-hero'])}
        onToggleOpen={() => onToggleCard('p-hero')}
      >
        <LocalizedField
          label="Eyebrow"
          value={content.hero.eyebrow}
          onChange={(eyebrow) => onChange((prev) => ({ ...prev, hero: { ...prev.hero, eyebrow } }))}
        />
        <LocalizedField
          label="Judul"
          hint="Enter = baris baru. Apit kata dengan *bintang* untuk huruf miring serif — contoh: bisnis yang *bertahan*."
          multiline
          rows={2}
          value={content.hero.title}
          onChange={(title) => onChange((prev) => ({ ...prev, hero: { ...prev.hero, title } }))}
        />
        <LocalizedField
          label="Paragraf pembuka"
          multiline
          value={content.hero.subtitle}
          onChange={(subtitle) => onChange((prev) => ({ ...prev, hero: { ...prev.hero, subtitle } }))}
        />
        <div className="grid gap-5 lg:grid-cols-2">
          <CtaFields
            label="Tombol utama"
            value={content.hero.primaryCta}
            onChange={(primaryCta) =>
              onChange((prev) => ({ ...prev, hero: { ...prev.hero, primaryCta } }))
            }
          />
          <CtaFields
            label="Tombol kedua"
            value={content.hero.secondaryCta}
            onChange={(secondaryCta) =>
              onChange((prev) => ({ ...prev, hero: { ...prev.hero, secondaryCta } }))
            }
          />
        </div>
        <p className="text-xs text-gray-500 dark:text-gray-400">
          Deretan foto di bawah judul diambil otomatis dari daftar bisnis di section Portofolio.
        </p>
      </SectionCard>

      {/* ───────── Section, urut sesuai sectionOrder ───────── */}
      {content.sectionOrder.map((key, index) => {
        const meta = SECTION_META[key];
        const section = content.sections[key];
        const cardKey = `p-${key}`;

        const moveSection = (to: number) => {
          if (to < 0 || to >= content.sectionOrder.length) return;
          onChange((prev) => {
            const order = [...prev.sectionOrder];
            const [moved] = order.splice(index, 1);
            order.splice(to, 0, moved);
            return { ...prev, sectionOrder: order };
          });
        };

        return (
          <SectionCard
            key={key}
            title={meta.title}
            description={meta.description}
            open={Boolean(openCards[cardKey])}
            onToggleOpen={() => onToggleCard(cardKey)}
            visible={section.visible}
            onToggleVisible={() => updateSection(key, { visible: !section.visible })}
          >
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => moveSection(index - 1)}
                disabled={index === 0}
                className="btn-ghost !py-1.5 text-xs inline-flex items-center gap-1"
              >
                <ArrowUp className="h-3.5 w-3.5" /> Naikkan
              </button>
              <button
                type="button"
                onClick={() => moveSection(index + 1)}
                disabled={index === content.sectionOrder.length - 1}
                className="btn-ghost !py-1.5 text-xs inline-flex items-center gap-1"
              >
                <ArrowDown className="h-3.5 w-3.5" /> Turunkan
              </button>
            </div>

            {key === 'manifesto' && (
              <>
                <LocalizedField
                  label="Eyebrow"
                  value={content.sections.manifesto.eyebrow}
                  onChange={(eyebrow) => updateSection('manifesto', { eyebrow })}
                />
                <LocalizedField
                  label="Pernyataan"
                  hint="Satu–tiga kalimat. *Bintang* = miring serif."
                  multiline
                  rows={4}
                  value={content.sections.manifesto.statement}
                  onChange={(statement) => updateSection('manifesto', { statement })}
                />
              </>
            )}

            {key === 'numbers' && (
              <>
                <LocalizedField
                  label="Eyebrow"
                  value={content.sections.numbers.eyebrow}
                  onChange={(eyebrow) => updateSection('numbers', { eyebrow })}
                />
                <ArrayEditor
                  label="Statistik"
                  items={content.sections.numbers.items}
                  max={6}
                  addLabel="Tambah angka"
                  itemLabel={(item) => `${item.value} — ${item.label.id}`}
                  makeEmpty={() => ({ value: '', label: emptyLocalized() })}
                  onChange={(items) => updateSection('numbers', { items })}
                  renderItem={(item, _i, onItemChange) => (
                    <>
                      <TextField
                        label="Nilai"
                        hint="Teks bebas: 6, 120+, 100%, Rp2.500. Angka di depan akan dihitung naik."
                        value={item.value}
                        onChange={(value) => onItemChange({ ...item, value })}
                      />
                      <LocalizedField
                        label="Label"
                        value={item.label}
                        onChange={(label) => onItemChange({ ...item, label })}
                      />
                    </>
                  )}
                />
              </>
            )}

            {(key === 'ventures' || key === 'approach' || key === 'platform') && (
              <>
                <LocalizedField
                  label="Eyebrow"
                  value={content.sections[key].eyebrow}
                  onChange={(eyebrow) => updateSection(key, { eyebrow })}
                />
                <LocalizedField
                  label="Judul"
                  value={content.sections[key].title}
                  onChange={(title) => updateSection(key, { title })}
                />
                <LocalizedField
                  label="Paragraf"
                  multiline
                  rows={2}
                  value={content.sections[key].lead}
                  onChange={(lead) => updateSection(key, { lead })}
                />
              </>
            )}

            {key === 'ventures' && (
              <VenturesField
                items={content.sections.ventures.items}
                onChange={(items) => updateSection('ventures', { items })}
              />
            )}

            {key === 'approach' && (
              <ArrayEditor
                label="Langkah"
                items={content.sections.approach.steps}
                max={8}
                addLabel="Tambah langkah"
                itemLabel={(item) => `${item.n} — ${item.title.id}`}
                makeEmpty={() => ({
                  n: String(content.sections.approach.steps.length + 1).padStart(2, '0'),
                  title: emptyLocalized(),
                  body: emptyLocalized(),
                })}
                onChange={(steps) => updateSection('approach', { steps })}
                renderItem={(item, _i, onItemChange) => (
                  <>
                    <TextField
                      label="Nomor"
                      value={item.n}
                      onChange={(n) => onItemChange({ ...item, n })}
                    />
                    <LocalizedField
                      label="Judul langkah"
                      value={item.title}
                      onChange={(title) => onItemChange({ ...item, title })}
                    />
                    <LocalizedField
                      label="Penjelasan"
                      multiline
                      rows={2}
                      value={item.body}
                      onChange={(body) => onItemChange({ ...item, body })}
                    />
                  </>
                )}
              />
            )}

            {key === 'platform' && (
              <>
                <CtaFields
                  label="Tombol"
                  value={content.sections.platform.cta}
                  onChange={(cta) => updateSection('platform', { cta })}
                />
                <div className="grid gap-4 sm:grid-cols-2">
                  <TextField
                    label="Tangkapan layar (mode terang)"
                    hint="Path di /public atau URL https"
                    value={content.sections.platform.imageLight}
                    onChange={(imageLight) => updateSection('platform', { imageLight })}
                  />
                  <TextField
                    label="Tangkapan layar (mode gelap)"
                    value={content.sections.platform.imageDark}
                    onChange={(imageDark) => updateSection('platform', { imageDark })}
                  />
                </div>
              </>
            )}
          </SectionCard>
        );
      })}

      {/* ───────── Closing ───────── */}
      <SectionCard
        title="Closing"
        description="Teks raksasa berjalan + ajakan kolaborasi"
        open={Boolean(openCards['p-closing'])}
        onToggleOpen={() => onToggleCard('p-closing')}
        visible={content.closing.visible}
        onToggleVisible={() =>
          onChange((prev) => ({
            ...prev,
            closing: { ...prev.closing, visible: !prev.closing.visible },
          }))
        }
      >
        <LocalizedField
          label="Teks berjalan"
          hint="Pendek saja — tampil sangat besar dan diulang"
          value={content.closing.marquee}
          onChange={(marquee) => onChange((prev) => ({ ...prev, closing: { ...prev.closing, marquee } }))}
        />
        <LocalizedField
          label="Judul"
          value={content.closing.title}
          onChange={(title) => onChange((prev) => ({ ...prev, closing: { ...prev.closing, title } }))}
        />
        <LocalizedField
          label="Paragraf"
          multiline
          rows={2}
          value={content.closing.lead}
          onChange={(lead) => onChange((prev) => ({ ...prev, closing: { ...prev.closing, lead } }))}
        />
        <CtaFields
          label="Tombol"
          value={content.closing.cta}
          onChange={(cta) => onChange((prev) => ({ ...prev, closing: { ...prev.closing, cta } }))}
        />
      </SectionCard>

      {/* ───────── SEO ───────── */}
      <SectionCard
        title="SEO halaman depan"
        description="Judul & deskripsi di Google saat template ini aktif"
        open={Boolean(openCards['p-seo'])}
        onToggleOpen={() => onToggleCard('p-seo')}
      >
        <p className="rounded-xl bg-gray-50 p-4 text-xs text-gray-600 dark:bg-gray-900/40 dark:text-gray-400">
          Hanya berlaku untuk halaman depan selama template Portofolio aktif. Gambar kartu share
          tetap memakai pengaturan di Metadata SEO.
        </p>
        <TextField
          label="Judul"
          value={content.seo.title}
          onChange={(title) => onChange((prev) => ({ ...prev, seo: { ...prev.seo, title } }))}
        />
        <TextField
          label="Deskripsi"
          multiline
          rows={2}
          value={content.seo.description}
          onChange={(description) =>
            onChange((prev) => ({ ...prev, seo: { ...prev.seo, description } }))
          }
        />
      </SectionCard>
    </>
  );
}

function CtaFields({
  label,
  value,
  onChange,
}: {
  label: string;
  value: SiteCta;
  onChange: (next: SiteCta) => void;
}) {
  return (
    <div className="space-y-4 rounded-xl border border-gray-200 p-4 dark:border-gray-700">
      <p className="text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400">
        {label}
      </p>
      <LocalizedField
        label="Label"
        value={value.label}
        onChange={(next) => onChange({ ...value, label: next })}
      />
      <TextField
        label="Link"
        hint="Anchor (#portfolio), path (/login), https://, atau mailto:"
        value={value.href}
        onChange={(href) => onChange({ ...value, href })}
      />
    </div>
  );
}

/**
 * Daftar bisnis + tombol impor dari bisnis yang sudah tampil publik
 * (`/api/public-businesses` — bisnis dengan `is_public`). Impor hanya
 * MENGISI AWAL kartu baru; setelahnya isinya milik CMS dan tidak ikut berubah
 * kalau data bisnisnya diubah. Itu disengaja: deskripsi portofolio ditulis
 * untuk calon partner, bukan disalin dari profil operasional.
 */
function VenturesField({
  items,
  onChange,
}: {
  items: PortfolioVenture[];
  onChange: (items: PortfolioVenture[]) => void;
}) {
  const [businesses, setBusinesses] = useState<PublicBusinessLite[] | null>(null);
  const [loading, setLoading] = useState(false);
  const [selected, setSelected] = useState('');

  const existingNames = new Set(items.map((item) => item.name.trim().toLowerCase()));
  const candidates = (businesses ?? []).filter(
    (business) => !existingNames.has(business.business_name.trim().toLowerCase())
  );

  const loadBusinesses = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/public-businesses');
      const body = await res.json();
      setBusinesses(Array.isArray(body.businesses) ? body.businesses : []);
    } catch {
      toast.error('Gagal memuat daftar bisnis.');
    } finally {
      setLoading(false);
    }
  };

  const importSelected = () => {
    const business = candidates.find((item) => item.id === selected);
    if (!business) return;
    let key = slugKey(business.slug || business.business_name);
    while (items.some((item) => item.key === key)) key = `${key}-2`;

    onChange([
      ...items,
      {
        key,
        name: business.business_name,
        sector: sectorLabel(business.business_sector),
        city: business.city ?? '',
        year: '',
        description: emptyLocalized(),
        highlight: emptyLocalized(),
        logo: business.logo_url ?? '',
        image: business.gallery?.[0]?.url ?? '',
        href: business.slug ? `/${business.slug}` : '',
      },
    ]);
    setSelected('');
    toast.success(`${business.business_name} ditambahkan — lengkapi deskripsinya.`);
  };

  return (
    <div className="space-y-4">
      <div className="rounded-xl border border-dashed border-gray-300 p-4 dark:border-gray-600">
        <p className="mb-3 text-sm font-medium text-gray-700 dark:text-gray-300">
          Impor dari bisnis di AXION
        </p>
        {businesses === null ? (
          <button
            type="button"
            onClick={loadBusinesses}
            disabled={loading}
            className="btn-secondary inline-flex items-center gap-2 text-sm"
          >
            {loading ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Download className="h-4 w-4" />
            )}
            Muat daftar bisnis
          </button>
        ) : candidates.length === 0 ? (
          <p className="text-xs text-gray-500 dark:text-gray-400">
            Semua bisnis publik sudah ada di daftar. Bisnis tampil di sini kalau opsi
            &ldquo;tampilkan di logo slide&rdquo; di halaman bisnisnya aktif.
          </p>
        ) : (
          <div className="flex flex-col gap-2 sm:flex-row">
            <select
              value={selected}
              onChange={(event) => setSelected(event.target.value)}
              className="input flex-1"
              aria-label="Pilih bisnis untuk diimpor"
            >
              <option value="">Pilih bisnis…</option>
              {candidates.map((business) => (
                <option key={business.id} value={business.id}>
                  {business.business_name}
                  {business.city ? ` — ${business.city}` : ''}
                </option>
              ))}
            </select>
            <button
              type="button"
              onClick={importSelected}
              disabled={!selected}
              className="btn-primary text-sm"
            >
              Tambahkan
            </button>
          </div>
        )}
        <p className="mt-2 text-xs text-gray-500 dark:text-gray-400">
          Mengisi nama, sektor, kota, logo, foto pertama galeri, dan link halaman bio. Deskripsi
          tetap ditulis sendiri.
        </p>
      </div>

      <ArrayEditor
        label="Bisnis"
        items={items}
        max={24}
        addLabel="Tambah bisnis manual"
        itemLabel={(item) => item.name || 'Tanpa nama'}
        makeEmpty={() => ({
          key: `bisnis-${Date.now()}`,
          name: '',
          sector: emptyLocalized(),
          city: '',
          year: '',
          description: emptyLocalized(),
          highlight: emptyLocalized(),
          logo: '',
          image: '',
          href: '',
        })}
        onChange={onChange}
        renderItem={(item, _i, onItemChange) => (
          <>
            <div className="grid gap-4 sm:grid-cols-3">
              <TextField
                label="Nama"
                value={item.name}
                onChange={(name) => onItemChange({ ...item, name })}
              />
              <TextField
                label="Kota"
                value={item.city}
                onChange={(city) => onItemChange({ ...item, city })}
              />
              <TextField
                label="Tahun mulai"
                hint="Kosongkan bila tidak ingin ditampilkan"
                value={item.year}
                onChange={(year) => onItemChange({ ...item, year })}
              />
            </div>
            <LocalizedField
              label="Sektor"
              value={item.sector}
              onChange={(sector) => onItemChange({ ...item, sector })}
            />
            <LocalizedField
              label="Deskripsi"
              multiline
              rows={2}
              value={item.description}
              onChange={(description) => onItemChange({ ...item, description })}
            />
            <LocalizedField
              label="Kutipan / tagline"
              hint="Opsional — tampil miring serif di kartu"
              value={item.highlight}
              onChange={(highlight) => onItemChange({ ...item, highlight })}
            />
            <div className="grid gap-4 sm:grid-cols-2">
              <TextField
                label="Logo"
                hint="URL https atau path /images/…; kosong = inisial nama"
                value={item.logo}
                onChange={(logo) => onItemChange({ ...item, logo })}
              />
              <TextField
                label="Foto sampul"
                hint="Kosong = panel logo"
                value={item.image}
                onChange={(image) => onItemChange({ ...item, image })}
              />
            </div>
            <TextField
              label="Link tombol Kunjungi"
              hint="Biasanya halaman bio, contoh /telyufolk. Kosong = tanpa tombol"
              value={item.href}
              onChange={(href) => onItemChange({ ...item, href })}
            />
          </>
        )}
      />
    </div>
  );
}
