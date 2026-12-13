'use client';

import { usePathname, useRouter } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';
import { useState, useEffect, Suspense } from 'react';
import { useBusinessContext } from '@/context/BusinessContext';
import { useLanguage } from '@/context/LanguageContext';
import {
  PieChart,
  CreditCard,
  Building2,
  PanelLeft,
  Plus,
  Calendar,
  Globe,
} from 'lucide-react';
import { useDialogA11y } from '@/hooks/useDialogA11y';
import { isManagerRole } from '@/lib/roles';
import { useNavData, getPosNavItem, isAssetConsoleEnabled, getAssetConsoleNavItem } from '@/lib/navigation';
import { SidebarHubSection } from './SidebarHubSection';
import { SidebarQuickBoxes } from './SidebarQuickBoxes';

export function Sidebar({
  isOpen,
  onClose,
  isCollapsed,
  onToggleCollapse,
  userRole,
}: {
  isOpen: boolean;
  onClose: () => void;
  isCollapsed: boolean;
  onToggleCollapse: () => void;
  userRole: string | null;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const { navSections, t } = useNavData();
  const { activeBusiness, isSuperadmin } = useBusinessContext();

  // Di <md sidebar berperilaku sebagai drawer modal (ada backdrop, menutupi
  // halaman). Di md+ ia bagian permanen layout — mengurung fokus di sana justru
  // mengunci pengguna keyboard di dalam menu.
  const [isMobile, setIsMobile] = useState(false);
  useEffect(() => {
    const mql = window.matchMedia('(max-width: 767px)');
    const sync = () => setIsMobile(mql.matches);
    sync();
    mql.addEventListener('change', sync);
    return () => mql.removeEventListener('change', sync);
  }, []);

  const drawerRef = useDialogA11y(isOpen && isMobile, { onEscape: onClose });

  // Rail 64px adalah pola DESKTOP. Di HP sidebar hanya punya dua keadaan
  // (terbuka / tertutup), jadi `isCollapsed` yang tersisa dari desktop — mis.
  // saat jendela dikecilkan — tidak boleh ikut menciutkan drawer jadi rail.
  const isRail = isCollapsed && !isMobile;
  const canManage = isManagerRole(userRole);

  // Saat ganti bisnis sambil berada di hub (Calendar/Point of Sales), route bisa
  // jadi tak cocok dengan tipe bisnis baru (mis. tetap di /calendar padahal bisnis
  // produk → harusnya /point-of-sales). Sidebar sudah swap href-nya, tapi halaman
  // tak ikut pindah. Redirect ke route hub yang benar agar tab/variant ikut ganti.
  useEffect(() => {
    if (!activeBusiness) return;
    const correctHubHref = getPosNavItem(activeBusiness.business_type, { ...t.nav, events: t.events.hubTitle }, activeBusiness.business_sector).href;
    const wrongHubHref = correctHubHref === '/calendar' ? '/point-of-sales' : '/calendar';
    if (pathname === wrongHubHref || pathname.startsWith(wrongHubHref + '/')) {
      router.replace(correctHubHref);
    }
  }, [activeBusiness, pathname, router, t]);

  return (
    <>
      {/* Mobile backdrop */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-black/40 z-40 md:hidden backdrop-blur-sm"
          onClick={onClose}
        />
      )}

      <aside
        ref={drawerRef}
        aria-label={t.nav.sidebarLabel}
        tabIndex={-1}
        className={`fixed top-0 left-0 h-screen-dvh focus:outline-none pt-[var(--safe-area-top)] bg-white dark:bg-gray-800 border-r border-gray-200 dark:border-gray-700 shadow-[inset_-4px_0_12px_rgba(0,0,0,0.04)] dark:shadow-[inset_-4px_0_12px_rgba(0,0,0,0.2)] flex flex-col z-50 transform transition-all duration-300 ease-in-out ${isRail ? 'overflow-visible' : 'overflow-hidden'}
          ${isOpen ? 'translate-x-0' : '-translate-x-full'} md:translate-x-0
          ${isRail ? 'w-16' : 'w-56'}`}
      >
        {/* Logo + toggle row. Collapse (rail 64px) adalah pola DESKTOP:
            collapsed → favicon sendirian, dia tombol expand-nya;
            expanded  → toggle PanelLeft lalu wordmark AXION.
            Di HP sidebar hanya punya dua keadaan, terbuka atau tertutup —
            wujud tertutupnya adalah ikon merek di topbar. Drawer ditutup dengan
            tap di luar, geser ke kiri, atau Escape. */}
        <div className={`flex items-center border-b border-transparent h-16 flex-shrink-0 ${isRail ? 'justify-center px-2' : 'gap-2 px-3'}`}>
          {isRail ? (
            /* Favicon sebagai tombol expand */
            <button
              onClick={onToggleCollapse}
              aria-label={t.nav.expandSidebar}
              aria-expanded={false}
              className="hidden md:flex items-center justify-center p-1.5 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
              title={t.nav.expandSidebar}
            >
              <Image src="/images/favicon.png" alt="" width={28} height={28} className="object-contain dark:hidden" />
              <Image src="/images/favicon-dark.png" alt="" width={28} height={28} className="object-contain hidden dark:block" />
            </button>
          ) : (
            <>
              {/* Panel toggle */}
              <button
                onClick={onToggleCollapse}
                aria-label={t.nav.collapseSidebar}
                aria-expanded
                className="hidden md:flex items-center justify-center p-1.5 text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors flex-shrink-0"
                title={t.nav.collapseSidebar}
              >
                <PanelLeft className="w-5 h-5" />
              </button>

              {/* Logo — fade out saat collapsed */}
              <div className="flex items-center overflow-hidden">
                <Image
                  src="/images/axion.png"
                  alt="Axion Logo"
                  width={100}
                  height={32}
                  className="object-contain dark:hidden"
                />
                <Image
                  src="/images/axion-dark.png"
                  alt="Axion Logo"
                  width={100}
                  height={32}
                  className="object-contain hidden dark:block"
                />
              </div>
            </>
          )}
        </div>

        {/* Scrollable nav area — satu-satunya landmark <nav> sidebar. Dulu hanya
            blok section di bawah yang dibungkus <nav>, sehingga menu utama
            (Transaksi/Dashboard/Kelola Bisnis) tak bisa dilompati screen reader. */}
        <nav aria-label={t.nav.mainNavLabel} className={`flex-1 min-h-0 ${isRail ? 'overflow-visible' : 'overflow-y-auto'}`}>
        {/* Independent nav items: Transactions + Dashboard + Manage Business */}
        <div className="px-2 pt-3 pb-3 space-y-1.5">
          {/* Transactions (manager only) */}
          {canManage && (() => {
            const isTransactionsActive = pathname === '/transactions' || pathname.startsWith('/transactions/') || pathname === '/invoices' || pathname === '/reconciliation';
            return (
              <div className="relative group">
                <div
                  className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors
                    ${isTransactionsActive
                      ? 'bg-indigo-50 dark:bg-indigo-900/30 text-indigo-500 dark:text-indigo-400'
                      : 'text-gray-500 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700'
                    }`}
                >
                  <Link
                    href="/transactions/journal-entry"
                    onClick={onClose}
                    className="flex-shrink-0 p-0.5 rounded-md border border-indigo-400 dark:border-indigo-500 text-indigo-500 dark:text-indigo-400 hover:bg-indigo-100 dark:hover:bg-indigo-800/40 hover:text-indigo-600 dark:hover:text-indigo-300 transition-colors"
                    title={t.nav.journalEntry}
                  >
                    <Plus className="w-5 h-5" />
                  </Link>
                  <Link
                    href="/transactions"
                    onClick={onClose}
                    className={`whitespace-nowrap overflow-hidden transition-all duration-300 ease-in-out hover:text-indigo-500 dark:hover:text-indigo-400 ${isRail ? 'w-0 opacity-0' : 'w-auto opacity-100'}`}
                  >
                    {t.nav.transactions}
                  </Link>
                </div>
                {isRail && (
                  <div className="absolute left-full top-1/2 -translate-y-1/2 ml-2 bg-gray-800 dark:bg-gray-700 text-white text-xs font-medium rounded-lg whitespace-nowrap opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-150 z-[60] overflow-hidden">
                    <Link href="/transactions/journal-entry" onClick={onClose} className="flex items-center gap-2 px-3 py-2 hover:bg-gray-700 dark:hover:bg-gray-600 transition-colors">
                      <Plus className="w-3.5 h-3.5" />
                      {t.nav.journalEntry}
                    </Link>
                    <Link href="/transactions" onClick={onClose} className="flex items-center gap-2 px-3 py-2 hover:bg-gray-700 dark:hover:bg-gray-600 transition-colors">
                      <CreditCard className="w-3.5 h-3.5" />
                      {t.nav.viewTransactions}
                    </Link>
                    <div className="absolute right-full top-1/2 -translate-y-1/2 border-4 border-transparent border-r-gray-800 dark:border-r-gray-700" />
                  </div>
                )}
              </div>
            );
          })()}

          {/* Dashboard — full width, section sama dengan Transactions */}
          {[
            { href: '/dashboard', label: t.nav.dashboard, icon: PieChart },
          ].map((item) => {
            const Icon = item.icon;
            const isActive = pathname === item.href || pathname.startsWith(item.href + '/');
            return (
              <div key={item.href} className="relative group">
                <Link
                  href={item.href}
                  onClick={onClose}
                  className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors
                    ${isActive
                      ? 'bg-indigo-50 dark:bg-indigo-900/30 text-indigo-500 dark:text-indigo-400'
                      : 'text-gray-500 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700 hover:text-indigo-500 dark:hover:text-indigo-400'
                    }`}
                >
                  <Icon className={`w-5 h-5 flex-shrink-0 ${isActive ? 'text-indigo-500 dark:text-indigo-400' : 'text-gray-400 dark:text-gray-500'}`} />
                  <span className={`whitespace-nowrap overflow-hidden transition-all duration-300 ease-in-out ${isRail ? 'w-0 opacity-0' : 'w-auto opacity-100'}`}>
                    {item.label}
                  </span>
                </Link>
                {isRail && (
                  <div className="absolute left-full top-1/2 -translate-y-1/2 ml-2 bg-gray-800 dark:bg-gray-700 text-white text-xs font-medium rounded-lg px-3 py-2 whitespace-nowrap opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-150 z-[60]">
                    {item.label}
                    <div className="absolute right-full top-1/2 -translate-y-1/2 border-4 border-transparent border-r-gray-800 dark:border-r-gray-700" />
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Line pembatas di bawah Transactions + Dashboard */}
        <div className="mx-4 border-t border-gray-200 dark:border-gray-700" />

        <div className="px-2 pt-3 pb-3 space-y-1.5">
          {/* Asset Console (bisnis sektor investasi), Manage Business — full width.
              /agent sengaja tidak ditautkan di sidebar maupun ⌘K; diakses lewat URL langsung. */}
          {[
            ...(isAssetConsoleEnabled(activeBusiness?.business_sector)
              ? [getAssetConsoleNavItem(t.nav)]
              : []),
            { href: '/businesses', label: t.nav.manageBusiness, icon: Building2 },
            // Konten situs publik bukan milik bisnis mana pun — hanya platform
            // admin yang melihatnya. Menyembunyikannya di sini cuma kerapian UI;
            // penjagaan sebenarnya ada di app/(dashboard)/admin/layout.tsx.
            ...(isSuperadmin
              ? [{ href: '/admin', label: t.nav.siteContent, icon: Globe }]
              : []),
          ].map((item) => {
            const Icon = item.icon;
            const isActive = pathname === item.href || pathname.startsWith(item.href + '/');
            return (
              <div key={item.href} className="relative group">
                <Link
                  href={item.href}
                  onClick={onClose}
                  className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors
                    ${isActive
                      ? 'bg-indigo-50 dark:bg-indigo-900/30 text-indigo-500 dark:text-indigo-400'
                      : 'text-gray-500 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700 hover:text-indigo-500 dark:hover:text-indigo-400'
                    }`}
                >
                  <Icon className={`w-5 h-5 flex-shrink-0 ${isActive ? 'text-indigo-500 dark:text-indigo-400' : 'text-gray-400 dark:text-gray-500'}`} />
                  <span className={`whitespace-nowrap overflow-hidden transition-all duration-300 ease-in-out ${isRail ? 'w-0 opacity-0' : 'w-auto opacity-100'}`}>
                    {item.label}
                  </span>
                </Link>
                {isRail && (
                  <div className="absolute left-full top-1/2 -translate-y-1/2 ml-2 bg-gray-800 dark:bg-gray-700 text-white text-xs font-medium rounded-lg px-3 py-2 whitespace-nowrap opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-150 z-[60]">
                    {item.label}
                    <div className="absolute right-full top-1/2 -translate-y-1/2 border-4 border-transparent border-r-gray-800 dark:border-r-gray-700" />
                  </div>
                )}
              </div>
            );
          })}
        </div>

        <div className="mx-4 border-t border-gray-200 dark:border-gray-700" />

        {/* Navigation — tiap section kini link langsung ke halaman hub (kartu sub-menu),
            bukan lagi drill-down accordion. Sub-menu ditampilkan sebagai kotak di hub. */}
        <div className="py-4 px-2 space-y-1.5">
          {navSections.map((section) => (
            <SidebarHubSection
              key={section.key}
              section={section}
              pathname={pathname}
              isCollapsed={isRail}
              onNavigate={onClose}
            />
          ))}
        </div>

        {/* Line pembatas di atas section Leads/Calendar-POS */}
        <div className="mx-4 mt-2 border-t border-gray-200 dark:border-gray-700" />

        {/* Shortcut kotak — dipisah ke komponen + <Suspense> karena pakai
            useSearchParams (lihat catatan di SidebarQuickBoxes). */}
        <Suspense fallback={<div className="px-2 pt-5 pb-3 h-[152px]" />}>
          <SidebarQuickBoxes
            isCollapsed={isRail}
            onClose={onClose}
            canManage={canManage}
          />
        </Suspense>
        </nav>

        {/* Footer — Date & Time Widget */}
        <div className="pt-4 pb-[calc(1rem+var(--safe-area-bottom))] px-4 border-t border-gray-200 dark:border-gray-700">
          <SidebarClock isRail={isRail} />
          <p className={`text-[10px] text-gray-400 dark:text-gray-500 whitespace-nowrap overflow-hidden transition-all duration-300 ease-in-out mt-2 ${isRail ? 'w-0 opacity-0' : 'w-auto opacity-100'}`}>
            PT Imam Katalis Ventura
          </p>
        </div>
      </aside>
    </>
  );
}

/**
 * Widget tanggal & jam di kaki sidebar. Interval 1 detiknya sengaja hidup di
 * komponen ini sendiri — dulu state-nya di layout, sehingga seluruh Sidebar,
 * Header, dan FAB ikut re-render tiap detik.
 */
function SidebarClock({ isRail }: { isRail: boolean }) {
  const { locale } = useLanguage();
  const [now, setNow] = useState<Date | null>(null);

  useEffect(() => {
    setNow(new Date());
    const timer = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  if (!now) return null;

  return (
    <div className={`flex items-center gap-2 px-2.5 py-2 bg-gray-50 dark:bg-gray-700/50 rounded-lg text-gray-700 dark:text-gray-200 transition-all duration-300 ease-in-out ${isRail ? 'justify-center' : ''}`}>
      <Calendar className="w-4 h-4 text-gray-500 dark:text-gray-400 flex-shrink-0" />
      <div className={`leading-tight overflow-hidden transition-all duration-300 ease-in-out ${isRail ? 'w-0 opacity-0' : 'w-auto opacity-100'}`}>
        {/* Format singkat "Thu, 13 Aug 2026" / "Kam, 13 Agu 2026" — versi
            panjang tak muat dibaca sekilas di sidebar. Locale Inggris
            sengaja 'en-GB' (bukan 'en-US') supaya urutannya hari-bulan,
            bukan "Thu, Aug 13". Jam tetap en-US agar tampil 12 jam. */}
        <p className="text-sm font-semibold text-gray-700 dark:text-gray-200 whitespace-nowrap">
          {now.toLocaleDateString(locale === 'id' ? 'id-ID' : 'en-GB', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' })}
        </p>
        <p className="text-xs text-gray-500 dark:text-gray-400 whitespace-nowrap">
          {now.toLocaleTimeString(locale === 'id' ? 'id-ID' : 'en-US', { hour: '2-digit', minute: '2-digit' })}
        </p>
      </div>
    </div>
  );
}
