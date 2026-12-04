'use client';

import { useRef, useState } from 'react';
import { Loader2, ScanText } from 'lucide-react';
import { validateFile } from '@/lib/storage/attachments';
import { useLanguage } from '@/context/LanguageContext';
import type { OcrResult } from '@/lib/ocr/types';

type Props = {
  businessId: string;
  /**
   * Dipanggil saat OCR sukses. `file` adalah file struk mentah — caller bisa
   * menjadikannya lampiran (source 'ocr') tanpa upload terpisah ke Cloudinary.
   */
  onParsed: (result: OcrResult, file: File) => void;
  variant?: 'primary' | 'secondary' | 'compact';
  disabled?: boolean;
  label?: string;
};

/**
 * Tombol "Scan Struk" reusable.
 * Flow: file picker → POST file langsung (multipart) ke /api/ocr/scan → emit
 * onParsed(result, file). Gambar TIDAK diupload ke Cloudinary di sini; baru naik
 * kalau transaksi disimpan (file diteruskan ke form sebagai lampiran pending).
 *
 * Variant:
 * - 'primary': tombol utama (`.btn-primary`)
 * - 'secondary': tombol sekunder (`.btn-secondary`)
 * - 'compact': icon-only tombol kecil (untuk QuickForm)
 *
 * Status memuat sengaja SATU kalimat jujur + spinner. Pemindaian adalah satu
 * panggilan API tanpa progres yang bisa diamati. Dulu ada deretan frasa
 * bertahap ("Menganalisis layout…", "Mencocokkan akun…", "Hampir selesai…")
 * yang digilir pakai timer dan berputar ulang, sehingga "Hampir selesai" bisa
 * muncul lalu kembali ke "Mengekstrak nominal". Jangan dihidupkan lagi kecuali
 * server benar-benar mengirim progres bertahap.
 */
export default function OCRScanButton({
  businessId,
  onParsed,
  variant = 'primary',
  disabled = false,
  label,
}: Props) {
  const { t } = useLanguage();
  const tf = t.transactionForm;
  const inputRef = useRef<HTMLInputElement>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const buttonLabel = label ?? tf.ocrScanLabel;

  const handleClick = () => {
    if (loading || disabled) return;
    inputRef.current?.click();
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = ''; // reset agar bisa upload file yang sama lagi
    if (!file) return;

    const validationErr = validateFile(file);
    if (validationErr) {
      setError(validationErr);
      return;
    }

    setError(null);
    setLoading(true);

    try {
      // Kirim byte file langsung ke server (multipart) — tanpa numpang Cloudinary.
      const form = new FormData();
      form.append('business_id', businessId);
      form.append('file', file);
      const res = await fetch('/api/ocr/scan', {
        method: 'POST',
        body: form,
      });

      const json = await res.json();
      if (!res.ok) {
        throw new Error(json.error ?? tf.ocrFailed);
      }

      onParsed(json.data as OcrResult, file);
    } catch (err) {
      setError(err instanceof Error ? err.message : tf.ocrFailed);
    } finally {
      setLoading(false);
    }
  };

  const isCompact = variant === 'compact';
  const buttonClass = isCompact
    ? 'inline-flex items-center justify-center w-9 h-9 rounded-lg border border-gray-300 dark:border-gray-600 text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800 transition disabled:cursor-not-allowed'
    : `${variant === 'secondary' ? 'btn-secondary' : 'btn-primary'} inline-flex items-center gap-2`;
  const Icon = loading ? Loader2 : ScanText;

  return (
    <div className="inline-flex flex-col gap-1 relative">
      <input
        ref={inputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        capture="environment"
        className="hidden"
        onChange={handleFileChange}
        disabled={disabled || loading}
      />
      <button
        type="button"
        onClick={handleClick}
        disabled={disabled || loading}
        aria-busy={loading}
        aria-label={isCompact ? buttonLabel : undefined}
        title={isCompact ? buttonLabel : undefined}
        className={buttonClass}
      >
        <Icon className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} aria-hidden />
        {!isCompact && <span>{loading ? tf.ocrReading : buttonLabel}</span>}
      </button>
      {/* Varian compact tak punya ruang teks di tombolnya — status ditaruh di
          label netral di bawahnya (pola pill penanda bulan, DESIGN_SYSTEM §3.9). */}
      {loading && isCompact && (
        <span
          className="absolute top-full right-0 mt-2 z-20 pointer-events-none whitespace-nowrap rounded-full bg-gray-900/85 text-white dark:bg-gray-100/90 dark:text-gray-900 px-3 py-1 text-[11px] font-medium shadow-card"
          aria-hidden
        >
          {tf.ocrReading}
        </span>
      )}
      <span className="sr-only" role="status" aria-live="polite">
        {loading ? tf.ocrReading : ''}
      </span>
      {error && (
        <p role="alert" className="text-xs text-red-600 dark:text-red-400">{error}</p>
      )}
    </div>
  );
}
