'use client';

import { useState, useMemo, useEffect, useRef, useId, useCallback } from 'react';
import { createPortal } from 'react-dom';
import type { Account, AccountType } from '@/types';
import { Plus } from 'lucide-react';
import { QuickCreateAccountDialog } from '@/components/accounts/QuickCreateAccountDialog';
import { useLanguage } from '@/context/LanguageContext';
import { filterAccountsByMode, type FilterMode } from '@/lib/utils/transactionHelpers';
import { buildAccountTree, type AccountTreeNode } from '@/lib/api/accounts';

interface AccountDropdownProps {
  label: string;
  accounts: Account[];
  value?: string;
  onChange: (accountId: string, accountCode: string) => void;
  placeholder?: string;
  suggestedCode?: string;
  error?: string;
  required?: boolean;
  filterMode?: FilterMode;
  /** Optional sub-filter applied to selectable accounts (children).
   *  Parent accounts matching this filter but having no children will be shown as selectable items. */
  subFilter?: (acc: Account) => boolean;
  /**
   * Bila `businessId` + `onAccountCreated` diisi, pencarian menampilkan opsi
   * "Buat akun …" — user bisa menambah akun tanpa meninggalkan form transaksi.
   * Parent wajib memasukkan akun baru ke state `accounts`-nya di callback ini;
   * dropdown sendiri yang memilihnya lewat `onChange`.
   */
  businessId?: string;
  onAccountCreated?: (account: Account) => void;
  /** Induk default untuk akun baru. Tanpa ini ditebak dari `filterMode`. */
  createDefaultType?: AccountType;
}

const FILTER_MODE_TYPE: Record<NonNullable<FilterMode>, AccountType> = {
  'in-destination': 'ASSET',
  'out-source': 'ASSET',
  'in-source': 'REVENUE',
  'out-destination': 'EXPENSE',
};

/** Tinggi menu saat ruangnya cukup, dan paling pendek saat tidak. */
const MENU_MAX_HEIGHT = 384;
const MENU_MIN_HEIGHT = 200;

export function AccountDropdown({
  label,
  accounts,
  value,
  onChange,
  placeholder = 'Pilih akun',
  suggestedCode,
  error,
  required = false,
  filterMode,
  subFilter,
  businessId,
  onAccountCreated,
  createDefaultType,
}: AccountDropdownProps) {
  const { t } = useLanguage();
  const [searchTerm, setSearchTerm] = useState('');
  const [createName, setCreateName] = useState<string | null>(null);
  const [isOpen, setIsOpen] = useState(false);
  const triggerRef = useRef<HTMLDivElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const instanceId = useId();

  // Portal container — dibuat setelah mount agar berada setelah modal di DOM,
  // sehingga dropdown bisa "keluar" dari overflow modal/tabel.
  const portalRef = useRef<HTMLDivElement | null>(null);
  const [portalReady, setPortalReady] = useState(false);
  const [menuPosition, setMenuPosition] = useState({ top: 0, left: 0, width: 0, maxHeight: MENU_MAX_HEIGHT });

  useEffect(() => {
    const el = document.createElement('div');
    el.setAttribute('data-account-dropdown-portal', '');
    document.body.appendChild(el);
    portalRef.current = el;
    setPortalReady(true);
    return () => el.remove();
  }, []);

  const updatePosition = useCallback(() => {
    if (!triggerRef.current) return;
    const rect = triggerRef.current.getBoundingClientRect();
    const top = rect.bottom + 4;
    // visualViewport = bagian layar yang tidak tertutup papan ketik di HP.
    const view = window.visualViewport;
    const room = (view ? view.offsetTop + view.height : window.innerHeight) - top - 8;
    setMenuPosition({
      top,
      left: rect.left,
      width: rect.width,
      maxHeight: Math.min(MENU_MAX_HEIGHT, Math.max(MENU_MIN_HEIGHT, room)),
    });
  }, []);

  // Reposisi saat scroll/resize selama dropdown terbuka (fixed positioning tidak ikut scroll).
  useEffect(() => {
    if (!isOpen) return;
    updatePosition();
    const onScroll = () => updatePosition();
    window.addEventListener('scroll', onScroll, true);
    window.addEventListener('resize', onScroll);
    window.visualViewport?.addEventListener('resize', onScroll);
    return () => {
      window.removeEventListener('scroll', onScroll, true);
      window.removeEventListener('resize', onScroll);
      window.visualViewport?.removeEventListener('resize', onScroll);
    };
  }, [isOpen, updatePosition]);

  // Tutup saat klik di luar (cek trigger DAN menu portal), DAN saat instance lain terbuka.
  useEffect(() => {
    const handleMouseDown = (e: MouseEvent) => {
      if (!isOpen) return;
      const target = e.target as Node;
      const inTrigger = triggerRef.current?.contains(target);
      const inMenu = menuRef.current?.contains(target);
      if (!inTrigger && !inMenu) {
        setIsOpen(false);
        setSearchTerm('');
      }
    };
    const handleOtherOpen = (e: Event) => {
      if ((e as CustomEvent).detail !== instanceId) {
        setIsOpen(false);
        setSearchTerm('');
      }
    };
    document.addEventListener('mousedown', handleMouseDown);
    document.addEventListener('account-dropdown-open', handleOtherOpen);
    return () => {
      document.removeEventListener('mousedown', handleMouseDown);
      document.removeEventListener('account-dropdown-open', handleOtherOpen);
    };
  }, [isOpen, instanceId]);

  const openDropdown = () => {
    // Menu selalu terbuka ke bawah, dan di layar sentuh papan ketik menutup separuh
    // layar. Isiannya digulir ke atas dulu, supaya menunya tidak terbuka di luar layar.
    if (window.matchMedia('(pointer: coarse)').matches) {
      triggerRef.current?.scrollIntoView({ block: 'start', behavior: 'instant' });
    }
    updatePosition();
    setIsOpen(true);
    setSearchTerm('');
    document.dispatchEvent(new CustomEvent('account-dropdown-open', { detail: instanceId }));
  };

  // Apply filtering based on mode
  const filteredAccounts = useMemo(() => {
    return filterAccountsByMode(accounts, filterMode || null);
  }, [accounts, filterMode]);

  // Build tree for hierarchical display
  const accountTree = useMemo(() => {
    return buildAccountTree(filteredAccounts);
  }, [filteredAccounts]);

  // When subFilter is provided, parent accounts that match but have no matching
  // children should be promoted to selectable "leaf" items under a synthetic group.
  // This handles cases like "1400 - Piutang Talangan" which is a parent with no sub-accounts yet.
  const { displayTree, promotedParents } = useMemo(() => {
    if (!subFilter) return { displayTree: accountTree, promotedParents: [] as AccountTreeNode[] };

    const promoted: AccountTreeNode[] = [];
    const filtered = accountTree
      .map(parent => {
        const matchingChildren = parent.children.filter(child => subFilter(child));
        if (matchingChildren.length > 0) {
          return { ...parent, children: matchingChildren };
        }
        // Parent itself matches but has no matching children → promote to selectable
        if (subFilter(parent)) {
          promoted.push(parent);
        }
        return null;
      })
      .filter((n): n is AccountTreeNode => n !== null);

    return { displayTree: filtered, promotedParents: promoted };
  }, [accountTree, subFilter]);

  // Filter accounts based on search
  const filteredTree = useMemo(() => {
    const query = searchTerm.trim().toLowerCase();

    const filterNodes = (nodes: AccountTreeNode[]) => {
      if (!query) return nodes;
      return nodes
        .map(parent => ({
          ...parent,
          children: parent.children.filter(
            child =>
              child.account_code.toLowerCase().includes(query) ||
              child.account_name.toLowerCase().includes(query) ||
              child.description?.toLowerCase().includes(query)
          ),
        }))
        .filter(parent => parent.children.length > 0);
    };

    const mainFiltered = filterNodes(displayTree);

    // Also filter promoted parents by search
    const promotedFiltered = !query
      ? promotedParents
      : promotedParents.filter(
          p =>
            p.account_code.toLowerCase().includes(query) ||
            p.account_name.toLowerCase().includes(query) ||
            p.description?.toLowerCase().includes(query)
        );

    return { tree: mainFiltered, promoted: promotedFiltered };
  }, [displayTree, promotedParents, searchTerm]);

  // Get selected account
  const selectedAccount = accounts.find(acc => acc.id === value);

  // Get suggested account
  const suggestedAccount = suggestedCode
    ? accounts.find(acc => acc.account_code === suggestedCode)
    : undefined;

  const handleSelectAccount = (account: Account | AccountTreeNode) => {
    onChange(account.id, account.account_code);
    setIsOpen(false);
    setSearchTerm('');
  };

  const canCreate = !!businessId && !!onAccountCreated;
  const trimmedSearch = searchTerm.trim();
  const showCreateOption =
    canCreate &&
    trimmedSearch.length >= 2 &&
    !accounts.some((acc) => acc.account_name.toLowerCase() === trimmedSearch.toLowerCase());

  const startCreate = () => {
    setCreateName(trimmedSearch);
    setIsOpen(false);
    setSearchTerm('');
  };

  const handleCreated = (account: Account) => {
    onAccountCreated?.(account);
    onChange(account.id, account.account_code);
  };

  // Dua varian render:
  // - label terisi  → field form gaya Material underline + floating label
  //   (label duduk di dalam field saat kosong, mengambang saat terpilih/terbuka)
  // - label ""      → cell tabel kompak, tetap boxed `.input` (dense journal editor)
  const isCompact = !label;
  const floated = !!selectedAccount || isOpen;
  const errorId = `${instanceId}-error`;
  const menuId = `${instanceId}-menu`;

  return (
    <div className="relative">
      {/* Selected value or placeholder */}
      <div ref={triggerRef} className="relative scroll-mt-[calc(4.5rem+var(--safe-area-top))]">
        {isCompact ? (
          <button
            type="button"
            onClick={() => isOpen ? setIsOpen(false) : openDropdown()}
            role="combobox"
            aria-haspopup="listbox"
            aria-expanded={isOpen}
            aria-controls={menuId}
            aria-invalid={error ? true : undefined}
            aria-describedby={error ? errorId : undefined}
            className={`input w-full text-left flex justify-between items-center ${error ? 'border-red-500 dark:border-red-400' : ''}`}
          >
            <span className={selectedAccount ? '' : 'text-gray-400 dark:text-gray-500'}>
              {selectedAccount
                ? `${selectedAccount.account_code} - ${selectedAccount.account_name}`
                : placeholder}
            </span>
            <svg
              className={`w-5 h-5 transition-transform ${isOpen ? 'rotate-180' : ''}`}
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
            </svg>
          </button>
        ) : (
          <>
            <button
              type="button"
              onClick={() => isOpen ? setIsOpen(false) : openDropdown()}
              role="combobox"
              aria-haspopup="listbox"
              aria-expanded={isOpen}
              aria-controls={menuId}
              aria-invalid={error ? true : undefined}
              aria-describedby={error ? errorId : undefined}
              className={`input-underline pt-5 text-left flex justify-between items-center ${
                isOpen ? '!border-primary-500' : ''
              } ${error ? '!border-red-500 dark:!border-red-400' : ''}`}
            >
              {/* &nbsp; menjaga tinggi baris saat belum ada pilihan */}
              <span className="truncate">
                {selectedAccount
                  ? `${selectedAccount.account_code} - ${selectedAccount.account_name}`
                  : ' '}
              </span>
              <svg
                className={`w-4 h-4 flex-shrink-0 transition-transform ${isOpen ? 'rotate-180 text-primary-500' : 'text-gray-400 dark:text-gray-500'}`}
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
              </svg>
            </button>
            <span
              className={`pointer-events-none absolute left-0 origin-[0] transition-all duration-200 ${
                floated
                  ? `top-0 scale-75 ${isOpen ? 'text-primary-500' : 'text-gray-500 dark:text-gray-400'}`
                  : 'top-5 scale-100 text-gray-400 dark:text-gray-500'
              }`}
            >
              {label} {required && '*'}
            </span>
          </>
        )}
      </div>

      {/* Suggestion hint */}
      {!selectedAccount && suggestedAccount && (
        <p className="text-xs text-blue-600 dark:text-blue-400 mt-1">
          Saran: {suggestedAccount.account_code} - {suggestedAccount.account_name}
        </p>
      )}

      {/* Error message */}
      {error && <p id={errorId} className="text-sm text-red-500 dark:text-red-400 mt-1">{error}</p>}

      {/* Dropdown menu — di-render via portal supaya keluar dari overflow modal/tabel */}
      {isOpen && portalReady && portalRef.current && createPortal(
        <div
          ref={menuRef}
          id={menuId}
          className="fixed bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-lg shadow-xl flex flex-col overflow-hidden"
          style={{
            zIndex: 100000,
            top: menuPosition.top,
            left: menuPosition.left,
            width: menuPosition.width,
            maxHeight: menuPosition.maxHeight,
          }}
        >
          {/* Search input */}
          <div className="flex-shrink-0 p-2 border-b border-gray-200 dark:border-gray-700">
            <input
              type="text"
              placeholder={t.quickForm.searchAccountPlaceholder}
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-gray-300 dark:border-gray-600 rounded bg-white dark:bg-gray-700 focus:ring-2 focus:ring-blue-500 dark:focus:ring-blue-400"
              autoFocus
              onClick={(e) => e.stopPropagation()}
            />
          </div>

          {/* Accounts list - hierarchical */}
          <div className="min-h-0 overflow-y-auto max-h-80">
            {/* Promoted parents (parent accounts with no sub-accounts that match subFilter) */}
            {filteredTree.promoted.map(parent => {
              const isSelected = parent.id === value;
              return (
                <button
                  key={parent.id}
                  type="button"
                  onClick={() => handleSelectAccount(parent)}
                  className={`w-full text-left px-3 py-2.5 hover:bg-gray-100 dark:hover:bg-gray-700 ${
                    isSelected ? 'bg-blue-100 dark:bg-blue-900/30' : ''
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-sm font-semibold text-gray-700 dark:text-gray-200">
                      {parent.account_code}
                    </span>
                    <span className="text-sm text-gray-900 dark:text-gray-100">
                      {parent.account_name}
                    </span>
                  </div>
                  {parent.description && (
                    <div className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
                      {parent.description}
                    </div>
                  )}
                </button>
              );
            })}

            {/* Tree: parent headers with selectable children */}
            {filteredTree.tree.map(parent => (
              <div key={parent.id}>
                {/* Parent group header */}
                <div className="px-3 py-2 bg-gray-100 dark:bg-gray-700 text-xs font-semibold text-gray-600 dark:text-gray-300 uppercase tracking-wide">
                  {parent.account_code} - {parent.account_name}
                </div>

                {/* Sub-accounts */}
                {parent.children.map(child => {
                  const isSuggested = child.account_code === suggestedCode;
                  const isSelected = child.id === value;

                  return (
                    <button
                      key={child.id}
                      type="button"
                      onClick={() => handleSelectAccount(child)}
                      className={`w-full text-left px-3 py-2 hover:bg-gray-100 dark:hover:bg-gray-700 ${
                        isSelected
                          ? 'bg-blue-100 dark:bg-blue-900/30'
                          : isSuggested
                          ? 'bg-blue-50 dark:bg-blue-900/20'
                          : ''
                      }`}
                    >
                      <div className="flex items-start justify-between">
                        <div className="flex-1 pl-3">
                          <div className="flex items-center gap-2">
                            <span className="text-gray-300 dark:text-gray-600">|--</span>
                            <span className="font-mono text-sm font-semibold text-gray-700 dark:text-gray-200">
                              {child.account_code}
                            </span>
                            {isSuggested && (
                              <span className="text-xs px-2 py-0.5 bg-blue-100 dark:bg-blue-900 text-blue-700 dark:text-blue-300 rounded">
                                Saran
                              </span>
                            )}
                          </div>
                          <div className="text-sm text-gray-900 dark:text-gray-100 pl-7">
                            {child.account_name}
                          </div>
                          {child.description && (
                            <div className="text-xs text-gray-500 dark:text-gray-400 mt-0.5 pl-7">
                              {child.description}
                            </div>
                          )}
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            ))}

            {/* No results */}
            {filteredTree.tree.length === 0 && filteredTree.promoted.length === 0 && (
              <div className="px-3 py-4 text-center text-gray-500 dark:text-gray-400 text-sm">
                {t.quickForm.noMatchingAccounts}
              </div>
            )}
          </div>

          {showCreateOption && (
            <button
              type="button"
              onClick={startCreate}
              className="w-full flex flex-shrink-0 items-center gap-2 px-3 py-3 min-h-[44px] text-left text-sm font-medium text-primary-600 dark:text-primary-400 border-t border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700/60"
            >
              <Plus className="w-4 h-4 flex-shrink-0" aria-hidden="true" />
              <span className="truncate">
                {t.accounts.quickCreateOption.replace('{name}', trimmedSearch)}
              </span>
            </button>
          )}
        </div>,
        portalRef.current
      )}

      {canCreate && (
        <QuickCreateAccountDialog
          isOpen={createName !== null}
          onClose={() => setCreateName(null)}
          businessId={businessId!}
          accounts={accounts}
          initialName={createName ?? undefined}
          defaultType={createDefaultType ?? (filterMode ? FILTER_MODE_TYPE[filterMode] : undefined)}
          onCreated={handleCreated}
        />
      )}
    </div>
  );
}
