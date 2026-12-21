'use client';

import { Fragment, useState, useRef, useEffect, useCallback, type CSSProperties, type MouseEvent as ReactMouseEvent, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { ClipboardList, Pencil, Trash2, ListChecks, ArrowDownLeft, ArrowUpRight, ArrowLeftRight, Lock, TextSearch, Search, X, CalendarSearch, Eye, FileText, SlidersHorizontal } from 'lucide-react';
import { ContactTypeIcon, CONTACT_TYPE_LABELS } from '@/components/ui/ContactTypeIcon';
import { useLanguage } from '@/context/LanguageContext';
import { ListSkeleton } from '@/components/ui/PageSkeleton';
import { EmptyState } from '@/components/ui/EmptyState';
import type { Translations } from '@/lib/i18n';
import type { Transaction, TransactionCategory, Contact } from '@/types';
import type { TransactionView } from '@/hooks/useTransactionView';
import { RowBadges, amountToneClass } from './RowBadges';
import { TIMELINE_WIDTH, TransactionTimeline } from './TransactionTimeline';
import { isCashAccount } from '@/lib/accounting/classification';
import { CATEGORY_DOT_CLASSES } from '@/lib/categoryColors';
import { formatCurrency, formatDateShort } from '@/lib/utils';

interface TransactionListProps {
  transactions: Transaction[];
  loading: boolean;
  onRowClick?: (transaction: Transaction) => void;
  onEdit?: (transaction: Transaction) => void;
  onDelete?: (transaction: Transaction) => void;
  selectMode?: boolean;
  selectedIds?: Set<string>;
  onToggleSelect?: (id: string) => void;
  /** Dikirimi id baris yang TAMPIL di sini. Pemanggil bisa punya baris lain yang
      sedang disembunyikan filter, dan itu tidak boleh ikut terpilih. */
  onSelectAll?: (ids: string[]) => void;
  /** IDs of transactions already linked to an invoice — for the INV badge. */
  invoicedTransactionIds?: Set<string>;
  highlightAfter?: string | null;
  highlightIds?: Set<string>;
  /** IDs transaksi yang baru disimpan/diedit — baris di-highlight animasi + scroll into view. */
  savedHighlightIds?: Set<string>;
  categoryFilter?: '' | TransactionCategory | 'SETTLE' | 'STOCK';
  onCategoryFilterChange?: (category: '' | TransactionCategory | 'SETTLE' | 'STOCK') => void;
  contactFilter?: string;
  onContactFilterChange?: (contact: string) => void;
  descriptionSearch?: string;
  onDescriptionSearchChange?: (keyword: string) => void;
  dateRange?: { start: string; end: string };
  onDateRangeChange?: (range: { start: string; end: string }) => void;
  onEnterSelectMode?: (id?: string) => void;
  closedUntilDate?: string | null;
  rowOffset?: number;
  contacts?: Contact[];
  hasActiveFilters?: boolean;
  onResetFilters?: () => void;
  /** Kelas wadah scroll tabel (md+), mis. batas tinggi. Wadah scroll vertikal
      harus elemen ini — bukan pembungkus di pemanggil — supaya header kolom
      yang sticky benar-benar menempel. */
  scrollClassName?: string;
  /** Dipanggil saat tabel (md+) mulai di-scroll / kembali ke paling atas. */
  onScrolledChange?: (scrolled: boolean) => void;
  /** 'timeline' = baris yang sama disusun per hari di garis waktu. Filter, mode
      pilih, menu klik kanan, dan highlight dipakai bersama kedua tampilan.
      Kirim SEMUA transaksi yang cocok filter, bukan satu halaman. */
  view?: TransactionView;
  /** Tombol ganti tampilan untuk HP. Di md+ pemanggil menaruhnya di baris tab. */
  viewToggle?: ReactNode;
  /** Timeline: daftar tanpa filter, untuk mencari tanggal pelunasan. */
  allTransactions?: Transaction[];
  /** Timeline: tandai jeda panjang tanpa transaksi (hanya untuk daftar tanpa filter). */
  showEmptyDays?: boolean;
  /** Timeline: pilih/lepas sekelompok baris, mis. satu bulan. */
  onSelectMany?: (ids: string[], selected: boolean) => void;
  /** Timeline: penanda filter aktif. Berubah = daftar baru, mulai lagi dari atas. */
  resetKey?: string;
}

// Ambang scroll (px) untuk onScrolledChange. Titik masuk & keluar sengaja beda,
// dan daftar yang nyaris muat diabaikan: pemanggil boleh meninggikan wadah saat
// scrolled, dan tanpa jarak ini wadah yang meninggi menghabiskan sisa scroll →
// scrollTop balik ke 0 → status berkedip bolak-balik.
const SCROLLED_ENTER = 24;
const SCROLLED_EXIT = 4;
const SCROLLED_MIN_RANGE = 96;

const CATEGORIES: TransactionCategory[] = ['EARN', 'OPEX', 'VAR', 'CAPEX', 'TAX', 'FIN'];

// Lebar kolom (px) yang bisa di-drag-resize dari header.
// Kolom Description tidak ada di sini — tetap fleksibel menyerap sisa ruang tabel.
const COLUMN_CONFIG = {
  no: { default: 40, min: 32, max: 80 },
  category: { default: 112, min: 72, max: 240 },
  contact: { default: 144, min: 80, max: 360 },
  date: { default: 96, min: 64, max: 200 },
  amount: { default: 128, min: 88, max: 260 },
  cashflow: { default: 128, min: 80, max: 320 },
} as const;

type ResizableColumn = keyof typeof COLUMN_CONFIG;

const RESIZABLE_COLUMNS = Object.keys(COLUMN_CONFIG) as ResizableColumn[];

const DEFAULT_COL_WIDTHS = Object.fromEntries(
  RESIZABLE_COLUMNS.map((col) => [col, COLUMN_CONFIG[col].default])
) as Record<ResizableColumn, number>;

const COL_WIDTHS_STORAGE_KEY = 'katalis_txlist_col_widths';

function clampColumnWidth(col: ResizableColumn, width: number) {
  return Math.min(COLUMN_CONFIG[col].max, Math.max(COLUMN_CONFIG[col].min, width));
}

// Pegangan drag di tepi kanan header — garis indikator muncul saat hover/drag.
function ColumnResizeHandle({
  active,
  onPointerDown,
  onDoubleClick,
}: {
  active: boolean;
  onPointerDown: (e: React.PointerEvent<HTMLDivElement>) => void;
  onDoubleClick: () => void;
}) {
  const { t } = useLanguage();
  return (
    <div
      onPointerDown={onPointerDown}
      onDoubleClick={onDoubleClick}
      onClick={(e) => e.stopPropagation()}
      className="group/resize absolute top-0 -right-1 z-20 flex h-full w-2 cursor-col-resize touch-none select-none items-center justify-center"
      title={t.transactions.columnResizeHint}
    >
      <div
        className={`h-full w-0.5 rounded-full transition-colors ${
          active
            ? 'bg-primary-400 dark:bg-primary-500'
            : 'bg-transparent group-hover/resize:bg-primary-300 dark:group-hover/resize:bg-primary-600'
        }`}
      />
    </div>
  );
}

function getMonthKey(date: string) {
  const d = new Date(date);
  return `${d.getFullYear()}-${d.getMonth()}`;
}


// Kolom Kontak selalu tampilkan inputan kontak (transaction.name) untuk semua kategori
function getRowSubject(transaction: Transaction): string {
  return transaction.name;
}

function DescriptionCell({
  text,
  catalogName,
  hasAttachment,
}: {
  text: string;
  /** Nama item katalog yang ter-link (meta.catalog_item) — tampil sebagai chip */
  catalogName?: string;
  /** Transaksi punya lampiran dokumen sumber → tampilkan icon dokumen */
  hasAttachment?: boolean;
}) {
  const { t } = useLanguage();
  const ref = useRef<HTMLSpanElement>(null);
  const [isOverflowing, setIsOverflowing] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (el) setIsOverflowing(el.scrollHeight > el.clientHeight + 1);
  }, [text, catalogName, hasAttachment]);

  return (
    <div className="relative group">
      <span ref={ref} className="line-clamp-2 cursor-default">
        {catalogName && (
          <span className="inline-flex items-center max-w-full px-2 py-0.5 mr-1.5 rounded-full text-xs font-medium bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300 align-middle">
            <span className="truncate">{catalogName}</span>
          </span>
        )}
        {hasAttachment && (
          <FileText
            className="inline-block w-3.5 h-3.5 mr-1.5 text-gray-400 dark:text-gray-500 align-middle flex-shrink-0"
            aria-label={t.transactions.hasAttachment}
          />
        )}
        {text}
      </span>
      {isOverflowing && (
        <div className="absolute left-0 bottom-full mb-2 z-50 hidden group-hover:block w-64 bg-gray-900 dark:bg-gray-800 text-white text-xs rounded-lg p-3 shadow-xl pointer-events-none">
          {text}
        </div>
      )}
    </div>
  );
}

// Cash flow display for a multi-line journal: surface the most relevant account
// with the right direction, mirroring how double-entry rows display.
//
//   1. Exactly one cash/bank account  → show it, direction by debit/credit.
//   2. No cash account (pure accrual)  → show the largest debit account
//      (e.g. "Piutang Usaha" for marketplace payouts held by the platform),
//      direction by transaction category (EARN = in, otherwise = out).
//
// Returns null only when neither applies (e.g. multiple cash accounts) so the
// caller can fall back to the generic "Multi-line journal" label.
function getMultiLineCashDisplay(
  transaction: Transaction,
  t: Translations
): { accountName: string; isInflow: boolean; tooltip: string } | null {
  const lines = transaction.journal_lines ?? [];
  const cashLines = lines.filter(l => isCashAccount(l.account));

  // Case 1: single cash account — direction follows actual cash movement
  if (cashLines.length === 1) {
    const cash = cashLines[0];
    const accountName = cash.account?.account_name || t.transactions.unknownAccount;
    const isInflow = cash.debit_amount > 0; // cash debited → money in
    return {
      accountName,
      isInflow,
      tooltip: (isInflow ? t.transactions.inToAccount : t.transactions.outFromAccount).replace('{name}', accountName),
    };
  }

  // Case 2: no cash account (accrual) — surface the largest debit account
  if (cashLines.length === 0) {
    const debitLines = lines.filter(l => l.debit_amount > 0 && l.account);
    if (debitLines.length === 0) return null;
    const largest = debitLines.reduce((max, l) =>
      l.debit_amount > max.debit_amount ? l : max
    );
    const accountName = largest.account?.account_name || t.transactions.unknownAccount;
    const isInflow = transaction.category === 'EARN';
    return {
      accountName,
      isInflow,
      tooltip: (isInflow ? t.transactions.inToAccount : t.transactions.outFromAccount).replace('{name}', accountName),
    };
  }

  // Case 3: multiple cash accounts — ambiguous, let caller fall back
  return null;
}

// Helper function to format account display based on transaction type
function getAccountDisplay(transaction: Transaction, t: Translations): { accountName: string; isInflow: boolean; tooltip: string } {
  const isInflow = transaction.category === 'EARN';

  // For double-entry transactions
  if (transaction.is_double_entry && (transaction.debit_account || transaction.credit_account)) {
    if (isInflow) {
      const accountName = transaction.debit_account?.account_name || t.transactions.unknownAccount;
      return { accountName, isInflow, tooltip: t.transactions.inToAccount.replace('{name}', accountName) };
    } else {
      const accountName = transaction.credit_account?.account_name || t.transactions.unknownAccount;
      return { accountName, isInflow, tooltip: t.transactions.outFromAccount.replace('{name}', accountName) };
    }
  }

  // For legacy transactions
  const accountName = transaction.account || t.transactions.unknownAccount;
  if (isInflow) {
    return { accountName, isInflow, tooltip: t.transactions.inToAccount.replace('{name}', accountName) };
  } else {
    return { accountName, isInflow, tooltip: t.transactions.outFromAccount.replace('{name}', accountName) };
  }
}

// Helper function to find the saved contact matching a subject name
function findSubjectContact(subject: string, contacts: Contact[]): Contact | undefined {
  return contacts.find(c => c.name.toLowerCase() === subject.toLowerCase());
}

// Helper function to get transaction contact name for contact matching
function getTransactionContactName(transaction: Transaction): string {
  // Always check transaction.name for contact matching (this is where customer/vendor name is stored)
  return transaction.name;
}

export function TransactionList({
  transactions,
  loading,
  onRowClick,
  onEdit,
  onDelete,
  selectMode,
  selectedIds,
  invoicedTransactionIds,
  onToggleSelect,
  onSelectAll,
  highlightAfter,
  highlightIds,
  savedHighlightIds,
  categoryFilter,
  onCategoryFilterChange,
  contactFilter,
  onContactFilterChange,
  descriptionSearch = '',
  onDescriptionSearchChange,
  dateRange,
  onDateRangeChange,
  onEnterSelectMode,
  closedUntilDate,
  rowOffset = 0,
  contacts = [],
  hasActiveFilters = false,
  onResetFilters,
  scrollClassName = '',
  onScrolledChange,
  view = 'list',
  viewToggle,
  allTransactions = transactions,
  showEmptyDays = false,
  onSelectMany,
  resetKey = '',
}: TransactionListProps) {
  const { t } = useLanguage();
  const CATEGORY_I18N_LABELS: Record<string, string> = {
    EARN: t.dashboard.earnings,
    OPEX: t.dashboard.opex,
    VAR: t.dashboard.variable,
    CAPEX: t.dashboard.capex,
    TAX: t.dashboard.taxes,
    FIN: t.dashboard.financing,
    STOCK: t.transactions.filterStock,
    SETTLE: t.arAp.settlementBadge,
  };
  const showActions = (onEdit || onDelete) && !selectMode;
  const allSelected = selectMode && transactions.length > 0 && transactions.every((t) => selectedIds?.has(t.id));
  const tableColumnCount = 7 + (selectMode ? 1 : 0);
  const activeDescriptionSearch = descriptionSearch.trim();
  const isTimeline = view === 'timeline';

  // Scroll ke baris yang baru disimpan begitu barisnya muncul di list
  // (refetch async — tunggu transactions ter-update, bukan hanya savedHighlightIds).
  useEffect(() => {
    if (!savedHighlightIds || savedHighlightIds.size === 0) return;
    const targetId = transactions.find((tx) => savedHighlightIds.has(tx.id))?.id;
    if (!targetId) return;
    // Baris tabel dan kartu HP memakai atribut yang sama — ambil yang benar-benar
    // terlihat (yang satunya di-display:none oleh breakpoint).
    const candidates = Array.from(document.querySelectorAll<HTMLElement>(`[data-tx-id="${targetId}"]`));
    const row = candidates.find((el) => el.offsetParent !== null) ?? candidates[0];
    row?.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  }, [savedHighlightIds, transactions]);

  // ── Penanda bulan saat scroll ──
  // Pill kecil di tepi atas area list yang menyebut bulan dari baris teratas
  // yang sedang terlihat. Muncul hanya selama di-scroll, memudar setelah
  // berhenti. Yang di-scroll berbeda per breakpoint — di md+ wadah max-h milik
  // halaman, di HP dokumennya — jadi wadahnya dicari dari DOM (ancestor
  // terdekat yang benar-benar bisa scroll vertikal), bukan di-hardcode.
  const mobileListRef = useRef<HTMLDivElement>(null);
  const desktopListRef = useRef<HTMLDivElement>(null);
  const desktopScrollRef = useRef<HTMLDivElement>(null);
  // null = belum pernah lapor, supaya instance baru (pindah tab) selalu
  // menyamakan status pemanggil dengan posisinya sendiri.
  const scrolledRef = useRef<boolean | null>(null);

  // Dievaluasi ulang tiap data berubah: wadah di-mount ulang setelah loading,
  // dan itu tidak memicu event scroll.
  useEffect(() => {
    const el = desktopScrollRef.current;
    if (!el || !onScrolledChange) return;
    const evaluate = () => {
      const next = scrolledRef.current
        ? el.scrollTop > SCROLLED_EXIT
        : el.scrollTop > SCROLLED_ENTER && el.scrollHeight - el.clientHeight > SCROLLED_MIN_RANGE;
      if (next === scrolledRef.current) return;
      scrolledRef.current = next;
      onScrolledChange(next);
    };
    evaluate();
    el.addEventListener('scroll', evaluate, { passive: true });
    return () => el.removeEventListener('scroll', evaluate);
  }, [loading, transactions, view, onScrolledChange]);

  // Timeline menyaring di tempat (tanpa ganti halaman), jadi posisi gulir lama
  // akan mendarat di tengah hasil baru.
  useEffect(() => {
    if (isTimeline) desktopScrollRef.current?.scrollTo({ top: 0 });
  }, [isTimeline, resetKey]);

  const [scrollMonth, setScrollMonth] = useState<{ label: string; top: number; left: number } | null>(null);
  const [scrollMonthVisible, setScrollMonthVisible] = useState(false);
  const monthNamesRef = useRef(t.dashboard.months);
  monthNamesRef.current = t.dashboard.months;

  useEffect(() => {
    const lastTops = new WeakMap<object, number>();
    let frame = 0;
    let hideTimer: ReturnType<typeof setTimeout> | undefined;

    // Kartu HP dan tabel desktop dirender bersamaan; yang lain display:none.
    const visibleRoot = () =>
      [mobileListRef.current, desktopListRef.current].find((el) => el && el.offsetParent !== null) ?? null;

    const scrollsVertically = (el: Element) => el.scrollHeight - el.clientHeight >= 1;

    // Wadah terdekat yang memotong list secara vertikal (null = dokumen).
    const findClipAncestor = (root: Element) => {
      for (let el = root.parentElement; el && el !== document.body; el = el.parentElement) {
        const { overflowY } = getComputedStyle(el);
        if ((overflowY === 'auto' || overflowY === 'scroll') && scrollsVertically(el)) return el;
      }
      return null;
    };

    const update = () => {
      frame = 0;
      const root = visibleRoot();
      if (!root) return;
      // Header dashboard fixed — padding-top <main> = tingginya (termasuk safe area).
      const main = document.getElementById('main-content');
      const headerBottom = main ? parseFloat(getComputedStyle(main).paddingTop) || 0 : 0;
      const scrollerRect = findClipAncestor(root)?.getBoundingClientRect();
      const edge = Math.max(scrollerRect?.top ?? 0, headerBottom);
      const rootRect = root.getBoundingClientRect();
      // List belum sampai ke tepi atas, atau sudah lewat seluruhnya.
      if (rootRect.top >= edge || rootRect.bottom <= edge + 24) {
        setScrollMonthVisible(false);
        return;
      }
      const rows = root.querySelectorAll<HTMLElement>('[data-tx-date]');
      if (rows.length === 0) return;
      // Baris urut vertikal di DOM → binary search baris pertama yang belum lewat tepi atas.
      let lo = 0;
      let hi = rows.length - 1;
      // Header kolom yang sticky menutupi bagian atas wadah tabel.
      const stickyHead = scrollerRect ? root.querySelector('thead') : null;
      const rowEdge = edge + (stickyHead?.getBoundingClientRect().height ?? 0);
      while (lo < hi) {
        const mid = (lo + hi) >> 1;
        if (rows[mid].getBoundingClientRect().bottom <= rowEdge) lo = mid + 1;
        else hi = mid;
      }
      // Parse string langsung (bukan new Date) supaya tidak bergeser zona waktu.
      const match = /^(\d{4})-(\d{2})/.exec(rows[lo].dataset.txDate ?? '');
      if (!match) return;
      const label = `${monthNamesRef.current[Number(match[2]) - 1] ?? ''} ${match[1]}`;
      const box = scrollerRect ?? rootRect;
      const top = Math.round(rowEdge + 12);
      const left = Math.round(box.left + box.width / 2);
      setScrollMonth((prev) =>
        prev && prev.label === label && prev.top === top && prev.left === left ? prev : { label, top, left },
      );
      setScrollMonthVisible(true);
      clearTimeout(hideTimer);
      hideTimer = setTimeout(() => setScrollMonthVisible(false), 900);
    };

    const onScroll = (e: Event) => {
      const target = e.target;
      let top: number;
      if (target === document) {
        top = window.scrollY;
      } else if (target instanceof Element) {
        const root = visibleRoot();
        // Abaikan scroll dropdown/menu lain dan wadah yang cuma geser menyamping
        // (pembungkus overflow-x-auto tabel ini sendiri).
        if (!root || !target.contains(root) || !scrollsVertically(target)) return;
        top = target.scrollTop;
      } else {
        return;
      }
      const prevTop = lastTops.get(target);
      lastTops.set(target, top);
      if (prevTop === top) return; // geser horizontal
      if (!frame) frame = requestAnimationFrame(update);
    };

    window.addEventListener('scroll', onScroll, { capture: true, passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll, { capture: true });
      cancelAnimationFrame(frame);
      clearTimeout(hideTimer);
    };
  }, []);

  // Category filter dropdown state
  const [showCategoryDropdown, setShowCategoryDropdown] = useState(false);
  const [categoryDropdownStyle, setCategoryDropdownStyle] = useState<CSSProperties>({});
  const categoryDropdownRef = useRef<HTMLDivElement>(null);
  const categoryMenuRef = useRef<HTMLDivElement>(null);

  // Contact filter dropdown state
  const [showContactDropdown, setShowContactDropdown] = useState(false);
  const [contactSearch, setContactSearch] = useState('');
  const [contactDropdownStyle, setContactDropdownStyle] = useState<CSSProperties>({});
  const [mounted, setMounted] = useState(false);
  const contactDropdownRef = useRef<HTMLDivElement>(null);
  const contactMenuRef = useRef<HTMLDivElement>(null);

  // Description keyword search dropdown state
  const [showDescriptionSearch, setShowDescriptionSearch] = useState(false);
  const [descriptionDraft, setDescriptionDraft] = useState(descriptionSearch);
  const [descriptionDropdownStyle, setDescriptionDropdownStyle] = useState<CSSProperties>({});
  const descriptionSearchRef = useRef<HTMLDivElement>(null);
  const descriptionMenuRef = useRef<HTMLFormElement>(null);
  const descriptionInputRef = useRef<HTMLInputElement>(null);

  // Date filter dropdown state
  const [showDateDropdown, setShowDateDropdown] = useState(false);
  const dateDropdownRef = useRef<HTMLDivElement>(null);

  // Panel filter versi HP & timeline — dropdown header tabel tidak ikut terpakai di
  // sini (header-nya tidak dirender), jadi filter punya panelnya sendiri.
  const [showMobileFilters, setShowMobileFilters] = useState(false);

  // Context menu (klik kanan pada baris) state
  const [contextMenu, setContextMenu] = useState<{ x: number; y: number; transaction: Transaction } | null>(null);
  const contextMenuRef = useRef<HTMLDivElement>(null);
  const openContextMenu = useCallback((e: ReactMouseEvent, transaction: Transaction) => {
    if (selectMode || (!onRowClick && !onEdit && !onDelete && !onEnterSelectMode)) return;
    e.preventDefault();
    setContextMenu({ x: e.clientX, y: e.clientY, transaction });
  }, [selectMode, onRowClick, onEdit, onDelete, onEnterSelectMode]);

  // Column resize state — lebar per kolom (px); Description tetap auto menyerap sisa ruang.
  // Untuk kolom di kanan Description, handle di boundary me-resize kolom KANAN dengan delta
  // dibalik (invert) supaya garis yang di-drag mengikuti kursor — sisa ruangnya diserap Description.
  const [colWidths, setColWidths] = useState<Record<ResizableColumn, number>>(DEFAULT_COL_WIDTHS);
  const [resizingCol, setResizingCol] = useState<ResizableColumn | null>(null);
  const colWidthsRef = useRef(colWidths);
  const resizeSession = useRef<{ col: ResizableColumn; invert: boolean; startX: number; startWidth: number } | null>(null);

  useEffect(() => {
    setMounted(true);
  }, []);

  // Muat lebar kolom tersimpan (sekali, setelah mount — hindari hydration mismatch)
  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(COL_WIDTHS_STORAGE_KEY);
      if (!saved) return;
      const parsed = JSON.parse(saved) as Partial<Record<ResizableColumn, number>>;
      setColWidths((current) => {
        const next = { ...current };
        RESIZABLE_COLUMNS.forEach((col) => {
          const value = parsed[col];
          if (typeof value === 'number' && Number.isFinite(value)) {
            next[col] = clampColumnWidth(col, value);
          }
        });
        return next;
      });
    } catch {
      // localStorage tidak tersedia / data korup — pakai lebar default
    }
  }, []);

  // Simpan lebar kolom setelah drag selesai (bukan per-pixel saat drag)
  useEffect(() => {
    colWidthsRef.current = colWidths;
    if (resizingCol || !mounted) return;
    try {
      window.localStorage.setItem(COL_WIDTHS_STORAGE_KEY, JSON.stringify(colWidths));
    } catch {
      // abaikan — lebar tetap berlaku untuk sesi ini
    }
  }, [colWidths, resizingCol, mounted]);

  const startColumnResize = (col: ResizableColumn, invert: boolean) => (e: React.PointerEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    resizeSession.current = { col, invert, startX: e.clientX, startWidth: colWidthsRef.current[col] };
    setResizingCol(col);
  };

  const resetColumnWidth = (col: ResizableColumn) => {
    setColWidths((w) => ({ ...w, [col]: COLUMN_CONFIG[col].default }));
  };

  useEffect(() => {
    if (!resizingCol) return;
    const handleMove = (e: PointerEvent) => {
      const session = resizeSession.current;
      if (!session) return;
      const delta = e.clientX - session.startX;
      const width = clampColumnWidth(session.col, session.startWidth + (session.invert ? -delta : delta));
      setColWidths((w) => (w[session.col] === width ? w : { ...w, [session.col]: width }));
    };
    const stopResize = () => {
      resizeSession.current = null;
      setResizingCol(null);
    };
    window.addEventListener('pointermove', handleMove);
    window.addEventListener('pointerup', stopResize);
    window.addEventListener('pointercancel', stopResize);
    const prevCursor = document.body.style.cursor;
    const prevUserSelect = document.body.style.userSelect;
    document.body.style.cursor = 'col-resize';
    document.body.style.userSelect = 'none';
    return () => {
      window.removeEventListener('pointermove', handleMove);
      window.removeEventListener('pointerup', stopResize);
      window.removeEventListener('pointercancel', stopResize);
      document.body.style.cursor = prevCursor;
      document.body.style.userSelect = prevUserSelect;
    };
  }, [resizingCol]);

  const renderResizeHandle = (col: ResizableColumn, invert = false) => (
    <ColumnResizeHandle
      active={resizingCol === col}
      onPointerDown={startColumnResize(col, invert)}
      onDoubleClick={() => resetColumnWidth(col)}
    />
  );

  // Tutup context menu saat klik di luar, Escape, scroll, atau resize
  useEffect(() => {
    if (!contextMenu) return;
    const handlePointerDown = (e: MouseEvent) => {
      if (contextMenuRef.current?.contains(e.target as Node)) return;
      setContextMenu(null);
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setContextMenu(null);
    };
    const handleClose = () => setContextMenu(null);
    window.addEventListener('mousedown', handlePointerDown);
    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('scroll', handleClose, true);
    window.addEventListener('resize', handleClose);
    return () => {
      window.removeEventListener('mousedown', handlePointerDown);
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('scroll', handleClose, true);
      window.removeEventListener('resize', handleClose);
    };
  }, [contextMenu]);

  const updateCategoryDropdownPosition = useCallback(() => {
    if (!categoryDropdownRef.current) return;
    const rect = categoryDropdownRef.current.getBoundingClientRect();
    const availableWidth = Math.max(160, window.innerWidth - 16);
    const width = Math.min(Math.max(rect.width, 160), availableWidth);
    const left = Math.min(Math.max(rect.left, 8), window.innerWidth - width - 8);
    const spaceBelow = window.innerHeight - rect.bottom - 16;
    const spaceAbove = rect.top - 16;
    const openUp = spaceBelow < 160 && spaceAbove > spaceBelow;
    const maxHeight = Math.max(160, Math.min(320, openUp ? spaceAbove : spaceBelow));

    setCategoryDropdownStyle({
      position: 'fixed',
      top: openUp ? Math.max(8, rect.top - maxHeight - 4) : rect.bottom + 4,
      left,
      width,
      maxHeight,
      zIndex: 9999,
    });
  }, []);

  const updateContactDropdownPosition = useCallback(() => {
    if (!contactDropdownRef.current) return;
    const rect = contactDropdownRef.current.getBoundingClientRect();
    const availableWidth = Math.max(160, window.innerWidth - 16);
    const width = Math.min(Math.max(rect.width, 220), availableWidth);
    const left = Math.min(Math.max(rect.left, 8), window.innerWidth - width - 8);
    const spaceBelow = window.innerHeight - rect.bottom - 16;
    const spaceAbove = rect.top - 16;
    const openUp = spaceBelow < 160 && spaceAbove > spaceBelow;
    const maxHeight = Math.max(160, Math.min(320, openUp ? spaceAbove : spaceBelow));

    setContactDropdownStyle({
      position: 'fixed',
      top: openUp ? Math.max(8, rect.top - maxHeight - 4) : rect.bottom + 4,
      left,
      width,
      maxHeight,
      zIndex: 9999,
    });
  }, []);

  const updateDescriptionDropdownPosition = useCallback(() => {
    if (!descriptionSearchRef.current) return;
    const rect = descriptionSearchRef.current.getBoundingClientRect();
    const availableWidth = Math.max(220, window.innerWidth - 16);
    const width = Math.min(280, availableWidth);
    const left = Math.min(Math.max(rect.left, 8), window.innerWidth - width - 8);
    const spaceBelow = window.innerHeight - rect.bottom - 16;
    const spaceAbove = rect.top - 16;
    const openUp = spaceBelow < 160 && spaceAbove > spaceBelow;
    const maxHeight = Math.max(150, Math.min(240, openUp ? spaceAbove : spaceBelow));

    setDescriptionDropdownStyle({
      position: 'fixed',
      top: openUp ? Math.max(8, rect.top - maxHeight - 4) : rect.bottom + 4,
      left,
      width,
      maxHeight,
      zIndex: 9999,
    });
  }, []);

  const toggleCategoryDropdown = () => {
    setShowCategoryDropdown((open) => {
      const next = !open;
      if (next) requestAnimationFrame(updateCategoryDropdownPosition);
      return next;
    });
  };

  const toggleContactDropdown = () => {
    setShowContactDropdown((open) => {
      const next = !open;
      if (next) requestAnimationFrame(updateContactDropdownPosition);
      return next;
    });
  };

  const toggleDescriptionSearch = () => {
    setShowDescriptionSearch((open) => {
      const next = !open;
      if (next) {
        setDescriptionDraft(descriptionSearch);
        requestAnimationFrame(updateDescriptionDropdownPosition);
      }
      return next;
    });
  };

  const resetDescriptionSearch = () => {
    setDescriptionDraft('');
    onDescriptionSearchChange?.('');
    setShowDescriptionSearch(false);
  };

  useEffect(() => {
    if (!showCategoryDropdown) return;
    updateCategoryDropdownPosition();
    window.addEventListener('scroll', updateCategoryDropdownPosition, true);
    window.addEventListener('resize', updateCategoryDropdownPosition);
    return () => {
      window.removeEventListener('scroll', updateCategoryDropdownPosition, true);
      window.removeEventListener('resize', updateCategoryDropdownPosition);
    };
  }, [showCategoryDropdown, updateCategoryDropdownPosition]);

  useEffect(() => {
    if (!showContactDropdown) return;
    updateContactDropdownPosition();
    window.addEventListener('scroll', updateContactDropdownPosition, true);
    window.addEventListener('resize', updateContactDropdownPosition);
    return () => {
      window.removeEventListener('scroll', updateContactDropdownPosition, true);
      window.removeEventListener('resize', updateContactDropdownPosition);
    };
  }, [showContactDropdown, updateContactDropdownPosition]);

  useEffect(() => {
    if (!showDescriptionSearch) {
      setDescriptionDraft(descriptionSearch);
      return;
    }

    updateDescriptionDropdownPosition();
    requestAnimationFrame(() => descriptionInputRef.current?.focus());
    window.addEventListener('scroll', updateDescriptionDropdownPosition, true);
    window.addEventListener('resize', updateDescriptionDropdownPosition);
    return () => {
      window.removeEventListener('scroll', updateDescriptionDropdownPosition, true);
      window.removeEventListener('resize', updateDescriptionDropdownPosition);
    };
  }, [showDescriptionSearch, descriptionSearch, updateDescriptionDropdownPosition]);

  // Close dropdowns on outside click
  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (
        categoryDropdownRef.current && !categoryDropdownRef.current.contains(e.target as Node) &&
        categoryMenuRef.current && !categoryMenuRef.current.contains(e.target as Node)
      ) {
        setShowCategoryDropdown(false);
      }
      if (
        contactDropdownRef.current && !contactDropdownRef.current.contains(e.target as Node) &&
        contactMenuRef.current && !contactMenuRef.current.contains(e.target as Node)
      ) {
        setShowContactDropdown(false);
      }
      if (
        descriptionSearchRef.current && !descriptionSearchRef.current.contains(e.target as Node) &&
        descriptionMenuRef.current && !descriptionMenuRef.current.contains(e.target as Node)
      ) {
        setShowDescriptionSearch(false);
      }
      if (dateDropdownRef.current && !dateDropdownRef.current.contains(e.target as Node)) {
        setShowDateDropdown(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  if (loading) {
    return (
      <ListSkeleton rows={8} className="p-4" />
    );
  }

  // Jumlah filter aktif — dipakai badge tombol Filter di HP.
  const mobileFilterCount =
    (categoryFilter ? 1 : 0) +
    (contactFilter ? 1 : 0) +
    (activeDescriptionSearch ? 1 : 0) +
    (dateRange?.start || dateRange?.end ? 1 : 0);

  const monthLabel = (date: string) => {
    const d = new Date(date);
    return `${t.common.monthsShort[d.getMonth()] ?? ''} ${d.getFullYear()}`;
  };

  const mobileFieldClass =
    'w-full min-h-[44px] px-3 py-2 text-sm rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-200 focus:outline-none focus:ring-2 focus:ring-primary-500';
  const mobileLabelClass = 'mb-1 block text-xs font-medium text-gray-500 dark:text-gray-400';

  return (
    <>
      {/* ═══ Tampilan HP (<md) + Timeline (semua lebar layar) ═══
          Tabel 8 kolom (min-w-[800px]) tidak pernah muat di layar telepon —
          di bawah md baris dirender sebagai kartu, dan filter yang biasanya
          menempel di header tabel pindah ke panel sendiri. Timeline tidak punya
          header kolom di layar mana pun, jadi memakai panel yang sama. */}
      <div ref={isTimeline ? undefined : mobileListRef} className={isTimeline ? undefined : 'md:hidden'}>
        <div className={`mb-3 flex items-center gap-2 ${isTimeline ? `md:mb-1 ${TIMELINE_WIDTH}` : ''}`}>
          <button
            type="button"
            onClick={() => setShowMobileFilters((open) => !open)}
            aria-expanded={showMobileFilters}
            className="btn-ghost flex min-h-[44px] flex-1 items-center justify-center gap-2 px-3 md:-ml-3 md:min-h-0 md:flex-none md:border-transparent md:dark:border-transparent"
          >
            <SlidersHorizontal className="h-4 w-4" />
            {t.common.filter}
            {mobileFilterCount > 0 && (
              <span className="inline-flex h-5 min-w-[20px] items-center justify-center rounded-full bg-primary-100 px-1.5 text-xs font-semibold text-primary-600 dark:bg-primary-900/40 dark:text-primary-300">
                {mobileFilterCount}
              </span>
            )}
          </button>
          {viewToggle && <div className="md:hidden">{viewToggle}</div>}
          {onEnterSelectMode && !selectMode && (
            <button
              type="button"
              onClick={() => onEnterSelectMode()}
              title={t.transactions.selectMany}
              aria-label={t.transactions.selectMany}
              className="btn-ghost flex min-h-[44px] min-w-[44px] items-center justify-center gap-2 px-3 md:min-h-0 md:border-transparent md:dark:border-transparent"
            >
              <ListChecks className="h-4 w-4" />
              <span className="hidden md:inline">{t.transactions.selectMany}</span>
            </button>
          )}
        </div>

        {showMobileFilters && (
          <div className={`mb-3 space-y-3 rounded-xl border border-gray-200 bg-gray-50 p-3 dark:border-gray-700 dark:bg-gray-800/60 md:grid md:grid-cols-2 md:gap-3 md:space-y-0 lg:grid-cols-[1fr_1fr_1fr_1.6fr] ${isTimeline ? TIMELINE_WIDTH : ''}`}>
            {onCategoryFilterChange && (
              <div>
                <label className={mobileLabelClass} htmlFor="tx-mobile-category">{t.transactions.tableCategory}</label>
                <select
                  id="tx-mobile-category"
                  value={categoryFilter ?? ''}
                  onChange={(e) => onCategoryFilterChange(e.target.value as '' | TransactionCategory | 'SETTLE' | 'STOCK')}
                  className={mobileFieldClass}
                >
                  <option value="">{t.common.all}</option>
                  {([...CATEGORIES, 'STOCK', 'SETTLE'] as (TransactionCategory | 'STOCK' | 'SETTLE')[]).map((cat) => (
                    <option key={cat} value={cat}>{CATEGORY_I18N_LABELS[cat]}</option>
                  ))}
                </select>
              </div>
            )}

            {onContactFilterChange && (
              <div>
                <label className={mobileLabelClass} htmlFor="tx-mobile-contact">{t.transactions.tableSubject}</label>
                <select
                  id="tx-mobile-contact"
                  value={contactFilter ?? ''}
                  onChange={(e) => onContactFilterChange(e.target.value)}
                  className={mobileFieldClass}
                >
                  <option value="">{t.common.all}</option>
                  {/* Filter kontak bisa datang dari luar daftar kontak tersimpan —
                      tetap tampilkan supaya nilainya tidak diam-diam hilang. */}
                  {contactFilter && !contacts.some((c) => c.name === contactFilter) && (
                    <option value={contactFilter}>{contactFilter}</option>
                  )}
                  {contacts.map((c) => (
                    <option key={c.id} value={c.name}>{c.name}</option>
                  ))}
                </select>
              </div>
            )}

            {onDescriptionSearchChange && (
              <div>
                <label className={mobileLabelClass} htmlFor="tx-mobile-description">{t.transactions.tableDescription}</label>
                <div className="relative">
                  <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400 dark:text-gray-500" />
                  <input
                    id="tx-mobile-description"
                    type="text"
                    value={descriptionDraft}
                    onChange={(e) => {
                      setDescriptionDraft(e.target.value);
                      onDescriptionSearchChange(e.target.value.trim());
                    }}
                    placeholder={`${t.common.search}...`}
                    className={`${mobileFieldClass} pl-9`}
                  />
                </div>
              </div>
            )}

            {onDateRangeChange && (
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className={mobileLabelClass} htmlFor="tx-mobile-date-start">{t.common.from}</label>
                  <input
                    id="tx-mobile-date-start"
                    type="date"
                    value={dateRange?.start || ''}
                    onChange={(e) => onDateRangeChange({ start: e.target.value, end: dateRange?.end || '' })}
                    className={mobileFieldClass}
                  />
                </div>
                <div>
                  <label className={mobileLabelClass} htmlFor="tx-mobile-date-end">{t.common.to}</label>
                  <input
                    id="tx-mobile-date-end"
                    type="date"
                    value={dateRange?.end || ''}
                    onChange={(e) => onDateRangeChange({ start: dateRange?.start || '', end: e.target.value })}
                    className={mobileFieldClass}
                  />
                </div>
              </div>
            )}

            {hasActiveFilters && onResetFilters && (
              <button
                type="button"
                onClick={() => { onResetFilters(); setDescriptionDraft(''); }}
                className="w-full min-h-[44px] rounded-lg text-sm font-medium text-red-500 hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-900/20 md:col-span-full md:min-h-0 md:w-auto md:justify-self-end md:px-3 md:py-1.5"
              >
                {t.common.reset} {t.common.filter}
              </button>
            )}
          </div>
        )}

        {/* Di timeline "pilih semua" ada di judul tiap bulan, jadi cakupannya jelas */}
        {selectMode && !isTimeline && transactions.length > 0 && (
          <label className="mb-2 flex min-h-[44px] items-center gap-2.5 px-1 text-sm text-gray-600 dark:text-gray-300">
            <input
              type="checkbox"
              checked={!!allSelected}
              onChange={() => onSelectAll?.(transactions.map(({ id }) => id))}
              className="h-4 w-4 rounded border-gray-300 dark:border-gray-600 accent-gray-900 dark:accent-gray-100 focus:ring-gray-500"
            />
            {t.transactions.selectAll}
          </label>
        )}

        {transactions.length === 0 ? (
          <EmptyState
            icon={ClipboardList}
            title={hasActiveFilters ? t.transactions.noTransactionsFiltered : t.transactions.noTransactions}
            description={hasActiveFilters ? t.transactions.noTransactionsFilteredHint : t.transactions.noTransactionsHint}
            action={
              hasActiveFilters && onResetFilters ? (
                <button type="button" onClick={onResetFilters} className="btn-ghost">
                  {t.common.reset} {t.common.filter}
                </button>
              ) : undefined
            }
          />
        ) : isTimeline ? (
          <div ref={desktopScrollRef} className={`md:overflow-y-auto md:scroll-pt-16 ${scrollClassName}`}>
            <div ref={desktopListRef}>
              <TransactionTimeline
                transactions={transactions}
                allTransactions={allTransactions}
                onOpen={onRowClick}
                onEdit={onEdit}
                onDelete={onDelete}
                onContextMenu={openContextMenu}
                selectMode={selectMode}
                selectedIds={selectedIds}
                onToggleSelect={onToggleSelect}
                onSelectMany={onSelectMany}
                onEnterSelectMode={onEnterSelectMode}
                invoicedTransactionIds={invoicedTransactionIds}
                highlightAfter={highlightAfter}
                highlightIds={highlightIds}
                savedHighlightIds={savedHighlightIds}
                closedUntilDate={closedUntilDate}
                showEmptyDays={showEmptyDays}
                resetKey={resetKey}
              />
            </div>
          </div>
        ) : (
          <div className="flex flex-col gap-2">
            {transactions.map((transaction, index) => {
              const isNewMonth = index === 0 || getMonthKey(transaction.date) !== getMonthKey(transactions[index - 1].date);
              const isHighlighted = (highlightAfter && transaction.created_at && transaction.created_at >= highlightAfter)
                || savedHighlightIds?.has(transaction.id);
              const isIdHighlighted = highlightIds?.has(transaction.id);
              const isSelected = selectedIds?.has(transaction.id) ?? false;
              const flow = transaction.is_multi_line
                ? getMultiLineCashDisplay(transaction, t)
                : getAccountDisplay(transaction, t);
              const rowContact = (transaction.contact_id && contacts.find((c) => c.id === transaction.contact_id))
                || findSubjectContact(getTransactionContactName(transaction), contacts);
              const catalogName = transaction.meta?.catalog_item?.name;
              const hasAttachment = !!(transaction.meta?.attachments?.length || transaction.meta?.attachment);
              const interactive = selectMode || !!onRowClick;
              const openRow = () => (selectMode ? onToggleSelect?.(transaction.id) : onRowClick?.(transaction));

              return (
                <Fragment key={transaction.id}>
                  {isNewMonth && (
                    <div className="px-1 pt-2 text-[11px] font-semibold uppercase tracking-wider text-gray-400 dark:text-gray-500">
                      {monthLabel(transaction.date)}
                    </div>
                  )}
                  <div
                    data-tx-id={transaction.id}
                    data-tx-date={transaction.date}
                    role={interactive ? 'button' : undefined}
                    tabIndex={interactive ? 0 : undefined}
                    onClick={interactive ? openRow : undefined}
                    onKeyDown={interactive ? (e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        openRow();
                      }
                    } : undefined}
                    className={`rounded-xl border px-3 py-3 transition-colors ${
                      isSelected
                        ? 'border-primary-300 bg-primary-50 dark:border-primary-700 dark:bg-primary-900/20'
                        : 'border-gray-200 bg-white dark:border-gray-700 dark:bg-gray-800'
                    } ${interactive ? 'cursor-pointer active:bg-gray-50 dark:active:bg-gray-700/60' : ''} ${
                      isHighlighted ? 'animate-import-highlight' : ''
                    } ${isIdHighlighted ? 'border-l-2 border-l-blue-400 bg-blue-50 dark:border-l-blue-500 dark:bg-blue-900/20' : ''}`}
                  >
                    <div className="flex items-start gap-2.5">
                      {selectMode && (
                        <input
                          type="checkbox"
                          checked={isSelected}
                          onChange={() => onToggleSelect?.(transaction.id)}
                          onClick={(e) => e.stopPropagation()}
                          className="mt-1 h-4 w-4 flex-shrink-0 rounded border-gray-300 dark:border-gray-600 accent-gray-900 dark:accent-gray-100 focus:ring-gray-500"
                        />
                      )}
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-2">
                          <RowBadges transaction={transaction} invoiced={invoicedTransactionIds?.has(transaction.id)} />
                          <span className="flex-shrink-0 text-[11px] text-gray-400 dark:text-gray-500">
                            {formatDateShort(transaction.date)}
                          </span>
                        </div>

                        <div className="mt-2 flex items-start justify-between gap-3">
                          <div className="flex min-w-0 items-center gap-1.5">
                            {rowContact && (
                              <span className="flex h-5 w-5 flex-shrink-0 items-center justify-center rounded-full bg-gray-100 dark:bg-gray-700">
                                <ContactTypeIcon type={rowContact.type} sizeClassName="w-3 h-3" />
                              </span>
                            )}
                            <span className="truncate text-sm font-medium text-gray-800 dark:text-gray-200">
                              {getRowSubject(transaction)}
                            </span>
                          </div>
                          <div className="flex-shrink-0 text-right">
                            <div className={`text-sm font-semibold tabular-nums ${amountToneClass(transaction)}`}>
                              {formatCurrency(transaction.amount)}
                            </div>
                            {transaction.currency_code && transaction.currency_code !== 'IDR' && transaction.original_amount && (
                              <div className="text-[10px] font-normal text-gray-400 dark:text-gray-500">
                                {formatCurrency(transaction.original_amount, transaction.currency_code)}
                              </div>
                            )}
                          </div>
                        </div>

                        {(transaction.description || catalogName || hasAttachment) && (
                          <p className="mt-1.5 line-clamp-2 text-xs text-gray-500 dark:text-gray-400">
                            {catalogName && (
                              <span className="mr-1.5 inline-flex max-w-full items-center rounded-full bg-gray-100 px-2 py-0.5 align-middle text-[11px] font-medium text-gray-600 dark:bg-gray-700 dark:text-gray-300">
                                <span className="truncate">{catalogName}</span>
                              </span>
                            )}
                            {hasAttachment && (
                              <FileText
                                className="mr-1.5 inline-block h-3.5 w-3.5 align-middle text-gray-400 dark:text-gray-500"
                                aria-label={t.transactions.hasAttachment}
                              />
                            )}
                            {transaction.description}
                          </p>
                        )}

                        <div className="mt-2 flex items-center gap-1.5 text-[11px] text-gray-500 dark:text-gray-400">
                          {flow ? (
                            <>
                              {flow.isInflow ? (
                                <ArrowDownLeft className="h-3.5 w-3.5 flex-shrink-0 text-emerald-500 dark:text-emerald-400" />
                              ) : (
                                <ArrowUpRight className="h-3.5 w-3.5 flex-shrink-0 text-red-500 dark:text-red-400" />
                              )}
                              <span className="truncate font-medium">{flow.accountName}</span>
                            </>
                          ) : (
                            <>
                              <ArrowLeftRight className="h-3.5 w-3.5 flex-shrink-0 text-indigo-500 dark:text-indigo-400" />
                              <span className="truncate font-medium">{t.transactions.multiLineJournal}</span>
                            </>
                          )}
                          {!!closedUntilDate && transaction.date <= closedUntilDate && (
                            <Lock
                              className="ml-auto h-3.5 w-3.5 flex-shrink-0 text-amber-400 dark:text-amber-500"
                              aria-label={t.transactions.periodLockedUntil.replace('{date}', closedUntilDate)}
                            />
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                </Fragment>
              );
            })}
          </div>
        )}
      </div>

      {/* ═══ Tampilan md+ : tabel ═══
          Tabel membawa wadah scroll sendiri, tidak dititipkan ke pemanggil:
          lebarnya min-w-[800px], jadi pemanggil yang lupa membungkus langsung
          membuat SELURUH halaman geser menyamping. Scroll horizontal & vertikal
          harus di SATU elemen — thead sticky menempel ke wadah overflow terdekat.
          scroll-pt menjaga scrollIntoView tidak berhenti di balik thead. */}
      {!isTimeline && (
      <div ref={desktopScrollRef} className={`hidden md:block overflow-auto scroll-pt-14 ${scrollClassName}`}>
      <div ref={desktopListRef}>
      {/* Divider vertikal antar kolom sengaja tidak dirender (transparan) —
          kolom tetap bisa di-resize via handle di header (indikator muncul saat hover) */}
      <table className="w-full table-fixed min-w-[800px]">
        <colgroup>
          {selectMode && <col className="w-8" />}
          <col style={{ width: colWidths.no }} />
          <col style={{ width: colWidths.category }} />
          <col style={{ width: colWidths.contact }} />
          {/* Description menyerap sisa ruang; kolom lain bisa di-drag-resize dari header */}
          <col />
          <col style={{ width: colWidths.date }} />
          <col style={{ width: colWidths.amount }} />
          <col style={{ width: colWidths.cashflow }} />
        </colgroup>
        {/* Garis bawah pakai pseudo-element: border <tr> di tabel border-collapse
            tidak ikut menempel bersama thead sticky. */}
        <thead className="sticky top-0 z-10 bg-white dark:bg-gray-800 after:absolute after:inset-x-0 after:bottom-0 after:h-0.5 after:bg-gray-300 dark:after:bg-gray-500 after:content-['']">
          <tr>
            {selectMode && (
              <th className="py-3 px-2 md:py-4">
                <input
                  type="checkbox"
                  checked={allSelected}
                  onChange={() => onSelectAll?.(transactions.map(({ id }) => id))}
                  className="w-4 h-4 rounded border-gray-300 dark:border-gray-600 accent-gray-900 dark:accent-gray-100 focus:ring-gray-500"
                />
              </th>
            )}
            <th className="relative text-left py-3 px-2 md:py-4 text-xs font-medium uppercase tracking-wider text-gray-500 dark:text-gray-400">
              {t.transactions.tableNo}
              {renderResizeHandle('no')}
            </th>

            {/* Kategori header with filter dropdown */}
            <th className="relative text-left py-3 pl-1 pr-2 md:py-4 md:pl-2 md:pr-4 text-xs font-medium uppercase tracking-wider text-gray-500 dark:text-gray-400">
              <div className="relative" ref={categoryDropdownRef}>
                <button
                  onClick={toggleCategoryDropdown}
                  className={`flex items-center gap-1 uppercase tracking-wider hover:text-gray-700 dark:hover:text-gray-200 transition-colors ${categoryFilter ? 'text-gray-900 dark:text-gray-100 font-medium' : ''}`}
                >
                  {categoryFilter || t.transactions.tableCategory}
                  <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                  </svg>
                </button>
                {mounted && showCategoryDropdown && createPortal(
                  <div
                    ref={categoryMenuRef}
                    style={categoryDropdownStyle}
                    className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg shadow-lg py-1 overflow-y-auto"
                  >
                    <button
                      onClick={() => { onCategoryFilterChange?.(''); setShowCategoryDropdown(false); }}
                      className={`w-full text-left px-3 py-2 text-sm hover:bg-gray-100 dark:hover:bg-gray-700 ${!categoryFilter ? 'text-gray-900 dark:text-gray-100 font-medium' : 'text-gray-700 dark:text-gray-300'}`}
                    >
                      {t.common.all}
                    </button>
                    {([...CATEGORIES, 'STOCK', 'SETTLE'] as (TransactionCategory | 'STOCK' | 'SETTLE')[]).map((cat) => (
                      <button
                        key={cat}
                        onClick={() => { onCategoryFilterChange?.(cat); setShowCategoryDropdown(false); }}
                        className={`w-full text-left px-3 py-2 text-sm flex items-center gap-2.5 hover:bg-gray-100 dark:hover:bg-gray-700 ${categoryFilter === cat ? 'font-medium text-gray-900 dark:text-gray-100' : 'text-gray-700 dark:text-gray-300'}`}
                      >
                        <span className={`w-1 h-3.5 rounded-full flex-shrink-0 ${CATEGORY_DOT_CLASSES[cat] ?? 'bg-gray-400 dark:bg-gray-500'}`} />
                        {CATEGORY_I18N_LABELS[cat]}
                      </button>
                    ))}
                  </div>,
                  document.body
                )}
              </div>
              {renderResizeHandle('category')}
            </th>

            {/* Contact header with filter dropdown */}
            <th className="relative text-left py-3 px-2 md:py-4 text-xs font-medium uppercase tracking-wider text-gray-500 dark:text-gray-400">
              <div className="relative" ref={contactDropdownRef}>
                <button
                  onClick={toggleContactDropdown}
                  className={`flex items-center gap-1 uppercase tracking-wider hover:text-gray-700 dark:hover:text-gray-200 transition-colors ${contactFilter ? 'text-gray-900 dark:text-gray-100 font-medium' : ''}`}
                >
                  <span className={contactFilter ? 'truncate max-w-[140px]' : ''}>{contactFilter || t.transactions.tableSubject}</span>
                  <svg className="w-3.5 h-3.5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                  </svg>
                </button>
                {mounted && showContactDropdown && createPortal(
                  <div
                    ref={contactMenuRef}
                    style={contactDropdownStyle}
                    className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg shadow-lg py-1 overflow-hidden flex flex-col"
                  >
                    <div className="px-2 pb-1 border-b border-gray-100 dark:border-gray-700">
                      <input
                        type="text"
                        value={contactSearch}
                        onChange={(e) => setContactSearch(e.target.value)}
                        placeholder={t.common.search}
                        className="w-full px-2 py-1.5 text-sm bg-gray-50 dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded normal-case text-gray-700 dark:text-gray-200 focus:outline-none focus:ring-1 focus:ring-indigo-400"
                      />
                    </div>
                    <div className="overflow-y-auto">
                      <button
                        onClick={() => { onContactFilterChange?.(''); setShowContactDropdown(false); setContactSearch(''); }}
                        className={`w-full text-left px-3 py-2 text-sm hover:bg-gray-100 dark:hover:bg-gray-700 ${!contactFilter ? 'text-gray-900 dark:text-gray-100 font-medium' : 'text-gray-700 dark:text-gray-300'}`}
                      >
                        {t.common.all}
                      </button>
                      {contacts
                        .filter((c) => c.name.toLowerCase().includes(contactSearch.toLowerCase()))
                        .map((c) => (
                          <button
                            key={c.id}
                            onClick={() => { onContactFilterChange?.(c.name); setShowContactDropdown(false); setContactSearch(''); }}
                            className={`w-full text-left px-3 py-2 text-sm normal-case hover:bg-gray-100 dark:hover:bg-gray-700 flex items-center gap-2 ${contactFilter === c.name ? 'text-gray-900 dark:text-gray-100 font-semibold' : 'text-gray-700 dark:text-gray-300'}`}
                          >
                            <ContactTypeIcon type={c.type} />
                            <span className="truncate">{c.name}</span>
                          </button>
                        ))}
                      {contacts.filter((c) => c.name.toLowerCase().includes(contactSearch.toLowerCase())).length === 0 && (
                        <div className="px-3 py-2 text-xs text-gray-400 dark:text-gray-500 normal-case">
                          {t.nav.notFound}
                        </div>
                      )}
                    </div>
                  </div>,
                  document.body
                )}
              </div>
              {renderResizeHandle('contact')}
            </th>
            <th className="relative text-left py-3 px-2 md:py-4 md:px-4 text-xs font-medium uppercase tracking-wider text-gray-500 dark:text-gray-400">
              <div className="relative" ref={descriptionSearchRef}>
                <button
                  type="button"
                  onClick={toggleDescriptionSearch}
                  className={`flex min-w-0 items-center gap-1 uppercase tracking-wider hover:text-gray-700 dark:hover:text-gray-200 transition-colors ${activeDescriptionSearch ? 'text-gray-900 dark:text-gray-100 font-medium' : ''}`}
                  title={activeDescriptionSearch ? `${t.transactions.tableDescription}: ${activeDescriptionSearch}` : `${t.common.search} ${t.transactions.tableDescription}`}
                >
                  <span className="truncate max-w-[128px]">
                    {activeDescriptionSearch || t.transactions.tableDescription}
                  </span>
                  <TextSearch className="w-3.5 h-3.5 flex-shrink-0" />
                </button>
                {mounted && showDescriptionSearch && createPortal(
                  <form
                    ref={descriptionMenuRef}
                    style={descriptionDropdownStyle}
                    onSubmit={(e) => {
                      e.preventDefault();
                      setShowDescriptionSearch(false);
                    }}
                    className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg shadow-lg p-3 overflow-hidden"
                  >
                    <div className="relative">
                      <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-gray-400 dark:text-gray-500" />
                      <input
                        ref={descriptionInputRef}
                        type="text"
                        value={descriptionDraft}
                        onChange={(e) => {
                        setDescriptionDraft(e.target.value);
                        onDescriptionSearchChange?.(e.target.value.trim());
                      }}
                        placeholder={`${t.common.search} ${t.transactions.tableDescription.toLowerCase()}...`}
                        className="w-full rounded-md border border-gray-200 dark:border-gray-600 bg-gray-50 dark:bg-gray-700 py-2 pl-8 pr-8 text-sm normal-case text-gray-700 dark:text-gray-200 placeholder:text-gray-400 dark:placeholder:text-gray-500 focus:outline-none focus:ring-1 focus:ring-indigo-400"
                      />
                      {descriptionDraft && (
                        <button
                          type="button"
                          onClick={() => setDescriptionDraft('')}
                          className="min-w-[24px] min-h-[24px] inline-flex items-center justify-center absolute right-2 top-1/2 -translate-y-1/2 rounded p-1 text-gray-400 hover:bg-gray-200 hover:text-gray-600 dark:hover:bg-gray-600 dark:hover:text-gray-200"
                          title={t.common.reset}
                        >
                          <X className="h-3.5 w-3.5" />
                        </button>
                      )}
                    </div>
                    {(activeDescriptionSearch || descriptionDraft.trim()) && (
                      <div className="mt-2 flex justify-end">
                        <button
                          type="button"
                          onClick={resetDescriptionSearch}
                          className="px-2.5 py-1.5 text-xs font-medium normal-case text-gray-500 dark:text-gray-400 hover:text-red-500 dark:hover:text-red-400"
                        >
                          {t.common.reset}
                        </button>
                      </div>
                    )}
                  </form>,
                  document.body
                )}
              </div>
              {/* Boundary Description|Date — atur lebar Date (invert), sisa ruang diserap Description */}
              {renderResizeHandle('date', true)}
            </th>

            {/* Tanggal header with date filter dropdown */}
            <th className="relative text-left py-3 pl-1 pr-2 md:py-4 md:pl-1 md:pr-4 text-xs font-medium uppercase tracking-wider text-gray-500 dark:text-gray-400">
              <div className="relative" ref={dateDropdownRef}>
                <button
                  onClick={() => setShowDateDropdown(!showDateDropdown)}
                  className={`flex items-center gap-1 uppercase tracking-wider hover:text-gray-700 dark:hover:text-gray-200 transition-colors ${dateRange?.start || dateRange?.end ? 'text-gray-900 dark:text-gray-100 font-medium' : ''}`}
                >
                  {t.transactions.tableDate}
                  <CalendarSearch className="w-3.5 h-3.5" />
                </button>
                {showDateDropdown && (
                  <div className="absolute top-full left-0 mt-1 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg shadow-lg p-3 min-w-[220px] z-20">
                    <label className="block text-xs text-gray-500 dark:text-gray-400 mb-1">{t.common.from}</label>
                    <input
                      type="date"
                      value={dateRange?.start || ''}
                      onChange={(e) => onDateRangeChange?.({ start: e.target.value, end: dateRange?.end || '' })}
                      className="w-full px-2 py-1.5 text-sm border border-gray-300 dark:border-gray-600 rounded bg-white dark:bg-gray-700 text-gray-700 dark:text-gray-300 mb-2"
                    />
                    <label className="block text-xs text-gray-500 dark:text-gray-400 mb-1">{t.common.to}</label>
                    <input
                      type="date"
                      value={dateRange?.end || ''}
                      onChange={(e) => onDateRangeChange?.({ start: dateRange?.start || '', end: e.target.value })}
                      className="w-full px-2 py-1.5 text-sm border border-gray-300 dark:border-gray-600 rounded bg-white dark:bg-gray-700 text-gray-700 dark:text-gray-300 mb-2"
                    />
                    {(dateRange?.start || dateRange?.end) && (
                      <button
                        onClick={() => { onDateRangeChange?.({ start: '', end: '' }); setShowDateDropdown(false); }}
                        className="w-full text-center text-xs text-red-500 hover:text-red-600 py-1"
                      >
                        {t.common.reset}
                      </button>
                    )}
                  </div>
                )}
              </div>
              {/* Boundary Date|Amount — atur lebar Amount (invert) */}
              {renderResizeHandle('amount', true)}
            </th>

            <th className="relative text-right py-3 px-2 md:py-4 md:px-4 text-xs font-medium uppercase tracking-wider text-gray-500 dark:text-gray-400">
              {t.transactions.tableAmount}
              {/* Boundary Amount|Cash Flow — atur lebar Cash Flow (invert) */}
              {renderResizeHandle('cashflow', true)}
            </th>
            <th className="text-left py-3 px-2 md:py-4 md:px-4 text-xs font-medium uppercase tracking-wider text-gray-500 dark:text-gray-400">{t.transactions.tableCashFlow}</th>
          </tr>
        </thead>
        <tbody>
          {transactions.length === 0 ? (
            <tr>
              <td colSpan={tableColumnCount}>
                <EmptyState
                  icon={ClipboardList}
                  title={hasActiveFilters ? t.transactions.noTransactionsFiltered : t.transactions.noTransactions}
                  description={hasActiveFilters ? t.transactions.noTransactionsFilteredHint : t.transactions.noTransactionsHint}
                  action={
                    hasActiveFilters && onResetFilters ? (
                      <button type="button" onClick={onResetFilters} className="btn-ghost">
                        {t.common.reset} {t.common.filter}
                      </button>
                    ) : undefined
                  }
                />
              </td>
            </tr>
          ) : transactions.map((transaction, index) => {
            const isNewMonth = index > 0 && getMonthKey(transaction.date) !== getMonthKey(transactions[index - 1].date);
            const isHighlighted = (highlightAfter && transaction.created_at && transaction.created_at >= highlightAfter)
              || savedHighlightIds?.has(transaction.id);
            const isIdHighlighted = highlightIds?.has(transaction.id);
            return (
              <tr
                key={transaction.id}
                data-tx-id={transaction.id}
                data-tx-date={transaction.date}
                onClick={() => selectMode ? onToggleSelect?.(transaction.id) : onRowClick?.(transaction)}
                onContextMenu={(e) => openContextMenu(e, transaction)}
                className={`group/row border-b border-gray-200 dark:border-gray-700 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors ${
                  isNewMonth ? 'border-t-2 border-t-gray-300 dark:border-t-gray-500' : ''
                } ${
                  selectMode
                    ? `cursor-pointer ${selectedIds?.has(transaction.id) ? 'bg-gray-100 dark:bg-gray-700/50' : ''}`
                    : onRowClick ? 'cursor-pointer' : ''
                } ${
                  isHighlighted ? 'animate-import-highlight' : ''
                } ${
                  isIdHighlighted ? 'bg-blue-50 dark:bg-blue-900/20 border-l-2 border-l-blue-400 dark:border-l-blue-500' : ''
                }`}
              >
              {selectMode && (
                <td className="py-3 px-2 md:py-4">
                  <input
                    type="checkbox"
                    checked={selectedIds?.has(transaction.id) ?? false}
                    onChange={(e) => {
                      e.stopPropagation();
                      onToggleSelect?.(transaction.id);
                    }}
                    onClick={(e) => e.stopPropagation()}
                    className="w-4 h-4 rounded border-gray-300 dark:border-gray-600 accent-gray-900 dark:accent-gray-100 focus:ring-gray-500"
                  />
                </td>
              )}
              <td className="py-3 px-2 md:py-4 text-sm text-gray-500 dark:text-gray-400 whitespace-nowrap">
                {onEnterSelectMode && !selectMode ? (
                  <>
                    <span className="group-hover/row:hidden">{rowOffset + index + 1}</span>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        onEnterSelectMode(transaction.id);
                      }}
                      className="hidden group-hover/row:inline-flex p-1 -m-1 rounded-lg text-gray-400 dark:text-gray-500 hover:text-gray-600 dark:hover:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors"
                      title={t.transactions.selectRow}
                    >
                      <ListChecks className="w-4 h-4" />
                    </button>
                  </>
                ) : (
                  rowOffset + index + 1
                )}
              </td>
              <td className="py-3 pl-1 pr-2 md:py-4 md:pl-2 md:pr-4">
                <RowBadges transaction={transaction} invoiced={invoicedTransactionIds?.has(transaction.id)} />
              </td>
              <td className="py-3 px-2 md:py-4 text-sm font-medium text-gray-800 dark:text-gray-200 break-words">
                <div className="flex items-center gap-2">
                  {(() => {
                    const rowContact = (transaction.contact_id && contacts.find((c) => c.id === transaction.contact_id))
                      || findSubjectContact(getTransactionContactName(transaction), contacts);
                    if (!rowContact) return null;
                    return (
                      <div className="relative group flex-shrink-0">
                        <div className="w-6 h-6 rounded-full bg-gray-100 dark:bg-gray-700 flex items-center justify-center">
                          <ContactTypeIcon type={rowContact.type} sizeClassName="w-3.5 h-3.5" />
                        </div>
                        <div className="absolute left-0 bottom-full mb-1 z-50 hidden group-hover:block whitespace-nowrap">
                          <div className="bg-gray-900 dark:bg-gray-700 text-white text-xs rounded px-2 py-1 shadow-lg">
                            Kontak tersimpan · {CONTACT_TYPE_LABELS[rowContact.type]}
                          </div>
                        </div>
                      </div>
                    );
                  })()}
                  <span>{getRowSubject(transaction)}</span>
                </div>
              </td>
              <td className="py-3 px-2 md:py-4 md:px-4 text-sm text-gray-700 dark:text-gray-300">
                <DescriptionCell
                  text={transaction.description || ''}
                  catalogName={transaction.meta?.catalog_item?.name}
                  hasAttachment={!!(transaction.meta?.attachments?.length || transaction.meta?.attachment)}
                />
              </td>
              <td className="py-3 pl-1 pr-2 md:py-4 md:pl-1 md:pr-4 text-sm text-gray-700 dark:text-gray-300 whitespace-nowrap">
                {formatDateShort(transaction.date)}
              </td>
              <td className={`py-3 px-2 md:py-4 md:px-4 text-sm font-medium whitespace-nowrap tabular-nums ${amountToneClass(transaction)}`}>
                <div className="text-right">
                  <div>{formatCurrency(transaction.amount)}</div>
                  {transaction.currency_code && transaction.currency_code !== 'IDR' && transaction.original_amount && (
                    <div className="text-[11px] font-normal text-gray-400 dark:text-gray-500">
                      {formatCurrency(transaction.original_amount, transaction.currency_code)}
                    </div>
                  )}
                </div>
              </td>
              <td className="relative py-3 px-2 md:py-4 md:px-4 text-sm text-gray-800 dark:text-gray-200 break-words">
                {(() => {
                  // Multi-line journal: surface the cash account like double-entry
                  // does. Falls back to a generic label for pure-accrual or
                  // multi-cash entries where a single cash account isn't clear.
                  if (transaction.is_multi_line) {
                    const cashDisplay = getMultiLineCashDisplay(transaction, t);
                    if (!cashDisplay) {
                      return (
                        <div className="group/transfer relative flex items-center gap-1.5">
                          <ArrowLeftRight className="w-3.5 h-3.5 flex-shrink-0 text-indigo-500 dark:text-indigo-400" />
                          <span className="truncate font-medium">{t.transactions.multiLineJournal}</span>
                          <div className="pointer-events-none absolute top-full left-0 mt-1.5 hidden group-hover/transfer:block z-30">
                            <div className="bg-gray-900 dark:bg-gray-700 text-white text-xs rounded-md px-2.5 py-1.5 whitespace-nowrap shadow-lg">
                              <div className="absolute bottom-full left-3 border-4 border-transparent border-b-gray-900 dark:border-b-gray-700" />
                              {t.transactions.journalMultiLine}
                            </div>
                          </div>
                        </div>
                      );
                    }
                    return (
                      <div className="group/transfer relative flex items-center gap-1.5">
                        {cashDisplay.isInflow ? (
                          <ArrowDownLeft className="w-3.5 h-3.5 flex-shrink-0 text-emerald-500 dark:text-emerald-400" />
                        ) : (
                          <ArrowUpRight className="w-3.5 h-3.5 flex-shrink-0 text-red-500 dark:text-red-400" />
                        )}
                        <span className="truncate font-medium">{cashDisplay.accountName}</span>
                        <div className="pointer-events-none absolute top-full left-0 mt-1.5 hidden group-hover/transfer:block z-30">
                          <div className="bg-gray-900 dark:bg-gray-700 text-white text-xs rounded-md px-2.5 py-1.5 whitespace-nowrap shadow-lg">
                            <div className="absolute bottom-full left-3 border-4 border-transparent border-b-gray-900 dark:border-b-gray-700" />
                            {cashDisplay.tooltip}
                          </div>
                        </div>
                      </div>
                    );
                  }

                  const { accountName, isInflow, tooltip } = getAccountDisplay(transaction, t);
                  return (
                    <div className="group/transfer relative flex items-center gap-1.5">
                      {isInflow ? (
                        <ArrowDownLeft className="w-3.5 h-3.5 flex-shrink-0 text-emerald-500 dark:text-emerald-400" />
                      ) : (
                        <ArrowUpRight className="w-3.5 h-3.5 flex-shrink-0 text-red-500 dark:text-red-400" />
                      )}
                      <span className="truncate font-medium">{accountName}</span>
                      {/* Custom tooltip */}
                      <div className="pointer-events-none absolute top-full left-0 mt-1.5 hidden group-hover/transfer:block z-30">
                        <div className="bg-gray-900 dark:bg-gray-700 text-white text-xs rounded-md px-2.5 py-1.5 whitespace-nowrap shadow-lg">
                          <div className="absolute bottom-full left-3 border-4 border-transparent border-b-gray-900 dark:border-b-gray-700" />
                          {tooltip}
                        </div>
                      </div>
                    </div>
                  );
                })()}
                {/* Action buttons — muncul saat baris di-hover, menimpa ujung kanan baris */}
                {showActions && (
                  <div
                    onClick={(e) => e.stopPropagation()}
                    className="absolute right-2 top-1/2 -translate-y-1/2 flex items-center gap-0.5 px-1 rounded-lg bg-gray-100 dark:bg-gray-700 opacity-0 pointer-events-none group-hover/row:opacity-100 group-hover/row:pointer-events-auto transition-opacity"
                  >
                    {(() => {
                      const isLocked = !!closedUntilDate && transaction.date <= closedUntilDate;
                      if (isLocked) {
                        return (
                          <span
                            title={t.transactions.periodLockedUntil.replace('{date}', closedUntilDate ?? '')}
                            className="p-1.5 text-amber-400 dark:text-amber-500"
                          >
                            <Lock className="w-4 h-4" />
                          </span>
                        );
                      }
                      return (
                        <>
                          {onEdit && (
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                onEdit(transaction);
                              }}
                              className="p-1.5 rounded-lg text-gray-400 dark:text-gray-500 hover:text-indigo-500 hover:bg-indigo-50 dark:hover:bg-indigo-900/30 transition-colors"
                              title={t.common.edit}
                            >
                              <Pencil className="w-4 h-4" />
                            </button>
                          )}
                          {onDelete && (
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                onDelete(transaction);
                              }}
                              className="p-1.5 rounded-lg text-gray-400 dark:text-gray-500 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/30 transition-colors"
                              title={t.common.delete}
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          )}
                        </>
                      );
                    })()}
                  </div>
                )}
              </td>
              </tr>
            );
          })}
        </tbody>
      </table>
      </div>
      </div>
      )}

      {/* Context menu klik kanan pada baris transaksi */}
      {mounted && contextMenu && createPortal(
        (() => {
          const menuTx = contextMenu.transaction;
          const isLocked = !!closedUntilDate && menuTx.date <= closedUntilDate;
          const closeMenu = () => setContextMenu(null);
          const itemClass = 'w-full flex items-center gap-2.5 px-3.5 py-2 text-sm text-left transition-colors';
          const disabledClass = `${itemClass} text-gray-300 dark:text-gray-600 cursor-not-allowed`;
          return (
            <div
              ref={contextMenuRef}
              style={{
                position: 'fixed',
                top: Math.max(8, Math.min(contextMenu.y, window.innerHeight - 200)),
                left: Math.max(8, Math.min(contextMenu.x, window.innerWidth - 200)),
                zIndex: 99999,
              }}
              className="w-48 py-1.5 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl shadow-xl"
            >
              {onRowClick && (
                <button
                  type="button"
                  onClick={() => { closeMenu(); onRowClick(menuTx); }}
                  className={`${itemClass} text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-700/50`}
                >
                  <Eye className="w-4 h-4 text-gray-400 dark:text-gray-500" />
                  {t.transactions.viewDetail}
                </button>
              )}
              {onEdit && !selectMode && (
                isLocked ? (
                  <span className={disabledClass} title={t.transactions.periodLockedUntil.replace('{date}', closedUntilDate ?? '')}>
                    <Pencil className="w-4 h-4" />
                    {t.common.edit}
                    <Lock className="w-3.5 h-3.5 ml-auto text-amber-400 dark:text-amber-500" />
                  </span>
                ) : (
                  <button
                    type="button"
                    onClick={() => { closeMenu(); onEdit(menuTx); }}
                    className={`${itemClass} text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-700/50`}
                  >
                    <Pencil className="w-4 h-4 text-gray-400 dark:text-gray-500" />
                    {t.common.edit}
                  </button>
                )
              )}
              {onDelete && !selectMode && (
                isLocked ? (
                  <span className={disabledClass} title={t.transactions.periodLockedUntil.replace('{date}', closedUntilDate ?? '')}>
                    <Trash2 className="w-4 h-4" />
                    {t.common.delete}
                    <Lock className="w-3.5 h-3.5 ml-auto text-amber-400 dark:text-amber-500" />
                  </span>
                ) : (
                  <button
                    type="button"
                    onClick={() => { closeMenu(); onDelete(menuTx); }}
                    className={`${itemClass} text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20`}
                  >
                    <Trash2 className="w-4 h-4" />
                    {t.common.delete}
                  </button>
                )
              )}
              {onEnterSelectMode && !selectMode && (
                <>
                  <div className="my-1.5 border-t border-gray-100 dark:border-gray-700" />
                  <button
                    type="button"
                    onClick={() => { closeMenu(); onEnterSelectMode(menuTx.id); }}
                    className={`${itemClass} text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-700/50`}
                  >
                    <ListChecks className="w-4 h-4 text-gray-400 dark:text-gray-500" />
                    {t.transactions.selectMany}
                  </button>
                </>
              )}
            </div>
          );
        })(),
        document.body
      )}

      {/* Penanda bulan saat scroll — dekoratif bagi pembaca layar (tanggal
          sudah ada di tiap baris), jadi aria-hidden. Label tetap dirender saat
          memudar supaya teksnya tidak hilang duluan. Timeline di md+ tidak
          memakainya: judul bulannya sendiri sudah menempel di atas. */}
      {mounted && scrollMonth && createPortal(
        <div
          aria-hidden="true"
          style={{ top: scrollMonth.top, left: scrollMonth.left }}
          className={`pointer-events-none fixed z-20 -translate-x-1/2 whitespace-nowrap rounded-full bg-gray-900/85 px-3.5 py-1.5 text-xs font-semibold text-white shadow-card backdrop-blur-sm transition-opacity duration-200 motion-reduce:transition-none dark:bg-gray-100/90 dark:text-gray-900 ${isTimeline ? 'md:hidden' : ''} ${
            scrollMonthVisible ? 'opacity-100' : 'opacity-0'
          }`}
        >
          {scrollMonth.label}
        </div>,
        document.body
      )}
    </>
  );
}
