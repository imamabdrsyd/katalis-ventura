'use client';

import { useLayoutEffect, useRef, type CSSProperties } from 'react';
import { usePathname } from 'next/navigation';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { useBusinessContext } from '@/context/BusinessContext';
import { useLanguage } from '@/context/LanguageContext';
import { navIcon, type AxionShape, type NavIcon } from '@/lib/navIcons';
import { getPageIcon } from '@/lib/navigation';
import { startPageVisit, useSlowPage } from '@/lib/pageLoading';

/** Setengah ikon ditambah ruang lompatannya, dalam px. */
const ICON_REACH = 56;

/**
 * Teman menunggu di atas skeleton, khusus halaman yang memuatnya lama: ikon menunya, bergerak.
 * Tanpa kotak dan tanpa tulisan supaya menyatu dengan halaman. Kotak di tengah layar terbaca
 * seperti popup, dan tulisannya keburu hilang sebelum dibaca.
 *
 * Dipasang sekali di layout supaya animasinya tidak mengulang saat skeleton di bawahnya berganti.
 * Kapan ia tampil diputuskan `pageLoading.ts`; isi halaman tidak pernah menunggunya.
 */
export function SlowLoading({ sidebarCollapsed }: { sidebarCollapsed: boolean }) {
  const slowPage = useSlowPage();
  const pathname = usePathname();
  const prefersReducedMotion = useReducedMotion();
  const { activeBusiness } = useBusinessContext();
  const { t } = useLanguage();
  const areaRef = useRef<HTMLDivElement>(null);

  // Layout effect: harus lebih dulu dari skeleton halaman barunya, yang melapor lewat useEffect.
  useLayoutEffect(startPageVisit, [pathname, activeBusiness?.id]);

  // Ikonnya di tengah isi, asal di situ memang skeleton. Kalau bukan, ia pindah ke skeletonnya:
  // turun melewati kepala halaman yang tinggi (Point of Sales di HP), atau ke samping ke panel
  // daftarnya (Buku Besar, Leads). Tanpa kotak, ia akan bertumpuk dengan tulisan di sana.
  useLayoutEffect(() => {
    const area = areaRef.current;
    const skeleton = document.querySelector('[data-behind-icon]')?.getBoundingClientRect();
    if (!slowPage || !area || !skeleton) return;
    const x = area.offsetLeft + area.offsetWidth / 2;
    const y = area.offsetTop + area.offsetHeight / 2;
    const covered = skeleton.left <= x - ICON_REACH && skeleton.right >= x + ICON_REACH;
    const toX = covered ? x : (skeleton.left + skeleton.right) / 2;
    const toY = Math.min(Math.max(y, skeleton.top + ICON_REACH), window.innerHeight - ICON_REACH);
    // Skeletonnya berganti saat ikonnya sudah tampil: ikonnya bergeser, tidak melompat.
    area.style.transition = slowPage.continued && !prefersReducedMotion ? 'transform 0.3s ease-out' : 'none';
    area.style.transform = `translate(${toX - x}px, ${toY - y}px)`;
  }, [slowPage, prefersReducedMotion]);

  return (
    // aria-hidden: skeleton di bawahnya sudah mengumumkan status memuat.
    <div
      ref={areaRef}
      aria-hidden="true"
      className={`pointer-events-none fixed inset-x-0 bottom-[12vh] top-[calc(4rem+var(--safe-area-top))] z-30 flex items-center justify-center ${
        sidebarCollapsed ? 'md:left-16' : 'md:left-56'
      }`}
    >
      <AnimatePresence>
        {slowPage && (
          <motion.div
            data-slow-loading
            initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, transition: { duration: 0.15 } }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
          >
            <LoadingIcon icon={getPageIcon(slowPage.url, t, activeBusiness) ?? LogoIcon} />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

/** Halaman tanpa ikon menu (Pengaturan, Agentic Workspace): huruf O dari logo, di atas garisnya. */
const LOGO_O: AxionShape = { body: [], ring: [12, 11.5, 4.6], baseline: 'M6 21h12', motion: { up: 4, down: 1.9 } };
const LogoIcon = navIcon('logo', LOGO_O, {
  body: [],
  accent: [['circle', { cx: '12', cy: '11.5', r: '4.6' }], LOGO_O.baseline],
});

/**
 * Ikon menu halamannya yang bergerak, dalam gaya yang dipilih user (§1.13). Gerakannya di
 * globals.css (`.loading-icon`), jaraknya dari `motion` tiap ikon di navIcons.ts.
 */
function LoadingIcon({ icon: Icon }: { icon: NavIcon }) {
  const { ring, motion } = Icon.axion;
  const swing = motion && 'swing' in motion ? motion : null;
  const hop = motion && 'up' in motion ? motion : null;
  const variables = swing
    ? { '--swing': `${swing.deg}deg`, '--pivot': `${ring[0]}px ${ring[1]}px` }
    : { '--up': `${hop?.up ?? 0}px`, '--down': `${hop?.down ?? 0}px` };
  return (
    <Icon
      className={`loading-icon ${swing ? 'loading-icon-swing' : 'loading-icon-hop'} nav-icon-on h-16 w-16 md:h-20 md:w-20`}
      style={variables as CSSProperties}
    />
  );
}
