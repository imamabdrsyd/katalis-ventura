'use client';

/**
 * Primitif form untuk editor Site CMS.
 *
 * Satu pola yang konsisten di seluruh editor: teks yang tampil ke publik selalu
 * disunting BERDAMPINGAN dalam dua bahasa. Alternatifnya — tab ID/EN terpisah —
 * membuat terjemahan gampang tertinggal karena admin tidak melihat pasangannya
 * saat mengetik.
 */

import { useId, useRef, useState } from 'react';
import Image from 'next/image';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import {
  ChevronDown,
  Eye,
  EyeOff,
  GripVertical,
  ImageIcon,
  Loader2,
  Plus,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { toast } from 'sonner';
import {
  uploadSiteImage,
  validateSiteImageFile,
  type SiteImageKind,
} from '@/lib/site/imageUpload';
import type { LocalizedText } from '@/lib/site/types';

/** Kurva lipat kartu — cepat di awal, mendarat pelan (ease-out-expo ringan). */
const COLLAPSE_EASE = [0.22, 1, 0.36, 1] as const;

// ─────────────────────────────────────────────────────────────────────────────
// Teks dua bahasa
// ─────────────────────────────────────────────────────────────────────────────

interface LocalizedFieldProps {
  label: string;
  value: LocalizedText;
  onChange: (next: LocalizedText) => void;
  hint?: string;
  multiline?: boolean;
  rows?: number;
}

export function LocalizedField({
  label,
  value,
  onChange,
  hint,
  multiline = false,
  rows = 3,
}: LocalizedFieldProps) {
  const id = useId();
  const Control = multiline ? 'textarea' : 'input';

  return (
    <div>
      <label className="label" htmlFor={`${id}-id`}>
        {label}
      </label>
      {hint && <p className="-mt-1 mb-2 text-xs text-gray-500 dark:text-gray-400">{hint}</p>}
      <div className="grid gap-3 sm:grid-cols-2">
        {(['id', 'en'] as const).map((locale) => (
          <div key={locale}>
            <span className="mb-1 block text-[11px] font-semibold uppercase tracking-wider text-gray-400 dark:text-gray-500">
              {locale === 'id' ? 'Indonesia' : 'English'}
            </span>
            <Control
              id={`${id}-${locale}`}
              className="input"
              {...(multiline ? { rows } : { type: 'text' })}
              value={value[locale]}
              onChange={(event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
                onChange({ ...value, [locale]: event.target.value })
              }
            />
          </div>
        ))}
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Teks satu bahasa (link, nama berkas, metadata SEO)
// ─────────────────────────────────────────────────────────────────────────────

interface TextFieldProps {
  label: string;
  value: string;
  onChange: (next: string) => void;
  hint?: string;
  placeholder?: string;
  multiline?: boolean;
  rows?: number;
  type?: 'text' | 'number';
}

export function TextField({
  label,
  value,
  onChange,
  hint,
  placeholder,
  multiline = false,
  rows = 3,
  type = 'text',
}: TextFieldProps) {
  const id = useId();
  const Control = multiline ? 'textarea' : 'input';

  return (
    <div>
      <label className="label" htmlFor={id}>
        {label}
      </label>
      {hint && <p className="-mt-1 mb-2 text-xs text-gray-500 dark:text-gray-400">{hint}</p>}
      <Control
        id={id}
        className="input"
        placeholder={placeholder}
        {...(multiline ? { rows } : { type })}
        value={value}
        onChange={(event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
          onChange(event.target.value)
        }
      />
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Gambar: unggah langsung, atau tempel URL
// ─────────────────────────────────────────────────────────────────────────────

interface ImageFieldProps {
  label: string;
  value: string;
  onChange: (next: string) => void;
  hint?: string;
  /**
   * `logo` = pratinjau di pelat putih & `object-contain`, HEIC dikonversi ke PNG
   * (transparansi aman). `photo` = potret 3:4 seperti tile hero, ke JPG.
   */
  kind?: SiteImageKind;
}

/**
 * Field gambar konten situs. Unggahan menjadi jalur utama (klik pratinjau,
 * tombol, atau seret file ke baris ini); input URL tetap ada untuk path
 * `/images/…` dan URL yang sudah ada di Cloudinary/Supabase.
 *
 * Hasil unggahan hanya mengisi draft — sama seperti mengetik URL — jadi tetap
 * perlu Simpan & Publikasikan. Gambar lama di Cloudinary tidak dihapus:
 * versi terbit sebelumnya & riwayat versi bisa masih memakainya.
 */
export function ImageField({ label, value, onChange, hint, kind = 'photo' }: ImageFieldProps) {
  const id = useId();
  const fileRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [dragOver, setDragOver] = useState(false);
  // URL yang gagal dimuat — dibandingkan dengan value, jadi otomatis "reset"
  // begitu admin mengganti URL-nya.
  const [brokenSrc, setBrokenSrc] = useState<string | null>(null);

  const isLogo = kind === 'logo';
  const showPreview = Boolean(value) && brokenSrc !== value;

  const openPicker = () => {
    if (!uploading) fileRef.current?.click();
  };

  const handleFile = async (file: File | undefined) => {
    if (!file || uploading) return;
    const problem = validateSiteImageFile(file);
    if (problem) {
      toast.error(problem);
      return;
    }
    setUploading(true);
    try {
      onChange(await uploadSiteImage(file, kind));
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Gagal mengunggah gambar.');
    } finally {
      setUploading(false);
    }
  };

  return (
    <div>
      <label className="label" htmlFor={`${id}-url`}>
        {label}
      </label>
      {hint && <p className="-mt-1 mb-2 text-xs text-gray-500 dark:text-gray-400">{hint}</p>}

      <div
        onDragOver={(event) => {
          event.preventDefault();
          if (!uploading) setDragOver(true);
        }}
        onDragLeave={(event) => {
          if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setDragOver(false);
        }}
        onDrop={(event) => {
          event.preventDefault();
          setDragOver(false);
          void handleFile(event.dataTransfer.files?.[0]);
        }}
        className={`flex gap-3 rounded-2xl p-1 -m-1 transition-colors ${
          dragOver ? 'bg-primary-50 ring-2 ring-primary-500 dark:bg-primary-900/20' : ''
        }`}
      >
        <button
          type="button"
          onClick={openPicker}
          disabled={uploading}
          aria-label={value ? `Ganti ${label}` : `Unggah ${label}`}
          className={`group relative shrink-0 overflow-hidden rounded-xl border transition-colors cursor-pointer disabled:cursor-wait focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500 ${
            isLogo ? 'h-24 w-24' : 'h-24 w-[4.5rem]'
          } ${
            showPreview
              ? `border-gray-200 dark:border-gray-700 ${isLogo ? 'bg-white dark:bg-white' : 'bg-gray-100 dark:bg-gray-900'}`
              : 'border-dashed border-gray-300 bg-gray-50 hover:border-primary-400 hover:bg-primary-50/50 dark:border-gray-600 dark:bg-gray-900 dark:hover:border-primary-500 dark:hover:bg-primary-900/20'
          }`}
        >
          {showPreview ? (
            <Image
              src={value}
              alt=""
              fill
              unoptimized
              sizes="96px"
              onError={() => setBrokenSrc(value)}
              className={isLogo ? 'object-contain p-2' : 'object-cover'}
            />
          ) : (
            <span className="absolute inset-0 flex flex-col items-center justify-center gap-1 text-gray-400 group-hover:text-primary-500 dark:text-gray-500 dark:group-hover:text-primary-400">
              <ImageIcon className="h-5 w-5" />
              {value && <span className="px-1 text-center text-[10px] leading-tight">Gagal dimuat</span>}
            </span>
          )}
          {uploading && (
            <span className="absolute inset-0 flex items-center justify-center bg-white/75 dark:bg-gray-900/75">
              <Loader2 className="h-5 w-5 animate-spin text-primary-500" />
            </span>
          )}
        </button>

        <div className="min-w-0 flex-1 space-y-2">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={openPicker}
              disabled={uploading}
              className="btn-secondary inline-flex items-center gap-2"
            >
              {uploading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Upload className="h-4 w-4" />}
              {uploading ? 'Mengunggah…' : value ? 'Ganti' : 'Unggah'}
            </button>
            {value && !uploading && (
              <button
                type="button"
                onClick={() => onChange('')}
                className="btn-icon"
                aria-label={`Kosongkan ${label}`}
                title="Kosongkan"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>
          <input
            id={`${id}-url`}
            type="text"
            className="input text-sm"
            placeholder="atau tempel URL https://…"
            value={value}
            onChange={(event) => onChange(event.target.value.trim())}
          />
        </div>
      </div>

      <input
        ref={fileRef}
        type="file"
        accept="image/*,.heic,.heif"
        className="sr-only"
        tabIndex={-1}
        aria-hidden
        onChange={(event) => {
          void handleFile(event.target.files?.[0]);
          event.target.value = '';
        }}
      />
    </div>
  );
}

/**
 * Daftar kata yang dipisah koma (kata kunci SEO).
 *
 * Disimpan sebagai array, disunting sebagai satu baris — untuk daftar pendek
 * yang jarang diubah, satu input jauh lebih cepat daripada satu baris per item.
 */
export function KeywordsField({
  label,
  value,
  onChange,
  hint,
}: {
  label: string;
  value: string[];
  onChange: (next: string[]) => void;
  hint?: string;
}) {
  return (
    <TextField
      label={label}
      hint={hint}
      multiline
      rows={3}
      value={value.join(', ')}
      onChange={(raw) =>
        onChange(
          raw
            .split(',')
            .map((item) => item.trim())
            .filter(Boolean)
        )
      }
    />
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Kartu section: judul + toggle tampil/sembunyi + isi yang bisa dilipat
// ─────────────────────────────────────────────────────────────────────────────

interface SectionCardProps {
  title: string;
  description?: string;
  open: boolean;
  onToggleOpen: () => void;
  /** Tidak diberikan = section ini tidak bisa disembunyikan (mis. hero). */
  visible?: boolean;
  onToggleVisible?: () => void;
  children: React.ReactNode;
}

export function SectionCard({
  title,
  description,
  open,
  onToggleOpen,
  visible,
  onToggleVisible,
  children,
}: SectionCardProps) {
  const hideable = typeof visible === 'boolean' && Boolean(onToggleVisible);
  const dimmed = hideable && !visible;
  const reduceMotion = useReducedMotion();

  return (
    <div className="card-static !p-0 overflow-hidden">
      <div className="flex items-center gap-3 px-5 py-4">
        <button
          type="button"
          onClick={onToggleOpen}
          aria-expanded={open}
          className="flex flex-1 items-center gap-3 text-left cursor-pointer"
        >
          <ChevronDown
            className={`h-4 w-4 shrink-0 text-gray-400 transition-transform duration-300 ease-out motion-reduce:transition-none dark:text-gray-500 ${
              open ? '' : '-rotate-90'
            }`}
          />
          <span className="min-w-0">
            <span
              className={`block truncate text-sm font-semibold ${
                dimmed
                  ? 'text-gray-400 dark:text-gray-500'
                  : 'text-gray-800 dark:text-gray-100'
              }`}
            >
              {title}
            </span>
            {description && (
              <span className="mt-0.5 block truncate text-xs text-gray-500 dark:text-gray-400">
                {description}
              </span>
            )}
          </span>
        </button>

        {hideable && (
          <button
            type="button"
            onClick={onToggleVisible}
            // 44px target — aksi utama per baris, sesuai ambang di DESIGN_SYSTEM §6.
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-gray-400 transition-colors hover:bg-gray-100 hover:text-gray-600 dark:text-gray-500 dark:hover:bg-gray-700 dark:hover:text-gray-300 cursor-pointer"
            aria-label={visible ? `Sembunyikan ${title}` : `Tampilkan ${title}`}
            title={visible ? 'Sedang tampil — klik untuk sembunyikan' : 'Tersembunyi — klik untuk tampilkan'}
          >
            {visible ? <Eye className="h-4 w-4" /> : <EyeOff className="h-4 w-4" />}
          </button>
        )}
      </div>

      {/* Tinggi 0 ↔ auto supaya kartu di bawahnya ikut bergeser halus, bukan
          melompat. Opasitas menyusul sedikit di belakang tinggi saat membuka
          (isi tidak "muncul" sebelum ada ruang) dan lebih dulu hilang saat
          menutup. */}
      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            key="body"
            initial={{ height: 0, opacity: 0 }}
            animate={{
              height: 'auto',
              opacity: 1,
              transition: reduceMotion
                ? { duration: 0 }
                : {
                    height: { duration: 0.32, ease: COLLAPSE_EASE },
                    opacity: { duration: 0.22, delay: 0.06 },
                  },
            }}
            exit={{
              height: 0,
              opacity: 0,
              transition: reduceMotion
                ? { duration: 0 }
                : {
                    height: { duration: 0.26, ease: COLLAPSE_EASE },
                    opacity: { duration: 0.12 },
                  },
            }}
            className="overflow-hidden"
          >
            <div className="space-y-5 border-t border-gray-100 px-5 py-5 dark:border-gray-700">
              {children}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Editor daftar: tambah, hapus, geser
// ─────────────────────────────────────────────────────────────────────────────

interface ArrayEditorProps<T> {
  label: string;
  items: T[];
  onChange: (next: T[]) => void;
  /** Dipakai tombol "Tambah" untuk membuat item kosong. */
  makeEmpty: () => T;
  renderItem: (item: T, index: number, onItemChange: (next: T) => void) => React.ReactNode;
  itemLabel?: (item: T, index: number) => string;
  addLabel?: string;
  max?: number;
}

export function ArrayEditor<T>({
  label,
  items,
  onChange,
  makeEmpty,
  renderItem,
  itemLabel,
  addLabel = 'Tambah item',
  max,
}: ArrayEditorProps<T>) {
  const move = (from: number, to: number) => {
    if (to < 0 || to >= items.length) return;
    const next = [...items];
    const [moved] = next.splice(from, 1);
    next.splice(to, 0, moved);
    onChange(next);
  };

  const atMax = typeof max === 'number' && items.length >= max;

  return (
    <div>
      <span className="label">{label}</span>

      <div className="space-y-3">
        {items.map((item, index) => (
          <div
            key={index}
            className="rounded-xl border border-gray-200 bg-gray-50 p-4 dark:border-gray-700 dark:bg-gray-900/40"
          >
            <div className="mb-3 flex items-center gap-2">
              <GripVertical className="h-4 w-4 shrink-0 text-gray-300 dark:text-gray-600" />
              <span className="flex-1 truncate text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400">
                {itemLabel ? itemLabel(item, index) : `Item ${index + 1}`}
              </span>
              {/* 24px — baris padat, sesuai ambang di DESIGN_SYSTEM §6. */}
              <button
                type="button"
                onClick={() => move(index, index - 1)}
                disabled={index === 0}
                className="flex h-8 w-8 items-center justify-center rounded-lg text-gray-400 transition-colors hover:bg-gray-200 hover:text-gray-700 disabled:opacity-30 dark:hover:bg-gray-700 dark:hover:text-gray-200 cursor-pointer disabled:cursor-not-allowed"
                aria-label="Naikkan"
              >
                ↑
              </button>
              <button
                type="button"
                onClick={() => move(index, index + 1)}
                disabled={index === items.length - 1}
                className="flex h-8 w-8 items-center justify-center rounded-lg text-gray-400 transition-colors hover:bg-gray-200 hover:text-gray-700 disabled:opacity-30 dark:hover:bg-gray-700 dark:hover:text-gray-200 cursor-pointer disabled:cursor-not-allowed"
                aria-label="Turunkan"
              >
                ↓
              </button>
              <button
                type="button"
                onClick={() => onChange(items.filter((_, i) => i !== index))}
                className="flex h-8 w-8 items-center justify-center rounded-lg text-gray-400 transition-colors hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-900/30 dark:hover:text-red-400 cursor-pointer"
                aria-label="Hapus"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>

            <div className="space-y-4">
              {renderItem(item, index, (next) =>
                onChange(items.map((existing, i) => (i === index ? next : existing)))
              )}
            </div>
          </div>
        ))}
      </div>

      <button
        type="button"
        onClick={() => onChange([...items, makeEmpty()])}
        disabled={atMax}
        className="btn-ghost mt-3 inline-flex items-center gap-2"
      >
        <Plus className="h-4 w-4" />
        {atMax ? `Maksimal ${max} item` : addLabel}
      </button>
    </div>
  );
}

/** Nilai kosong untuk field dua bahasa yang baru ditambahkan. */
export const emptyLocalized = (): LocalizedText => ({ id: '', en: '' });
