'use client';

import { useCallback, useEffect, useState } from 'react';
import type { Locale } from '@/lib/site/types';

const STORAGE_KEY = 'axion_lang';

/**
 * Bahasa aktif halaman depan, diingat di localStorage.
 *
 * Dipakai kedua template (SaaS & portofolio) supaya pilihan bahasa pengunjung
 * tetap sama saat admin mengganti template. Render pertama selalu `id` — sama
 * dengan HTML dari server — lalu disesuaikan setelah mount, jadi tidak ada
 * hydration mismatch.
 */
export function useLandingLang() {
  const [lang, setLang] = useState<Locale>('id');

  useEffect(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved === 'id' || saved === 'en') setLang(saved);
  }, []);

  const switchLang = useCallback((next: Locale) => {
    setLang(next);
    localStorage.setItem(STORAGE_KEY, next);
  }, []);

  return { lang, switchLang };
}
