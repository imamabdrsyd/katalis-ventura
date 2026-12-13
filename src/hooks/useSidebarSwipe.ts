'use client';

import { useEffect, useRef } from 'react';

/**
 * Geser buka/tutup sidebar di HP (≤767px). Dipakai sekali oleh layout dashboard;
 * dipisah supaya layout hanya berisi susunan halaman.
 */
export function useSidebarSwipe(sidebarOpen: boolean, setSidebarOpen: (open: boolean) => void) {
  const touchStartX = useRef<number | null>(null);
  const touchStartY = useRef<number | null>(null);

  // Swipe to open/close sidebar on mobile.
  //
  // Geser-buka BUKAN cuma dari tepi kiri: jempol harus pindah ke ujung layar
  // dulu, padahal sidebar biasanya dibutuhkan saat jempol ada di tengah. Jadi
  // gesture diterima dari mana saja, dengan dua rem supaya tidak salah picu:
  //   1. Gesture yang lahir di dalam elemen yang memang bisa digeser mendatar
  //      (strip tab, tabel, carousel) dibiarkan milik elemen itu.
  //   2. Gesture di dalam modal/dialog diabaikan — sidebar ada di belakangnya.
  // Plus syarat arah yang lebih ketat daripada sekadar "lebih lebar dari tinggi".
  useEffect(() => {
    const SWIPE_THRESHOLD = 60;
    const HORIZONTAL_DOMINANCE = 1.5; // |deltaX| harus sekian kali |deltaY|

    // Naik dari target sentuhan: apakah gesture ini milik scroller mendatar
    // atau lahir di dalam dialog?
    const isClaimedByDescendant = (target: EventTarget | null) => {
      const origin = target instanceof Element ? target : null;
      if (!origin) return false;
      if (origin.closest('[role="dialog"]')) return true;
      // Berhenti di #main-content: <main> sendiri overflow-auto, dan kalau ada
      // satu halaman yang isinya meluber mendatar, gesture tidak boleh ikut mati
      // di seluruh halaman itu.
      let el: Element | null = origin;
      while (el && el !== document.body && el.id !== 'main-content') {
        if (el.scrollWidth > el.clientWidth + 1) {
          const overflowX = window.getComputedStyle(el).overflowX;
          if (overflowX === 'auto' || overflowX === 'scroll') return true;
        }
        el = el.parentElement;
      }
      return false;
    };

    const handleTouchStart = (e: TouchEvent) => {
      if (isClaimedByDescendant(e.target)) {
        touchStartX.current = null;
        touchStartY.current = null;
        return;
      }
      touchStartX.current = e.touches[0].clientX;
      touchStartY.current = e.touches[0].clientY;
    };

    const handleTouchEnd = (e: TouchEvent) => {
      if (touchStartX.current === null || touchStartY.current === null) return;
      const deltaX = e.changedTouches[0].clientX - touchStartX.current;
      const deltaY = e.changedTouches[0].clientY - touchStartY.current;

      if (Math.abs(deltaX) > SWIPE_THRESHOLD && Math.abs(deltaX) > Math.abs(deltaY) * HORIZONTAL_DOMINANCE) {
        if (deltaX > 0 && !sidebarOpen) {
          // Geser ke kanan dari mana saja → buka
          setSidebarOpen(true);
        } else if (deltaX < 0 && sidebarOpen) {
          // Geser ke kiri saat terbuka → tutup
          setSidebarOpen(false);
        }
      }

      touchStartX.current = null;
      touchStartY.current = null;
    };

    // Only add on mobile
    const mql = window.matchMedia('(max-width: 767px)');
    if (mql.matches) {
      document.addEventListener('touchstart', handleTouchStart, { passive: true });
      document.addEventListener('touchend', handleTouchEnd, { passive: true });
    }

    const handleChange = (e: MediaQueryListEvent) => {
      if (e.matches) {
        document.addEventListener('touchstart', handleTouchStart, { passive: true });
        document.addEventListener('touchend', handleTouchEnd, { passive: true });
      } else {
        document.removeEventListener('touchstart', handleTouchStart);
        document.removeEventListener('touchend', handleTouchEnd);
      }
    };

    mql.addEventListener('change', handleChange);
    return () => {
      document.removeEventListener('touchstart', handleTouchStart);
      document.removeEventListener('touchend', handleTouchEnd);
      mql.removeEventListener('change', handleChange);
    };
  }, [sidebarOpen, setSidebarOpen]);
}
