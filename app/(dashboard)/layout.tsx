'use client';

import { usePathname } from 'next/navigation';
import { Suspense, useState, useEffect } from 'react';
import { BusinessProvider, useBusinessContext } from '@/context/BusinessContext';
import { useLanguage } from '@/context/LanguageContext';
import { Plus } from 'lucide-react';
import { motion, useReducedMotion } from 'framer-motion';
import { FloatingQuickAdd, OPEN_QUICK_ADD_EVENT } from '@/components/transactions/FloatingQuickAdd';
import { AIChatFAB, FAB_ORB_STYLE } from '@/components/ai/AIChatFAB';
import { useUIPreferences } from '@/context/UIPreferencesContext';
import { isManagerRole } from '@/lib/roles';
import { Sidebar } from '@/components/layout/Sidebar';
import { Header } from '@/components/layout/Header';
import { SlowLoading } from '@/components/layout/SlowLoading';
import { HubSkeleton } from '@/components/ui/PageSkeleton';
import { useSidebarSwipe } from '@/hooks/useSidebarSwipe';

/** Route yang sudah punya form/input sendiri di bawah layar — tanpa FAB "+" mobile. */
const QUICK_FAB_HIDDEN_PREFIXES = ['/transactions/journal-entry', '/agent', '/point-of-sales', '/leads'];

function DashboardLayoutInner({ children }: { children: React.ReactNode }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [quickAddOpen, setQuickAddOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const { userRole, activeBusinessId, activeBusiness } = useBusinessContext();
  const { t } = useLanguage();
  const { showAIFab } = useUIPreferences();
  const pathname = usePathname();
  const canManageInner = isManagerRole(userRole);

  // /admin memeriksa hak akses di server sebelum apa pun tampil, jadi tanpa batas Suspense ini
  // klik "Konten Situs" tidak terlihat berefek sampai server menjawab. Dipasang hanya setelah
  // pindah menu, dan bukan lewat (dashboard)/loading.tsx: kalau ikut berlaku saat /admin dibuka
  // langsung, orang luar menerima status 200 sebelum pemeriksaannya selesai, padahal harus 404.
  const [firstPathname] = useState(pathname);
  const [hasNavigated, setHasNavigated] = useState(false);
  if (!hasNavigated && pathname !== firstPathname) setHasNavigated(true);
  const showSkeletonWhileGated = hasNavigated && pathname.startsWith('/admin');

  // Halaman (mis. CTA "Tambah Transaksi" di /transactions) membuka Entri Cepat
  // global lewat event — state modalnya hanya ada di layout ini.
  useEffect(() => {
    const open = () => setQuickAddOpen(true);
    window.addEventListener(OPEN_QUICK_ADD_EVENT, open);
    return () => window.removeEventListener(OPEN_QUICK_ADD_EVENT, open);
  }, []);
  const prefersReducedMotion = useReducedMotion();
  useSidebarSwipe(sidebarOpen, setSidebarOpen);

  return (
    <div className="min-h-screen bg-[#F7F8FA] dark:bg-gray-900">
      {/* Lewati navigasi — tersembunyi sampai difokus lewat Tab. Tanpa ini
          pengguna keyboard harus menyusuri seluruh sidebar tiap pindah halaman. */}
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[100] focus:px-4 focus:py-2 focus:rounded-lg focus:bg-white dark:focus:bg-gray-800 focus:text-gray-900 dark:focus:text-gray-100 focus:shadow-lg focus:ring-2 focus:ring-primary-500"
      >
        {t.nav.skipToContent}
      </a>

      {/* Fixed Sidebar */}
      <Sidebar
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        isCollapsed={sidebarCollapsed}
        onToggleCollapse={() => setSidebarCollapsed((prev) => !prev)}
        userRole={userRole}
      />

      {/* Fixed Header */}
      <Header
        onMenuClick={() => setSidebarOpen(true)}
        onQuickAddClick={() => setQuickAddOpen(true)}
        isCollapsed={sidebarCollapsed}
      />

      {/* Main Content - with margins for sidebar and header */}
      <main id="main-content" tabIndex={-1} className={`ml-0 pt-[calc(4rem+var(--safe-area-top))] min-h-screen overflow-auto transition-[margin] duration-300 ease-in-out focus:outline-none ${sidebarCollapsed ? 'md:ml-16' : 'md:ml-56'}`}>
        {/*
          Page transition: enter-only animation, NO AnimatePresence, NO exit prop.
          Key={pathname} memaksa re-mount tiap navigasi — animasi enter selalu fresh dari opacity:0 → 1.
          Tanpa AnimatePresence/exit, mustahil stuck di opacity 0 saat back-navigation cepat (bug commit b3db480).
        */}
        <motion.div
          key={pathname}
          initial={prefersReducedMotion ? false : { opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
        >
          {showSkeletonWhileGated ? <Suspense fallback={<HubSkeleton />}>{children}</Suspense> : children}
        </motion.div>
      </main>

      <SlowLoading sidebarCollapsed={sidebarCollapsed} />

      {/* Global Floating Quick Add Button with shared state */}
      <FloatingQuickAdd isOpen={quickAddOpen} onOpenChange={setQuickAddOpen} />

      {/* Tombol "+" Entri Cepat khusus HP — tombol di header `hidden md:flex`,
          jadi tanpa ini pengguna HP tak punya jalan cepat untuk mencatat.
          Disembunyikan di halaman yang sudah punya input sendiri di bawah layar.
          Satu-satunya FAB di HP (FAB AI hanya tampil di desktop), bergaya orb
          yang sama dengan FAB AI. */}
      {canManageInner && activeBusiness && !QUICK_FAB_HIDDEN_PREFIXES.some((p) => pathname?.startsWith(p)) && (
        <button
          type="button"
          onClick={() => setQuickAddOpen(true)}
          aria-label={t.nav.quickEntry}
          className="md:hidden fixed right-4 bottom-[calc(1.25rem+var(--safe-area-bottom))] z-40 w-14 h-14 rounded-full text-white flex items-center justify-center active:scale-95 transition-transform focus:outline-none focus-visible:ring-2 focus-visible:ring-primary-500 focus-visible:ring-offset-2 dark:focus-visible:ring-offset-gray-900"
          style={FAB_ORB_STYLE}
        >
          <Plus className="w-6 h-6" aria-hidden="true" />
        </button>
      )}

      {/* Global AI Chat FAB — hanya tampil bila dinyalakan di /settings (default: sembunyi),
          dan hanya di desktop (lihat AIChatFAB). */}
      {activeBusinessId && showAIFab && (
        <AIChatFAB
          businessId={activeBusinessId}
          businessName={activeBusiness?.business_name ?? ''}
          onQuickAdd={() => setQuickAddOpen(true)}
        />
      )}
    </div>
  );
}

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <BusinessProvider>
      <DashboardLayoutInner>{children}</DashboardLayoutInner>
    </BusinessProvider>
  );
}
