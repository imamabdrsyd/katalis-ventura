'use client';

import { usePathname, useRouter } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';
import { useState, useRef, useEffect } from 'react';
import { useBusinessContext } from '@/context/BusinessContext';
import { useLanguage } from '@/context/LanguageContext';
import { createClient } from '@/lib/supabase';
import { BusinessSwitcher } from '@/components/business/BusinessSwitcher';
import {
  LogOut,
  Search,
  ChevronDown,
  ChevronRight,
  Settings,
  Zap,
  Languages,
  Bot,
} from 'lucide-react';
import { ThemeToggle } from '@/components/ui/ThemeToggle';
import { NotificationBell } from '@/components/ui/NotificationBell';
import { SegmentedToggle } from '@/components/ui/SegmentedToggle';
import { OPEN_AI_CHAT_EVENT } from '@/components/ai/AIChatFAB';
import { useUIPreferences } from '@/context/UIPreferencesContext';
import { useNotifications } from '@/hooks/useNotifications';
import { isManagerRole } from '@/lib/roles';
import { useNavData } from '@/lib/navigation';
import { SearchDialog } from './SearchDialog';

export function Header({ onMenuClick, onQuickAddClick, isCollapsed }: { onMenuClick: () => void; onQuickAddClick: () => void; isCollapsed: boolean }) {
  const router = useRouter();
  const pathname = usePathname();
  const { showAIFab } = useUIPreferences();
  const { user, businesses, activeBusiness, activeBusinessId, setActiveBusiness, userRole, displayRole, leadCounts } = useBusinessContext();
  const { roleLabels, t } = useNavData();
  const { locale, setLocale } = useLanguage();
  const supabase = createClient();
  const [isProfileDropdownOpen, setIsProfileDropdownOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const profileDropdownRef = useRef<HTMLDivElement>(null);

  const userName = user?.user_metadata?.full_name || user?.email?.split('@')[0] || 'User';
  const labelRole = displayRole || userRole;
  const canManage = isManagerRole(userRole);

  const businessIds = businesses.map((b) => b.id);
  const { pendingCount, refresh: refreshNotifications } = useNotifications(businessIds, canManage, user?.id);

  const handleLogout = async () => {
    await supabase.auth.signOut();
    router.push('/');
  };

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (profileDropdownRef.current && !profileDropdownRef.current.contains(event.target as Node)) {
        setIsProfileDropdownOpen(false);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        setIsSearchOpen((prev) => !prev);
      }
      if (e.key === 'Escape') {
        setIsSearchOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  return (
    <>
      <header className={`fixed top-0 left-0 right-0 h-[calc(4rem+var(--safe-area-top))] pt-[var(--safe-area-top)] bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 z-30 flex items-center justify-between gap-2 min-w-0 px-4 md:px-6 transition-[left] duration-300 ease-in-out ${isCollapsed ? 'md:left-16' : 'md:left-56'}`}>
      {/* Mobile Menu Button — wujud "collapsed" sidebar di HP: saat drawer
          tertutup yang terlihat hanya ikon merek di sini. Tap (atau geser ke
          kanan di layar) membukanya; tap di luar drawer menutupnya lagi. */}
      <button
        onClick={onMenuClick}
        aria-label={t.nav.openMenu}
        title={t.nav.openMenu}
        className="md:hidden min-h-[44px] -ml-2 flex items-center gap-0.5 pl-1.5 pr-1 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors"
      >
        <Image src="/images/favicon.png" alt="" width={28} height={28} className="object-contain dark:hidden" />
        <Image src="/images/favicon-dark.png" alt="" width={28} height={28} className="object-contain hidden dark:block" />
        {/* Panah kecil: penanda bahwa sidebar bisa ditarik keluar — entah dengan
            geser ke kanan di layar atau tap ikon ini. Tanpa ini gesture-nya
            tersembunyi total. */}
        <ChevronRight className="w-4 h-4 flex-shrink-0 text-gray-400 dark:text-gray-500" />
      </button>

      {/* Business Switcher */}
      <BusinessSwitcher />

      {/* Right Side Actions */}
      <div className="flex flex-shrink-0 items-center gap-2 md:gap-4">
        {/* Search */}
        <button
          onClick={() => setIsSearchOpen(true)}
          className="hidden md:flex items-center gap-2 px-4 py-1.5 text-sm text-gray-500 dark:text-gray-400 bg-gray-50 dark:bg-gray-700/60 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-full transition-colors border border-gray-300 dark:border-gray-600 min-w-[220px] lg:min-w-[360px]"
        >
          <Search className="w-4 h-4" />
          <span>{t.nav.searchPlaceholder}</span>
          <kbd className="ml-auto px-1.5 py-0.5 text-[10px] font-medium text-gray-600 dark:text-gray-300 bg-white dark:bg-gray-800 rounded border border-gray-300 dark:border-gray-500">
            ⌘K
          </kbd>
        </button>

        {/* Quick Entry Button — disembunyikan di /transactions: CTA utama
            "Tambah Transaksi" di halaman itu membuka form yang sama persis. */}
        {canManage && activeBusiness && pathname !== '/transactions' && (
          <button
            onClick={onQuickAddClick}
            className="hidden md:flex btn-outline items-center gap-2 text-gray-500 dark:text-gray-400 border-[1.5px] border-primary-300 dark:border-primary-800 hover:border-primary-500 dark:hover:border-primary-400 hover:text-primary-500 dark:hover:text-primary-400 hover:shadow-md hover:shadow-primary-500/20 dark:hover:shadow-primary-500/15"
          >
            <Zap className="h-4 w-4 text-primary-500 dark:text-primary-400" />
            {t.nav.quickEntry}
          </button>
        )}

        {/* Ikon AI — HP saja. Di HP FAB AI tidak tampil (slot FAB dipakai "+"
            Entri Cepat), jadi ini pintu masuk panel AI. Ikut preferensi yang
            sama dengan FAB AI di /settings. */}
        {activeBusinessId && showAIFab && (
          <button
            type="button"
            onClick={() => window.dispatchEvent(new Event(OPEN_AI_CHAT_EVENT))}
            aria-label={t.nav.openAI}
            title={t.nav.openAI}
            className="md:hidden min-w-[44px] min-h-[44px] -mr-1 flex items-center justify-center rounded-xl text-gray-500 dark:text-gray-400 hover:text-indigo-500 dark:hover:text-indigo-400 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
          >
            <Bot className="w-5 h-5" aria-hidden="true" />
          </button>
        )}

        {/* Notification Bell — hanya untuk manager/superadmin */}
        {canManage && (
          <div className="-mr-1">
            <NotificationBell
              count={pendingCount}
              leadCountsByBusiness={leadCounts.byBusiness}
              businesses={businesses}
              activeBusinessId={activeBusinessId}
              onSwitchBusiness={setActiveBusiness}
              href="/businesses"
              userId={user?.id || ''}
              onChange={refreshNotifications}
            />
          </div>
        )}

        {/* Profile Dropdown */}
        <div className="relative" ref={profileDropdownRef}>
          <button
            onClick={() => setIsProfileDropdownOpen(!isProfileDropdownOpen)}
            className="flex items-center gap-3 p-1.5 rounded-xl hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors cursor-pointer"
          >
            <div className="w-9 h-9 bg-primary-500 rounded-full flex items-center justify-center text-white font-semibold text-sm overflow-hidden shadow-sm ring-1 ring-black/5 dark:ring-white/10">
              {user?.user_metadata?.avatar_url ? (
                <Image
                  src={user.user_metadata.avatar_url}
                  alt={userName}
                  width={36}
                  height={36}
                  className="w-full h-full object-cover"
                />
              ) : (
                <span>{userName.charAt(0).toUpperCase()}</span>
              )}
            </div>
            <div className="hidden md:block text-left">
              <p className="text-sm font-medium text-gray-800 dark:text-gray-200">{userName}</p>
              {labelRole && (
                <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                  labelRole === 'superadmin'
                    ? 'bg-gray-100 dark:bg-gray-700/60 text-gray-700 dark:text-gray-300 ring-1 ring-inset ring-gray-500/20'
                    : labelRole === 'investor'
                    ? 'bg-sky-50 dark:bg-sky-900/30 text-sky-600 dark:text-sky-400 ring-1 ring-sky-500/20'
                    : 'bg-indigo-50 dark:bg-indigo-900/30 text-indigo-500 dark:text-indigo-400 ring-1 ring-indigo-500/20'
                }`}>
                  {roleLabels[labelRole]}
                </span>
              )}
            </div>
            <ChevronDown className={`w-4 h-4 text-gray-400 dark:text-gray-500 transition-transform ${isProfileDropdownOpen ? 'rotate-180' : ''}`} />
          </button>

          {isProfileDropdownOpen && (
            <>
              <div className="fixed inset-0 z-40" onClick={() => setIsProfileDropdownOpen(false)} />
              <div className="absolute top-full right-0 mt-2 w-52 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl shadow-2xl z-50 overflow-hidden py-1">
                <Link
                  href="/settings"
                  onClick={() => setIsProfileDropdownOpen(false)}
                  className="flex items-center gap-3 px-4 py-2.5 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
                >
                  <Settings className="w-4 h-4" />
                  {t.nav.settings}
                </Link>
                <div className="border-t border-gray-100 dark:border-gray-700 my-1" />
                {/* Theme Toggle */}
                <div className="px-4 py-2 flex items-center justify-between">
                  <ThemeToggle inDropdown />
                </div>
                {/* Language Toggle */}
                <div className="px-4 py-2 flex items-center justify-between">
                  <Languages className="w-4 h-4 text-gray-400 dark:text-gray-500" />
                  <SegmentedToggle
                    value={locale}
                    onChange={(v) => setLocale(v as 'id' | 'en')}
                    options={[
                      { value: 'id', label: 'ID' },
                      { value: 'en', label: 'EN' },
                    ]}
                    ariaLabel={t.nav.language}
                  />
                </div>
                <div className="border-t border-gray-100 dark:border-gray-700 my-1" />
                <button
                  onClick={handleLogout}
                  className="flex items-center gap-3 w-full px-4 py-2.5 text-sm text-red-500 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/30 transition-colors"
                >
                  <LogOut className="w-4 h-4" />
                  {t.nav.logout}
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </header>

    {/* Search Dialog */}
    <SearchDialog open={isSearchOpen} onClose={() => setIsSearchOpen(false)} />
    </>
  );
}
