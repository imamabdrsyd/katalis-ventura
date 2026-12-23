'use client';

import { useEffect, useRef, useState, type PointerEvent, type ReactNode } from 'react';
import { createPortal } from 'react-dom';

/**
 * Teks sel tabel yang dipangkas: satu baris di xl+, paling banyak dua baris di
 * layar yang lebih sempit. Kalau memang terpangkas, teks penuhnya muncul saat
 * kursor berhenti di atasnya.
 */
export function ClampedText({
  text,
  children = text,
  className = '',
}: {
  /** Teks penuh untuk bubble. */
  text: string;
  /** Isi sel bila bukan teks polos, mis. chip di depan teks. */
  children?: ReactNode;
  className?: string;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const [bubble, setBubble] = useState<{ left: number; bottom: number } | null>(null);

  // Diukur saat kursor masuk, bukan saat render: lebar kolom bisa digeser.
  const show = (e: PointerEvent) => {
    const el = ref.current;
    if (e.pointerType !== 'mouse' || !el || el.scrollHeight <= el.clientHeight + 1) return;
    const { left, top } = el.getBoundingClientRect();
    setBubble({ left: Math.min(left, window.innerWidth - 336), bottom: window.innerHeight - top + 8 });
  };

  useEffect(() => {
    if (!bubble) return;
    const hide = () => setBubble(null);
    window.addEventListener('scroll', hide, true);
    return () => window.removeEventListener('scroll', hide, true);
  }, [bubble]);

  return (
    <div
      className={className}
      onPointerEnter={show}
      onPointerLeave={() => setBubble(null)}
      onPointerDown={() => setBubble(null)}
    >
      {/* break-all di mode satu baris: tanpa itu potongannya per kata, dan nama
          "Nadia Kusumawardhani" tinggal "Nadia…". */}
      <span ref={ref} className="line-clamp-2 cursor-default break-words xl:line-clamp-1 xl:break-all">
        {children}
      </span>
      {/* Lewat portal: wadah tabel yang bisa di-scroll memotong bubble di baris atas.
          Jedanya supaya tidak berkedip saat kursor sekadar melintas. */}
      {bubble && createPortal(
        <div
          aria-hidden="true"
          style={{ ...bubble, animationDelay: '300ms', animationDuration: '150ms' }}
          className="animate-rise-in pointer-events-none fixed z-50 w-max max-w-xs break-words rounded-lg bg-gray-900 px-3 py-2 text-xs text-white shadow-xl dark:bg-gray-700"
        >
          {text}
        </div>,
        document.body
      )}
    </div>
  );
}
