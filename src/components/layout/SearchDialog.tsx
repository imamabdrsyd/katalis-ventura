'use client';

import { useRouter } from 'next/navigation';
import {
  useState,
  useRef,
  useEffect,
  useCallback,
  useMemo,
} from 'react';
import { useBusinessContext } from '@/context/BusinessContext';
import {
  CreditCard,
  Building2,
  Search,
  LucideIcon,
  Settings,
  BookOpen,
  ClipboardCheck,
  Plus,
  UserPlus,
  Target,
  FileText,
  RefreshCw,
  Upload,
  Loader2,
} from 'lucide-react';
import { useDialogA11y } from '@/hooks/useDialogA11y';
import { CATEGORY_BADGE_CLASSES } from '@/lib/categoryColors';
import { isManagerRole } from '@/lib/roles';
import {
  useNavData,
  getPosNavItem,
  isAssetConsoleEnabled,
  getAssetConsoleNavItem,
  type NavLink,
} from '@/lib/navigation';
import { AttachmentsIcon, BusinessIcon, DashboardIcon, LeadsIcon, TransactionsIcon } from '@/lib/navIcons';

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

export function SearchDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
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
    const pages: NavLink[] = [
      { href: '/dashboard', label: t.nav.dashboard, icon: DashboardIcon },
      ...(isAssetConsoleEnabled(activeBusiness?.business_sector)
        ? [getAssetConsoleNavItem(t.nav)]
        : []),
      { href: '/leads', label: t.nav.leads, icon: LeadsIcon },
      { href: '/businesses', label: t.nav.manageBusiness, icon: BusinessIcon },
      // Tidak ada di sidebar (pintunya di halaman Transaksi) — tapi tetap harus
      // bisa ditemukan lewat ⌘K, kalau tidak fitur ini praktis tersembunyi.
      { href: '/transactions/attachments', label: t.attachmentGallery.navLabel, icon: AttachmentsIcon },
      ...navSections.flatMap((s) => s.items),
      { href: '/settings', label: t.nav.settings, icon: Settings },
    ];

    if (canManage) {
      // /invoices & /reconciliation sudah ada via navSections — jangan di-splice lagi
      // (mencegah duplikat key di SearchDialog).
      pages.splice(isAssetConsoleEnabled(activeBusiness?.business_sector) ? 3 : 2, 0,
        getPosNavItem(activeBusiness?.business_type, { ...t.nav, events: t.events.hubTitle }, activeBusiness?.business_sector),
        { href: '/transactions', label: t.nav.transactions, icon: TransactionsIcon },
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
                  <Loader2 className="w-3 h-3 animate-spin text-indigo-500" />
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
