'use client';

import { useEffect, useId, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { ArrowLeft } from 'lucide-react';
import { useLanguage } from '@/context/LanguageContext';
import { useDialogA11y } from '@/hooks/useDialogA11y';

type ModalSize = 'sm' | 'md' | 'lg' | 'xl' | '2xl' | '3xl';

interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: React.ReactNode;
  children: React.ReactNode;
  footer?: React.ReactNode;
  /** Lebar maksimum modal. Default 'md' (448px). */
  size?: ModalSize;
  /**
   * Tombol kembali di kiri judul, untuk isi modal yang bertingkat. `label`
   * menyebut tujuannya, mis. "Kembali ke TXN-2026-0238".
   */
  back?: { onClick: () => void; label: string };
  sideNavPrev?: { onClick: () => void; disabled: boolean; title?: string };
  sideNavNext?: { onClick: () => void; disabled: boolean; title?: string };
  /**
   * Elemen aksi opsional di header, dirender tepat di kiri tombol close.
   * Caller bisa atur visibilitas responsifnya sendiri (mis. `hidden sm:flex`).
   */
  headerAction?: React.ReactNode;
  /** Kelas tambahan untuk tombol close — mis. `sm:hidden` agar disembunyikan di desktop. */
  closeButtonClassName?: string;
  /**
   * Sub-panel yang nempel di kiri modal. Di-render dalam flex container yang sama
   * sehingga ikut animasi & posisi modal. Caller bebas isi konten apa saja
   * (mis. preview hasil OCR). Disembunyikan otomatis di layar <lg.
   */
  sidePanel?: React.ReactNode;
  /**
   * Kelas z-index overlay. Default `z-50` cukup untuk modal di atas halaman
   * biasa, tapi modal yang dibuka DARI overlay full-screen (mis. Mode Kasir
   * `z-[80]`) harus lebih tinggi — kalau tidak, modal ter-render di belakang
   * dan klik terlihat "tidak bereaksi".
   */
  zIndexClassName?: string;
  /**
   * Bila true, menutup modal (Escape / klik backdrop / tombol X) saat ada
   * input yang sudah disentuh akan memunculkan konfirmasi "buang perubahan?"
   * dulu — mencegah kehilangan data di form panjang. Deteksi dirty otomatis
   * dari event input/change di dalam modal, jadi caller tidak perlu melacak
   * state form-nya sendiri. Submit yang berhasil biasanya menutup modal via
   * `isOpen=false` (bukan lewat guard ini), jadi tidak terganggu.
   */
  confirmOnClose?: boolean;
  /**
   * Kelas latar overlay. Default `bg-black/50` — modal dashboard perlu meredam
   * halaman di belakangnya. Halaman publik yang latarnya sudah terang bisa
   * memakai peredam yang jauh lebih ringan (mis. `bg-black/10`) supaya
   * halamannya tidak berubah gelap saat modal muncul.
   */
  backdropClassName?: string;
  /**
   * Bila true, scrollbar di badan modal disembunyikan SECARA VISUAL — isinya
   * tetap bisa di-scroll (roda, sentuh, keyboard) dan tetap fokusable. Dipakai
   * di permukaan publik yang tampilannya harus bersih; jangan dipakai di form
   * dashboard yang panjang, di sana scrollbar itu petunjuk "masih ada isi di
   * bawah" yang berguna.
   */
  hideScrollbar?: boolean;
}

const SIZE_CLASSES: Record<ModalSize, string> = {
  sm: 'sm:max-w-sm',
  md: 'sm:max-w-md',
  lg: 'sm:max-w-lg',
  xl: 'sm:max-w-xl',
  '2xl': 'sm:max-w-2xl',
  '3xl': 'sm:max-w-3xl',
};

export function Modal({ isOpen, onClose, title, children, footer, size = 'md', back, sideNavPrev, sideNavNext, sidePanel, headerAction, closeButtonClassName = '', zIndexClassName = 'z-50', confirmOnClose = false, backdropClassName = 'bg-black/50', hideScrollbar = false }: ModalProps) {
  const { t } = useLanguage();
  const titleId = useId();
  const [mounted, setMounted] = useState(false);
  const [shouldRender, setShouldRender] = useState(false);
  const [isVisible, setIsVisible] = useState(false);
  // Dirty = user sudah menyentuh salah satu input di dalam modal. Disimpan di
  // ref (bukan state) karena tidak perlu re-render — hanya dibaca saat menutup.
  const isDirtyRef = useRef(false);
  const confirmRef = useRef<HTMLButtonElement>(null);
  const [showCloseConfirm, setShowCloseConfirm] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  // Reset dirty & konfirmasi tiap kali modal dibuka ulang.
  useEffect(() => {
    if (isOpen) {
      isDirtyRef.current = false;
      setShowCloseConfirm(false);
    }
  }, [isOpen]);

  useEffect(() => {
    if (isOpen) {
      setShouldRender(true);
      const raf = requestAnimationFrame(() => setIsVisible(true));
      return () => cancelAnimationFrame(raf);
    }
    setIsVisible(false);
    const timeout = setTimeout(() => setShouldRender(false), 200);
    return () => clearTimeout(timeout);
  }, [isOpen]);

  // Permintaan tutup terpusat — lewat guard bila confirmOnClose aktif & dirty.
  const requestClose = () => {
    if (confirmOnClose && isDirtyRef.current) {
      setShowCloseConfirm(true);
      return;
    }
    onClose();
  };

  // Fokus awal, kurungan Tab, Escape, kunci scroll body, dan pengembalian fokus
  // ke pemicu — semuanya di useDialogA11y agar tidak ditiru per-dialog.
  const panelRef = useDialogA11y(isOpen, {
    onEscape: () => {
      // Escape saat konfirmasi tampil = batalkan konfirmasi, jangan tutup modal.
      if (showCloseConfirm) {
        setShowCloseConfirm(false);
        return;
      }
      requestClose();
    },
  });

  // Konfirmasi menutupi panel, jadi fokus harus ikut pindah ke sana — kalau
  // tidak, fokus tertinggal di kontrol yang sudah tidak terlihat.
  useEffect(() => {
    if (showCloseConfirm) confirmRef.current?.focus();
  }, [showCloseConfirm]);

  if (!shouldRender || !mounted) return null;

  const modalContent = (
    <div
      className={`fixed inset-0 ${backdropClassName} ${zIndexClassName} flex items-center justify-center p-4 transition-opacity duration-200 ease-out ${isVisible ? 'opacity-100' : 'opacity-0'}`}
      onClick={requestClose}
    >
      {/* Side nav — prev */}
      {sideNavPrev && (
        <button
          onClick={(e) => { e.stopPropagation(); sideNavPrev.onClick(); }}
          disabled={sideNavPrev.disabled}
          title={sideNavPrev.title}
          aria-label={sideNavPrev.title ?? t.common.previous}
          className="absolute left-4 z-10 w-10 h-10 flex items-center justify-center rounded-full bg-white/90 dark:bg-gray-700/90 shadow-lg text-gray-600 dark:text-gray-300 hover:bg-white dark:hover:bg-gray-600 disabled:opacity-25 disabled:cursor-not-allowed transition-all"
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="15 18 9 12 15 6"/></svg>
        </button>
      )}
      {/* Side nav — next */}
      {sideNavNext && (
        <button
          onClick={(e) => { e.stopPropagation(); sideNavNext.onClick(); }}
          disabled={sideNavNext.disabled}
          title={sideNavNext.title}
          aria-label={sideNavNext.title ?? t.common.next}
          className="absolute right-4 z-10 w-10 h-10 flex items-center justify-center rounded-full bg-white/90 dark:bg-gray-700/90 shadow-lg text-gray-600 dark:text-gray-300 hover:bg-white dark:hover:bg-gray-600 disabled:opacity-25 disabled:cursor-not-allowed transition-all"
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="9 18 15 12 9 6"/></svg>
        </button>
      )}
      <div
        className={`relative flex items-stretch gap-3 max-w-[calc(100vw-2rem)] max-h-modal transition-all duration-200 ease-out ${isVisible ? 'opacity-100 scale-100 translate-y-0' : 'opacity-0 scale-95 translate-y-2'}`}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Side panel — nempel di kiri modal */}
        {sidePanel && (
          <div className="hidden lg:flex shrink-0">
            {sidePanel}
          </div>
        )}

        <div
          ref={panelRef}
          role="dialog"
          aria-modal="true"
          aria-labelledby={titleId}
          tabIndex={-1}
          className={`relative bg-white dark:bg-gray-800 rounded-2xl shadow-2xl w-[calc(100vw-2rem)] ${SIZE_CLASSES[size]} max-h-modal overflow-hidden flex flex-col focus:outline-none`}
        >
          <div className="flex items-center px-5 py-4 border-b border-gray-100 dark:border-gray-700 shrink-0">
            {back && (
              // -ml-3: area ketuknya 44px, panahnya tetap sejajar tepi isi modal
              <button
                type="button"
                onClick={back.onClick}
                title={back.label}
                aria-label={back.label}
                className="-ml-3 min-h-[44px] min-w-[44px] flex items-center justify-center rounded-lg text-gray-500 dark:text-gray-400 hover:text-gray-800 dark:hover:text-gray-100 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
              >
                <ArrowLeft className="w-5 h-5" />
              </button>
            )}
            <h2 id={titleId} className="mr-auto text-lg font-bold text-gray-800 dark:text-gray-100">
              {title}
            </h2>
            <div className="flex items-center gap-1">
              {headerAction}
              <button
                onClick={requestClose}
                aria-label={t.common.close}
                className={`p-2 min-h-[44px] min-w-[44px] flex items-center justify-center rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors ${closeButtonClassName}`}
              >
                <svg
                  width="18"
                  height="18"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="text-gray-500 dark:text-gray-400"
                >
                  <line x1="18" y1="6" x2="6" y2="18"></line>
                  <line x1="6" y1="6" x2="18" y2="18"></line>
                </svg>
              </button>
            </div>
          </div>
          {/*
            Deteksi dirty: setiap input/change dari elemen di dalam body modal
            menandai form kotor. Capture phase agar tetap tertangkap walau child
            memanggil stopPropagation di handler-nya sendiri.
          */}
          <div
            className={`px-5 py-4 overflow-y-auto flex-1 min-h-0 ${hideScrollbar ? 'scrollbar-hide' : ''}`}
            onInputCapture={confirmOnClose ? () => { isDirtyRef.current = true; } : undefined}
            onChangeCapture={confirmOnClose ? () => { isDirtyRef.current = true; } : undefined}
          >
            {children}
          </div>
          {footer && (
            <div className="px-5 py-4 border-t border-gray-100 dark:border-gray-700 shrink-0">
              {footer}
            </div>
          )}

          {/* Overlay konfirmasi buang perubahan — nempel di dalam panel modal */}
          {showCloseConfirm && (
            <div className="absolute inset-0 z-10 flex items-center justify-center bg-white/70 dark:bg-gray-900/70 backdrop-blur-[2px] p-6">
              <div className="w-full max-w-xs bg-white dark:bg-gray-800 rounded-2xl shadow-2xl border border-gray-100 dark:border-gray-700 p-5 text-center">
                <h3 className="text-base font-bold text-gray-800 dark:text-gray-100">
                  {t.common.unsavedTitle}
                </h3>
                <p className="mt-1.5 text-sm text-gray-500 dark:text-gray-400">
                  {t.common.unsavedMessage}
                </p>
                <div className="mt-4 flex gap-2">
                  <button
                    ref={confirmRef}
                    type="button"
                    onClick={() => setShowCloseConfirm(false)}
                    className="btn-ghost flex-1"
                  >
                    {t.common.keepEditing}
                  </button>
                  <button
                    type="button"
                    onClick={() => { setShowCloseConfirm(false); onClose(); }}
                    className="btn-danger flex-1"
                  >
                    {t.common.discardChanges}
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );

  return createPortal(modalContent, document.body);
}
