'use client';

import { useLayoutEffect, type CSSProperties } from 'react';
import { usePathname } from 'next/navigation';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { useBusinessContext } from '@/context/BusinessContext';
import { useLanguage } from '@/context/LanguageContext';
import { navIcon, type AxionShape, type NavIcon } from '@/lib/navIcons';
import { getPage } from '@/lib/navigation';
import { startPageVisit, useSlowPageUrl } from '@/lib/pageLoading';

/**
 * Teman menunggu di atas skeleton, khusus halaman yang memuatnya lama. Dipasang sekali
 * di layout supaya animasinya tidak mengulang saat skeleton di bawahnya berganti.
 * Kapan ia tampil diputuskan `pageLoading.ts`; isi halaman tidak pernah menunggunya.
 */
export function SlowLoading({ sidebarCollapsed }: { sidebarCollapsed: boolean }) {
  const url = useSlowPageUrl();
  const pathname = usePathname();
  const prefersReducedMotion = useReducedMotion();
  const { activeBusiness } = useBusinessContext();
  const { t } = useLanguage();
  const page = url ? getPage(url, t, activeBusiness) : null;

  // Layout effect: harus lebih dulu dari skeleton halaman barunya, yang melapor lewat useEffect.
  useLayoutEffect(startPageVisit, [pathname, activeBusiness?.id]);

  return (
    // aria-hidden: skeleton di bawahnya sudah mengumumkan status memuat.
    <div
      aria-hidden="true"
      className={`pointer-events-none fixed inset-0 z-30 flex items-center justify-center px-4 md:pr-0 pt-[calc(4rem+var(--safe-area-top))] pb-[12vh] ${
        sidebarCollapsed ? 'md:pl-16' : 'md:pl-56'
      }`}
    >
      <AnimatePresence>
        {url && (
          <motion.div
            data-slow-loading
            initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, transition: { duration: 0.15 } }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            className="card-static flex min-w-[11rem] flex-col items-center gap-3 px-6 pb-4 pt-5 dark:border-gray-600"
          >
            <LoadingIcon icon={page?.icon ?? LogoIcon} />
            <p className="text-center text-sm font-medium text-gray-600 dark:text-gray-300">
              {page ? t.common.loadingPage.replace('{page}', page.label) : t.common.loading}
            </p>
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
      className={`loading-icon ${swing ? 'loading-icon-swing' : 'loading-icon-hop'} nav-icon-on h-16 w-16`}
      style={variables as CSSProperties}
    />
  );
}
