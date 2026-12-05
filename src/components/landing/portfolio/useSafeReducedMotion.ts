'use client';

import { useEffect, useState } from 'react';
import { useReducedMotion } from 'framer-motion';

/**
 * `useReducedMotion` yang aman untuk hydration.
 *
 * Di server nilainya selalu `null`, sedangkan di browser bisa langsung `true`.
 * Komponen portofolio memakai nilai ini untuk memilih STRUKTUR DOM yang
 * berbeda (kartu bertumpuk vs daftar biasa, rel mendatar vs grid) — kalau
 * render pertama di browser sudah berbeda dari HTML server, React melapor
 * hydration mismatch dan merender ulang seluruh halaman.
 *
 * Jadi render pertama selalu `false` (sama dengan server), lalu nilai
 * sebenarnya dipakai setelah mount.
 */
export function useSafeReducedMotion(): boolean {
  const reduce = useReducedMotion();
  const [mounted, setMounted] = useState(false);

  useEffect(() => setMounted(true), []);

  return mounted ? Boolean(reduce) : false;
}
