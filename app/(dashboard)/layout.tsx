'use client';

import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';
import { useState, useRef, useEffect, useCallback, useMemo, Suspense } from 'react';
import { createPortal } from 'react-dom';
import { BusinessProvider, useBusinessContext } from '@/context/BusinessContext';
import { useLanguage } from '@/context/LanguageContext';
import { createClient } from '@/lib/supabase';
import { BusinessSwitcher } from '@/components/business/BusinessSwitcher';
import {
  PieChart,
  CreditCard,
  Building2,
  LogOut,
  Search,
  ChevronDown,
  ChevronRight,
  LucideIcon,
  PanelLeft,
  Settings,
  BookOpen,
  ClipboardCheck,
  Zap,
  Plus,
  UserPlus,
  Users,
  Contact,
  Target,
  Calendar,
  Languages,
  FileText,
  RefreshCw,
  Upload,
  MessagesSquare,
  Paperclip,
  Globe,
  Bot,
} from 'lucide-react';

import { motion, useReducedMotion } from 'framer-motion';
import { ThemeToggle } from '@/components/ui/ThemeToggle';
import { NotificationBell } from '@/components/ui/NotificationBell';
import { SegmentedToggle } from '@/components/ui/SegmentedToggle';
import { FloatingQuickAdd, OPEN_QUICK_ADD_EVENT } from '@/components/transactions/FloatingQuickAdd';
import { AIChatFAB, FAB_ORB_STYLE, OPEN_AI_CHAT_EVENT } from '@/components/ai/AIChatFAB';
import { useUIPreferences } from '@/context/UIPreferencesContext';
import { useDialogA11y } from '@/hooks/useDialogA11y';
import { CATEGORY_BADGE_CLASSES } from '@/lib/categoryColors';
import { useNotifications } from '@/hooks/useNotifications';
import { isManagerRole } from '@/lib/roles';
import {
  useNavData,
  getPosNavItem,
  isAssetConsoleEnabled,
  getAssetConsoleNavItem,
  type NavItem,
  type NavSection,
} from '@/lib/navigation';

type SearchResult = {
  type: 'page' | 'data';
  label: string;
  sublabel?: string;
  href: string;
  icon?: LucideIcon;
  source?: DataSearchSource;
  badge?: string;
  amount?: number;
  date?: string;
};

type DataSearchSource =
  | 'business'
  | 'transaction'
  | 'account'
  | 'contact'
  | 'invoice'
  | 'budget'
  | 'recurring'
  | 'template'
  | 'import_batch'
  | 'knowledge';

type ApiSearchResult = {
  id: string;
  source: DataSearchSource;
  title: string;
  subtitle?: string;
  href: string;
  badge?: string;
  amount?: number;
  date?: string;
};

const DATA_SOURCE_ICONS: Record<DataSearchSource, LucideIcon> = {
  business: Building2,
  transaction: CreditCard,
  account: BookOpen,
  contact: UserPlus,
  invoice: FileText,
  budget: Target,
  recurring: RefreshCw,
  template: ClipboardCheck,
  import_batch: Upload,
  knowledge: BookOpen,
};

function getSearchTokens(query: string): string[] {
  return query
    .toLowerCase()
    .trim()
    .split(/\s+/)
    .filter(Boolean);
}

function matchesSearchTokens(text: string, query: string): boolean {
  const tokens = getSearchTokens(query);
  if (tokens.length === 0) return true;
  const normalized = text.toLowerCase();
  return tokens.every((token) => normalized.includes(token));
}

function formatSearchAmount(amount?: number): string | null {
  if (typeof amount !== 'number' || !Number.isFinite(amount)) return null;
  return amount.toLocaleString('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  });
}

function SearchDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  const router = useRouter();
  const { activeBusinessId, activeBusiness, userRole } = useBusinessContext();
  const { navSections, t } = useNavData();
  const [query, setQuery] = useState('');
  const [dataResults, setDataResults] = useState<SearchResult[]>([]);
  const [searching, setSearching] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  // Escape sengaja TIDAK diteruskan ke hook — sudah ditangani listener global di
  // Header (bersama pintasan ⌘K), meneruskannya lagi bikin handler dobel.
  const paletteRef = useDialogA11y(open);
  const canManage = isManagerRole(userRole);

  const searchablePages = useMemo(() => {
    const pages: NavItem[] = [
      { href: '/dashboard', label: t.nav.dashboard, icon: PieChart},
      ...(isAssetConsoleEnabled(activeBusiness?.business_sector)
        ? [getAssetConsoleNavItem(t.nav)]
        : []),
      { href: '/leads', label: t.nav.leads, icon: MessagesSquare },
      { href: '/businesses', label: t.nav.manageBusiness, icon: Building2 },
      // Tidak ada di sidebar (pintunya di halaman Transaksi) — tapi tetap harus
      // bisa ditemukan lewat ⌘K, kalau tidak fitur ini praktis tersembunyi.
      { href: '/transactions/attachments', label: t.attachmentGallery.navLabel, icon: Paperclip },
      ...navSections.flatMap((s) => s.items),
      { href: '/settings', label: t.nav.settings, icon: Settings },
    ];

    if (canManage) {
      // /invoices & /reconciliation sudah ada via navSections — jangan di-splice lagi
      // (mencegah duplikat key di SearchDialog).
      pages.splice(isAssetConsoleEnabled(activeBusiness?.business_sector) ? 3 : 2, 0,
        getPosNavItem(activeBusiness?.business_type, { ...t.nav, events: t.events.hubTitle }, activeBusiness?.business_sector),
        { href: '/transactions', label: t.nav.transactions, icon: CreditCard },
        { href: '/transactions/journal-entry', label: t.nav.journalEntry, icon: Plus }
      );
    }

    return pages;
  }, [canManage, navSections, t, activeBusiness?.business_type, activeBusiness?.business_sector]);

  const filteredPages = useMemo(
    () =>
      query.trim() === ''
        ? searchablePages.map((item) => ({ type: 'page' as const, label: item.label, href: item.href, icon: item.icon }))
        : searchablePages
            .filter((item) => matchesSearchTokens(`${item.label} ${item.href}`, query))
            .map((item) => ({ type: 'page' as const, label: item.label, href: item.href, icon: item.icon })),
    [query, searchablePages]
  );

  // Search business data with debounce. API uses the current user session and Supabase RLS.
  useEffect(() => {
    if (debounceRef.current) clearTimeout(debounceRef.current);

    const trimmedQuery = query.trim();

    if (trimmedQuery.length < 2 || !activeBusinessId) {
      setDataResults([]);
      setSearching(false);
      return;
    }

    let cancelled = false;
    setSearching(true);
    debounceRef.current = setTimeout(async () => {
      try {
        const params = new URLSearchParams({
          q: trimmedQuery,
          businessId: activeBusinessId,
          limit: '24',
        });
        const response = await fetch(`/api/search?${params.toString()}`);
        if (!response.ok) throw new Error('Search request failed');

        const payload = (await response.json()) as { data?: ApiSearchResult[] };
        if (cancelled) return;

        setDataResults(
          (payload.data ?? []).map((item) => ({
            type: 'data' as const,
            label: item.title,
            sublabel: item.subtitle,
            href: item.href,
            source: item.source,
            badge: item.badge,
            amount: item.amount,
            date: item.date,
            icon: DATA_SOURCE_ICONS[item.source],
          }))
        );
      } catch {
        if (!cancelled) setDataResults([]);
      } finally {
        if (!cancelled) setSearching(false);
      }
    }, 300);

    return () => {
      cancelled = true;
      if (debounceRef.current) clearTimeout(debounceRef.current);
    };
  }, [query, activeBusinessId]);

  const allResults: SearchResult[] = useMemo(() => {
    if (!query.trim()) return filteredPages;
    return [...filteredPages, ...dataResults];
  }, [query, filteredPages, dataResults]);

  const [selectedIndex, setSelectedIndex] = useState(0);
  const [shouldRender, setShouldRender] = useState(false);
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    if (open) {
      setShouldRender(true);
      const raf = requestAnimationFrame(() => setIsVisible(true));
      return () => cancelAnimationFrame(raf);
    }
    setIsVisible(false);
    const timeout = setTimeout(() => setShouldRender(false), 200);
    return () => clearTimeout(timeout);
  }, [open]);

  // Reset state saat dialog dibuka
  useEffect(() => {
    if (open) {
      setQuery('');
      setSelectedIndex(0);
      setDataResults([]);
      setTimeout(() => inputRef.current?.focus(), 0);
    }
  }, [open]);

  // Reset selected index saat results berubah
  useEffect(() => {
    setSelectedIndex(0);
  }, [allResults.length]);

  const navigate = useCallback(
    (href: string) => {
      onClose();
      router.push(href);
    },
    [onClose, router]
  );

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        setSelectedIndex((i) => (i + 1) % (allResults.length || 1));
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setSelectedIndex((i) => (i - 1 + (allResults.length || 1)) % (allResults.length || 1));
      } else if (e.key === 'Enter' && allResults.length > 0) {
        e.preventDefault();
        const selected = allResults[Math.min(selectedIndex, allResults.length - 1)];
        navigate(selected.href);
      }
    },
    [allResults, selectedIndex, navigate]
  );

  if (!shouldRender) return null;

  const hasPages = filteredPages.length > 0;
  const hasData = dataResults.length > 0;

  return (
    <div className="fixed inset-0 z-[100] flex items-start justify-center pt-[15vh]" onClick={onClose}>
      <div className={`fixed inset-0 bg-black/40 backdrop-blur-sm transition-opacity duration-200 ease-out ${isVisible ? 'opacity-100' : 'opacity-0'}`} />
      <div
        ref={paletteRef}
        role="dialog"
        aria-modal="true"
        aria-label={t.nav.searchPlaceholder}
        tabIndex={-1}
        className={`relative w-full max-w-xl bg-white dark:bg-gray-800 rounded-xl shadow-2xl border border-gray-200 dark:border-gray-700 overflow-hidden transition-all duration-200 ease-out focus:outline-none ${isVisible ? 'opacity-100 scale-100 translate-y-0' : 'opacity-0 scale-95 -translate-y-2'}`}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Search Input */}
        <div className="flex items-center gap-3 px-5 py-3.5 border-b border-gray-200 dark:border-gray-700">
          <Search className="w-5 h-5 text-gray-400 flex-shrink-0" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder={t.nav.searchPlaceholder}
            className="flex-1 bg-transparent text-base text-gray-800 dark:text-gray-200 placeholder-gray-400 outline-none"
          />
          <kbd className="hidden sm:inline-flex items-center px-1.5 py-0.5 text-[10px] font-medium text-gray-600 dark:text-gray-300 bg-gray-100 dark:bg-gray-700 rounded">
            ESC
          </kbd>
        </div>

        {/* Screen-reader live status: umumkan jumlah hasil / status pencarian.
            Visual pengumuman ini disembunyikan (sr-only) — UI visual sudah jelas,
            tapi pengguna screen reader butuh diberi tahu hasil berubah. */}
        <div className="sr-only" role="status" aria-live="polite">
          {searching ? t.nav.searchingData : t.nav.searchResultsCount(allResults.length)}
        </div>

        {/* Results */}
        <div className="max-h-80 overflow-y-auto">
          {allResults.length === 0 && !searching ? (
            <p className="px-5 py-8 text-sm text-gray-400 text-center">{t.nav.notFound}</p>
          ) : (
            <>
              {/* Pages section */}
              {hasPages && (
                <div>
                  {query.trim() && <p className="px-5 pt-3 pb-1 text-xs font-semibold text-gray-400 uppercase tracking-wider">{t.nav.pages}</p>}
                  {filteredPages.map((item, i) => {
                    const Icon = item.icon!;
                    return (
                      <button
                        key={item.href}
                        onClick={() => navigate(item.href)}
                        onMouseEnter={() => setSelectedIndex(i)}
                        className={`flex items-center gap-3 w-full px-5 py-2.5 text-sm transition-colors ${
                          i === selectedIndex
                            ? 'bg-indigo-50 dark:bg-indigo-900/30 text-indigo-500 dark:text-indigo-400'
                            : 'text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700'
                        }`}
                      >
                        <Icon className="w-4 h-4 flex-shrink-0" />
                        <span>{item.label}</span>
                        <span className="ml-auto text-xs text-gray-400">{item.href}</span>
                      </button>
                    );
                  })}
                </div>
              )}

              {/* Transactions section */}
              {hasData && (
                <div>
                  {hasPages && <div className="border-t border-gray-100 dark:border-gray-700 my-1" />}
                  <p className="px-5 pt-3 pb-1 text-xs font-semibold text-gray-400 uppercase tracking-wider">{t.nav.data}</p>
                  {dataResults.map((item, rawIdx) => {
                    const globalIdx = filteredPages.length + rawIdx;
                    const Icon = item.icon ?? Search;
                    const amount = formatSearchAmount(item.amount);
                    return (
                      <button
                        key={item.href + rawIdx}
                        onClick={() => navigate(item.href)}
                        onMouseEnter={() => setSelectedIndex(globalIdx)}
                        className={`flex items-center gap-3 w-full px-5 py-2.5 text-sm transition-colors ${
                          globalIdx === selectedIndex
                            ? 'bg-indigo-50 dark:bg-indigo-900/30 text-indigo-500 dark:text-indigo-400'
                            : 'text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700'
                        }`}
                      >
                        <Icon className="w-4 h-4 text-gray-400 flex-shrink-0" />
                        <div className="flex flex-col items-start min-w-0 flex-1">
                          <span className="truncate w-full text-left">
                            {item.label}
                          </span>
                          {item.sublabel && (
                            <span className="text-xs text-gray-400 truncate w-full text-left">{item.sublabel}</span>
                          )}
                        </div>
                        <div className="ml-auto flex items-center gap-2 flex-shrink-0">
                          {amount && <span className="hidden sm:inline text-xs text-gray-400">{amount}</span>}
                          {item.badge && (
                            <span className={`inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-bold ${CATEGORY_BADGE_CLASSES[item.badge] || 'bg-gray-100 dark:bg-gray-700 text-gray-500 dark:text-gray-400'}`}>
                              {item.badge}
                            </span>
                          )}
                          {item.source && (
                            <span className="hidden sm:inline text-xs text-gray-400">
                              {t.nav.searchSources[item.source]}
                            </span>
                          )}
                        </div>
                      </button>
                    );
                  })}
                </div>
              )}

              {/* Loading indicator */}
              {searching && (
                <div className="px-5 py-3 flex items-center gap-2 text-xs text-gray-400">
                  <div className="w-3 h-3 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin" />
                  {t.nav.searchingData}
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}

function Header({ onMenuClick, onQuickAddClick, isCollapsed }: { onMenuClick: () => void; onQuickAddClick: () => void; isCollapsed: boolean }) {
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

/**
 * Flyout quick-access sub-menu untuk menu hub (Akuntansi, Laporan Keuangan, Analytics).
 * Di-render via portal ke <body> dengan `position: fixed` supaya lolos dari
 * `overflow-hidden`/`overflow-y-auto` milik <aside> & nav container saat sidebar
 * sedang expanded (posisi absolute biasa akan ke-clip di situ).
 */
function SectionFlyout({
  section,
  anchorRect,
  pathname,
  onNavigate,
}: {
  section: NavSection;
  anchorRect: DOMRect;
  pathname: string;
  onNavigate: () => void;
}) {
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  if (!mounted) return null;

  return createPortal(
    <div
      className="fixed bg-gray-800 dark:bg-gray-700 text-white text-xs font-medium rounded-lg whitespace-nowrap z-[70] overflow-hidden shadow-xl"
      style={{ left: anchorRect.right + 8, top: anchorRect.top + anchorRect.height / 2, transform: 'translateY(-50%)' }}
    >
      <Link
        href={section.href}
        onClick={onNavigate}
        className="block px-3 py-1.5 text-[10px] font-semibold uppercase tracking-wider text-gray-300 hover:text-white border-b border-gray-700 dark:border-gray-600 transition-colors"
      >
        {section.label}
      </Link>
      {section.items.map((item) => (
        <Link
          key={item.href}
          href={item.href}
          onClick={onNavigate}
          className={`flex items-center gap-2 px-3 py-2.5 text-sm hover:bg-gray-700 dark:hover:bg-gray-600 transition-colors ${
            pathname === item.href || pathname.startsWith(item.href + '/')
              ? 'text-indigo-400 font-semibold'
              : 'text-gray-100'
          }`}
        >
          {item.label}
        </Link>
      ))}
      <div className="absolute right-full top-5 border-4 border-transparent border-r-gray-800 dark:border-r-gray-700" />
    </div>,
    document.body
  );
}

/**
 * Satu baris menu hub (Akuntansi, Laporan Keuangan, Analytics) di sidebar.
 * Trigger hover di-track lewat ref + state (bukan CSS group-hover) karena
 * flyout-nya di-portal keluar dari <aside> — CSS sibling selector tak lagi
 * berlaku setelah node dipindah ke <body>.
 */
function SidebarHubSection({
  section,
  pathname,
  isCollapsed,
  onNavigate,
}: {
  section: NavSection;
  pathname: string;
  isCollapsed: boolean;
  onNavigate: () => void;
}) {
  const SectionIcon = section.icon;
  const containerRef = useRef<HTMLDivElement>(null);
  const [anchorRect, setAnchorRect] = useState<DOMRect | null>(null);
  const isActive =
    pathname === section.href ||
    pathname.startsWith(section.href + '/') ||
    section.items.some((item) => pathname === item.href || pathname.startsWith(item.href + '/'));

  const handleMouseEnter = useCallback(() => {
    if (containerRef.current) setAnchorRect(containerRef.current.getBoundingClientRect());
  }, []);
  const handleMouseLeave = useCallback(() => setAnchorRect(null), []);

  return (
    <div
      ref={containerRef}
      className="relative"
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
    >
      <Link
        href={section.href}
        onClick={onNavigate}
        className={`flex items-center gap-2.5 w-full px-3 py-2.5 rounded-xl transition-colors ${
          isActive
            ? 'bg-indigo-50 dark:bg-indigo-900/30'
            : 'hover:bg-gray-100 dark:hover:bg-gray-700'
        } ${isCollapsed ? 'justify-center' : ''}`}
      >
        <SectionIcon className={`w-5 h-5 flex-shrink-0 transition-colors ${
          isActive ? 'text-indigo-500 dark:text-indigo-400' : 'text-gray-400 dark:text-gray-500'
        }`} />
        {/* Chevron-right menandai section ini masuk ke halaman hub dulu
            (beda dari menu biasa yang langsung ke tujuannya). */}
        <span className={`items-center justify-between flex-1 overflow-hidden transition-all duration-300 ease-in-out ${isCollapsed ? 'hidden w-0 opacity-0' : 'flex w-auto opacity-100'}`}>
          <span className={`text-xs font-semibold uppercase tracking-wider whitespace-nowrap ${
            isActive ? 'text-indigo-500 dark:text-indigo-400' : 'text-gray-400 dark:text-gray-500'
          }`}>
            {section.label}
          </span>
          <ChevronRight className={`w-4 h-4 flex-shrink-0 transition-colors ${
            isActive ? 'text-indigo-400 dark:text-indigo-400' : anchorRect ? 'text-indigo-400 dark:text-indigo-400' : 'text-gray-300 dark:text-gray-600'
          }`} />
        </span>
      </Link>
      {/* Flyout quick-access sub-menu — muncul saat hover baik collapsed maupun expanded.
          Di-portal ke <body> supaya lolos dari overflow-hidden/overflow-y-auto sidebar. */}
      {anchorRect && (
        <SectionFlyout section={section} anchorRect={anchorRect} pathname={pathname} onNavigate={onNavigate} />
      )}
    </div>
  );
}

/**
 * Kotak shortcut paling bawah sidebar: Leads, Point of Sales/Calendar, lalu
 * Anggota & Kontak. Empat-empatnya pola kotak yang sama (grid 2 kolom), dan
 * kembali jadi baris ikon biasa saat sidebar collapsed.
 *
 * Anggota & Kontak menunjuk ke DUA TAB pada satu halaman yang sama
 * (/businesses/[id]/config?tab=...), jadi highlight aktifnya tak cukup dari
 * pathname — perlu useSearchParams. Karena itu blok ini dipisah jadi komponen
 * sendiri dan dibungkus <Suspense> di Sidebar: tanpa boundary, useSearchParams
 * di dalam layout membatalkan prerender SELURUH halaman dashboard saat build
 * (mayoritas route dashboard masih static ○).
 */
function SidebarQuickBoxes({
  isCollapsed,
  onClose,
  canManage,
}: {
  isCollapsed: boolean;
  onClose: () => void;
  canManage: boolean;
}) {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const { t } = useNavData();
  const { activeBusiness, activeBusinessId, leadCounts } = useBusinessContext();

  // Badge unread lead untuk bisnis yang sedang aktif (sidebar scoped ke 1 bisnis).
  const activeLeadCount = activeBusinessId ? leadCounts.byBusiness[activeBusinessId] ?? 0 : 0;

  const configHref = activeBusinessId ? `/businesses/${activeBusinessId}/config` : null;
  const onConfigPage = configHref !== null && pathname === configHref;
  const configTab = searchParams.get('tab') ?? 'members';

  const startsWith = (href: string) => pathname === href || pathname.startsWith(href + '/');

  const posItem = canManage
    ? getPosNavItem(activeBusiness?.business_type, { ...t.nav, events: t.events.hubTitle }, activeBusiness?.business_sector)
    : null;

  const boxes = [
    {
      // Klik badge Leads (ada unread) → buka lead unread terlama otomatis.
      href: activeLeadCount > 0 ? '/leads?openUnread=1' : '/leads',
      label: t.nav.leads,
      icon: MessagesSquare,
      badge: activeLeadCount,
      isActive: startsWith('/leads'),
    },
    ...(posItem
      ? [{ href: posItem.href, label: posItem.label, icon: posItem.icon, badge: 0, isActive: startsWith(posItem.href) }]
      : []),
    ...(configHref
      ? [
          {
            href: `${configHref}?tab=members`,
            label: t.businessConfig.tabMembers,
            icon: Users,
            badge: 0,
            isActive: onConfigPage && configTab === 'members',
          },
          {
            href: `${configHref}?tab=contacts`,
            label: t.businessConfig.tabContacts,
            icon: Contact,
            badge: 0,
            isActive: onConfigPage && configTab === 'contacts',
          },
        ]
      : []),
  ];

  return (
    <div className="px-2 pt-5 pb-3 space-y-1.5">
      <div className={isCollapsed ? 'space-y-1.5' : 'grid grid-cols-2 gap-1.5'}>
        {boxes.map(({ href, label, icon: Icon, badge, isActive }) => (
          <div key={href} className="relative group">
            <Link
              href={href}
              onClick={onClose}
              className={`flex items-center rounded-xl text-sm font-medium transition-colors
                ${isCollapsed ? 'gap-3 px-3 py-2.5' : 'flex-col gap-1.5 px-2 py-3 text-center border'}
                ${isActive
                  ? 'bg-indigo-50 dark:bg-indigo-900/30 text-indigo-500 dark:text-indigo-400 border-indigo-200 dark:border-indigo-800'
                  : `text-gray-500 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700 hover:text-indigo-500 dark:hover:text-indigo-400 ${!isCollapsed ? 'border-gray-200 dark:border-gray-700' : ''}`
                }`}
            >
              <span className="relative flex-shrink-0">
                <Icon className={`w-5 h-5 ${isActive ? 'text-indigo-500 dark:text-indigo-400' : 'text-gray-400 dark:text-gray-500'}`} />
                {/* Badge count sebagai overlay di ikon (bukan baris ketiga di bawah
                    label) — tanpa ini kotak Leads jadi lebih tinggi dari kotak
                    sebelahnya dan grid 2 kolom timpang. Sama persis dengan pola dot
                    collapsed, cuma tampil angka di layar expanded. */}
                {badge > 0 && (
                  <span
                    className={`absolute -top-1.5 flex items-center justify-center bg-indigo-500 text-white font-bold leading-none rounded-full ring-2 ring-white dark:ring-gray-800 ${
                      isCollapsed
                        ? '-right-1 w-2.5 h-2.5'
                        : '-right-2 min-w-[16px] h-4 px-1 text-[9px]'
                    }`}
                  >
                    {!isCollapsed && (badge > 99 ? '99+' : badge)}
                  </span>
                )}
              </span>
              <span className={`overflow-hidden transition-all duration-300 ease-in-out ${isCollapsed ? 'whitespace-nowrap w-0 opacity-0' : 'w-auto opacity-100 text-xs leading-tight'}`}>
                {label}
              </span>
            </Link>
            {isCollapsed && (
              <div className="absolute left-full top-1/2 -translate-y-1/2 ml-2 bg-gray-800 dark:bg-gray-700 text-white text-xs font-medium rounded-lg px-3 py-2 whitespace-nowrap opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-150 z-[60]">
                {label}
                {badge > 0 && ` (${badge > 99 ? '99+' : badge})`}
                <div className="absolute right-full top-1/2 -translate-y-1/2 border-4 border-transparent border-r-gray-800 dark:border-r-gray-700" />
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

function Sidebar({
  isOpen,
  onClose,
  isCollapsed,
  onToggleCollapse,
  userRole,
  currentTime,
  locale,
}: {
  isOpen: boolean;
  onClose: () => void;
  isCollapsed: boolean;
  onToggleCollapse: () => void;
  userRole: string | null;
  currentTime: Date | null;
  locale: string;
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
          {currentTime && (
            <div className={`flex items-center gap-2 px-2.5 py-2 bg-gray-50 dark:bg-gray-700/50 rounded-lg text-gray-700 dark:text-gray-200 transition-all duration-300 ease-in-out ${isRail ? 'justify-center' : ''}`}>
              <Calendar className="w-4 h-4 text-gray-500 dark:text-gray-400 flex-shrink-0" />
              <div className={`leading-tight overflow-hidden transition-all duration-300 ease-in-out ${isRail ? 'w-0 opacity-0' : 'w-auto opacity-100'}`}>
                {/* Format singkat "Thu, 13 Aug 2026" / "Kam, 13 Agu 2026" — versi
                    panjang tak muat dibaca sekilas di sidebar. Locale Inggris
                    sengaja 'en-GB' (bukan 'en-US') supaya urutannya hari-bulan,
                    bukan "Thu, Aug 13". Jam tetap en-US agar tampil 12 jam. */}
                <p className="text-sm font-semibold text-gray-700 dark:text-gray-200 whitespace-nowrap">
                  {currentTime.toLocaleDateString(locale === 'id' ? 'id-ID' : 'en-GB', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' })}
                </p>
                <p className="text-xs text-gray-500 dark:text-gray-400 whitespace-nowrap">
                  {currentTime.toLocaleTimeString(locale === 'id' ? 'id-ID' : 'en-US', { hour: '2-digit', minute: '2-digit' })}
                </p>
              </div>
            </div>
          )}
          <p className={`text-[10px] text-gray-400 dark:text-gray-500 whitespace-nowrap overflow-hidden transition-all duration-300 ease-in-out mt-2 ${isRail ? 'w-0 opacity-0' : 'w-auto opacity-100'}`}>
            PT Imam Katalis Ventura
          </p>
        </div>
      </aside>
    </>
  );
}

/** Route yang sudah punya form/input sendiri di bawah layar — tanpa FAB "+" mobile. */
const QUICK_FAB_HIDDEN_PREFIXES = ['/transactions/journal-entry', '/agent', '/point-of-sales', '/leads'];

function DashboardLayoutInner({ children }: { children: React.ReactNode }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [quickAddOpen, setQuickAddOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [currentTime, setCurrentTime] = useState<Date | null>(null);
  const { userRole, activeBusinessId, activeBusiness } = useBusinessContext();
  const { locale, t } = useLanguage();
  const { showAIFab } = useUIPreferences();
  const pathname = usePathname();
  const canManageInner = isManagerRole(userRole);

  // Halaman (mis. CTA "Tambah Transaksi" di /transactions) membuka Entri Cepat
  // global lewat event — state modalnya hanya ada di layout ini.
  useEffect(() => {
    const open = () => setQuickAddOpen(true);
    window.addEventListener(OPEN_QUICK_ADD_EVENT, open);
    return () => window.removeEventListener(OPEN_QUICK_ADD_EVENT, open);
  }, []);
  const prefersReducedMotion = useReducedMotion();
  const touchStartX = useRef<number | null>(null);
  const touchStartY = useRef<number | null>(null);

  // Update current time every second
  useEffect(() => {
    setCurrentTime(new Date());
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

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
  }, [sidebarOpen]);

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
        currentTime={currentTime}
        locale={locale}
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
          {children}
        </motion.div>
      </main>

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
