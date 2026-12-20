'use client';

import {
  useCallback,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type KeyboardEvent,
  type MouseEvent,
  type ReactNode,
  type RefObject,
} from 'react';
import { createPortal } from 'react-dom';
import { animate, useReducedMotion } from 'framer-motion';
import { useDialogA11y } from '@/hooks/useDialogA11y';

const OPEN = { type: 'spring', visualDuration: 0.5, bounce: 0.14, restDelta: 0.0005 } as const;
const CLOSE = { duration: 0.42, ease: [0.4, 0, 0.2, 1] } as const;
const FADE = { duration: 0.15 } as const;

/** Jarak "kamera" relatif terhadap lebar kotak. Makin kecil, makin dramatis putarannya. */
const CAMERA_DISTANCE = 2.6;

interface FlipCardProps {
  /** Sisi depan: isi kartu di halaman. */
  children: ReactNode;
  /**
   * Sisi belakang: isi popup. Hanya dirender selama popup tampil. `titleId` wajib
   * dipasang di heading-nya, itu nama dialog untuk screen reader.
   */
  back: (popup: { titleId: string; close: () => void }) => ReactNode;
  /** Tooltip kartu: apa yang terjadi saat diklik. */
  hint: string;
  className?: string;
  /** Lebar maksimum popup. */
  panelClassName?: string;
}

/**
 * Kartu yang berputar 3D dan membesar jadi popup di tengah layar saat diklik, lalu
 * berputar balik ke tempatnya saat ditutup (X, Escape, atau klik di luar popup).
 */
export function FlipCard({
  children,
  back,
  hint,
  className = '',
  panelClassName = 'max-w-lg',
}: FlipCardProps) {
  const titleId = useId();
  const slotRef = useRef<HTMLDivElement>(null);
  const [isOpen, setIsOpen] = useState(false);
  // Terpisah dari isOpen: popup harus tetap ada selama animasi menutupnya berjalan.
  const [isMounted, setIsMounted] = useState(false);

  const open = () => {
    setIsMounted(true);
    setIsOpen(true);
  };
  const close = useCallback(() => setIsOpen(false), []);
  const unmount = useCallback(() => setIsMounted(false), []);

  const handleKeyDown = (event: KeyboardEvent) => {
    if (event.key !== 'Enter' && event.key !== ' ') return;
    event.preventDefault();
    open();
  };

  return (
    <div ref={slotRef} className="h-full">
      <div
        role="button"
        tabIndex={0}
        aria-haspopup="dialog"
        aria-expanded={isOpen}
        title={hint}
        onClick={open}
        onKeyDown={handleKeyDown}
        className={`card group h-full cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500 focus-visible:ring-offset-2 dark:focus-visible:ring-offset-gray-900 ${className}`}
      >
        {children}
      </div>
      {isMounted && (
        <FlipStage
          slotRef={slotRef}
          isOpen={isOpen}
          onClose={close}
          onClosed={unmount}
          titleId={titleId}
          panelClassName={panelClassName}
        >
          {back({ titleId, close })}
        </FlipStage>
      )}
    </div>
  );
}

interface FlipStageProps {
  slotRef: RefObject<HTMLDivElement>;
  isOpen: boolean;
  onClose: () => void;
  onClosed: () => void;
  titleId: string;
  panelClassName: string;
  children: ReactNode;
}

/** Panggung animasi di atas halaman: latar gelap, sisi depan kartu, dan popup-nya. */
function FlipStage({
  slotRef,
  isOpen,
  onClose,
  onClosed,
  titleId,
  panelClassName,
  children,
}: FlipStageProps) {
  const reduceMotion = useReducedMotion();
  const backdropRef = useRef<HTMLDivElement>(null);
  const frontRef = useRef<HTMLDivElement>(null);
  const panelRef = useDialogA11y(isOpen, { onEscape: onClose });
  // 0 = kartu di tempatnya, 1 = popup di tengah layar. Disimpan di ref supaya popup
  // yang ditutup di tengah putaran berbalik dari posisi terakhirnya.
  const progressRef = useRef(0);

  useLayoutEffect(() => {
    const slot = slotRef.current;
    const card = slot?.firstElementChild;
    const backdrop = backdropRef.current;
    const front = frontRef.current;
    const panel = panelRef.current;
    if (!slot || !card || !backdrop || !front || !panel) return;

    const { left, width } = slot.getBoundingClientRect();
    // Sisi yang mendekat ke mata bergerak searah perjalanan kartu ke tengah layar.
    const direction = left + width / 2 <= window.innerWidth / 2 ? 1 : -1;

    const draw = (progress: number) => {
      progressRef.current = progress;
      backdrop.style.opacity = String(Math.min(1, Math.max(0, progress)));
      if (reduceMotion) panel.style.opacity = backdrop.style.opacity;
      else drawFlip(progress, direction, slot, front, panel);
    };

    if (!reduceMotion) {
      front.replaceChildren(snapshot(card));
      slot.style.opacity = '0';
      panel.style.willChange = 'transform';
    }
    draw(progressRef.current);

    const target = isOpen ? 1 : 0;
    const animation = animate(progressRef.current, target, {
      ...(reduceMotion ? FADE : isOpen ? OPEN : CLOSE),
      onUpdate: draw,
      onComplete: () => {
        draw(target);
        panel.style.willChange = '';
        if (isOpen) {
          front.replaceChildren();
        } else {
          slot.style.opacity = '';
          onClosed();
        }
      },
    });

    return () => {
      animation.stop();
      slot.style.opacity = '';
    };
  }, [isOpen, reduceMotion, slotRef, panelRef, onClosed]);

  // Klik kedua dari klik ganda di kartu jatuh ke latar ini, dan tidak boleh
  // langsung menutup popup yang baru saja dibuka.
  const handleBackdropClick = (event: MouseEvent) => {
    if (event.detail > 1 || progressRef.current < 0.9) return;
    onClose();
  };

  return createPortal(
    <div
      className={`fixed inset-0 z-50 flex items-center justify-center p-4 ${isOpen ? '' : 'pointer-events-none'}`}
      onClick={handleBackdropClick}
    >
      <div ref={backdropRef} className="absolute inset-0 bg-black/50" />
      <div
        ref={frontRef}
        aria-hidden="true"
        className="pointer-events-none absolute left-0 top-0 will-change-transform"
      />
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        tabIndex={-1}
        onClick={(event) => event.stopPropagation()}
        className={`relative max-h-modal w-full overflow-y-auto rounded-2xl bg-white shadow-2xl focus:outline-none dark:bg-gray-800 ${panelClassName}`}
      >
        {children}
      </div>
    </div>,
    document.body
  );
}

/**
 * Salinan diam kartu untuk sisi depan. Disalin dari DOM, bukan dirender ulang,
 * supaya persis sama dengan yang barusan diklik: render ulang akan memutar lagi
 * animasi masuknya (mis. AnimatedNumber menghitung dari nol).
 */
function snapshot(card: Element): HTMLElement {
  const copy = card.cloneNode(true) as HTMLElement;
  copy.setAttribute('inert', '');
  copy.style.transition = 'none';
  return copy;
}

const mix = (from: number, to: number, progress: number) => from + (to - from) * progress;

/**
 * Gambar satu frame. Kedua sisi menempati kotak yang sama; yang terlihat berganti
 * tepat saat kotaknya tegak lurus layar (90°), jadi pergantiannya tidak tampak.
 */
function drawFlip(
  progress: number,
  direction: 1 | -1,
  slot: HTMLElement,
  front: HTMLElement,
  panel: HTMLElement
) {
  // Dibaca ulang tiap frame karena halaman sudah bisa di-scroll selagi popup menutup.
  const from = slot.getBoundingClientRect();
  const to = { left: panel.offsetLeft, top: panel.offsetTop, width: panel.offsetWidth, height: panel.offsetHeight };
  const left = mix(from.left, to.left, progress);
  const top = mix(from.top, to.top, progress);
  const width = mix(from.width, to.width, progress);
  const height = mix(from.height, to.height, progress);
  const angle = direction * 180 * progress;
  const showFront = progress < 0.5;

  // Sisi depan benar-benar diubah ukurannya, bukan di-scale, supaya isinya tidak gepeng.
  front.style.opacity = showFront ? '1' : '0';
  front.style.width = `${width}px`;
  front.style.height = `${height}px`;
  front.style.transform = `translate(${left}px, ${top}px) perspective(${width * CAMERA_DISTANCE}px) rotateY(${angle}deg)`;

  panel.style.opacity = showFront ? '0' : '1';
  panel.style.transform = progress === 1
    ? ''
    : `translate(${left + width / 2 - to.left - to.width / 2}px, ${top + height / 2 - to.top - to.height / 2}px) ` +
      `scale(${width / to.width}, ${height / to.height}) ` +
      `perspective(${to.width * CAMERA_DISTANCE}px) rotateY(${angle - direction * 180}deg)`;
}
