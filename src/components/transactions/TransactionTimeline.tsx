'use client';

import { Fragment, memo, useEffect, useId, useMemo, useState, type MouseEvent, type ReactNode } from 'react';
import {
  ArrowDownLeft,
  ArrowLeftRight,
  ArrowUpRight,
  ChevronDown,
  FileText,
  ListChecks,
  Lock,
  Pencil,
  Trash2,
} from 'lucide-react';
import { useLanguage } from '@/context/LanguageContext';
import {
  buildTimeline,
  countThroughMonth,
  daysBetween,
  describeFlow,
  flowDirection,
  limitTimeline,
  parseDay,
  settlementStatus,
  type TimelineMonth,
} from '@/lib/transactionTimeline';
import { formatCurrency } from '@/lib/utils';
import { todayLocal } from '@/lib/utils/date';
import type { CashDirection } from '@/lib/accounting/classification';
import type { Transaction } from '@/types';
import { RowBadges, amountToneClass } from './RowBadges';

interface TransactionTimelineProps {
  /** Semua transaksi yang cocok dengan filter, terbaru dulu. Bukan satu halaman. */
  transactions: Transaction[];
  /** Daftar tanpa filter, untuk mencari tanggal pelunasan sebuah piutang/hutang. */
  allTransactions: Transaction[];
  onOpen?: (transaction: Transaction) => void;
  onEdit?: (transaction: Transaction) => void;
  onDelete?: (transaction: Transaction) => void;
  onContextMenu: (event: MouseEvent, transaction: Transaction) => void;
  selectMode?: boolean;
  selectedIds?: Set<string>;
  onToggleSelect?: (id: string) => void;
  onSelectMany?: (ids: string[], selected: boolean) => void;
  onEnterSelectMode?: (id?: string) => void;
  invoicedTransactionIds?: Set<string>;
  highlightAfter?: string | null;
  highlightIds?: Set<string>;
  savedHighlightIds?: Set<string>;
  closedUntilDate?: string | null;
  /** Tandai jeda panjang di garis waktu. Hanya benar bila daftarnya tidak difilter. */
  showEmptyDays?: boolean;
  /** Berubah = daftar baru, jadi jendela render kembali ke awal. */
  resetKey: string;
}

/** Transaksi yang dirender sekaligus sebelum tombol "Tampilkan yang lebih lama". */
const PAGE_SIZE = 60;

/** Jeda lebih pendek dari ini wajar untuk usaha kecil; menandainya hanya jadi bising. */
const MIN_EMPTY_DAYS = 3;

// Garis waktu: 1px tepat di tengah simpul (w-7 = 28px).
const LINE = 'absolute left-[13.5px] w-px bg-gray-200 dark:bg-gray-700';

// --node: jarak tepi atas baris ke tengah simpul (= tengah baris judul), tempat garis mulai/berakhir.
const NODE_CENTER = '[--node:18px]';

/** Lebar baca di layar besar: nama dan nominal tetap terbaca sebagai satu baris. */
export const TIMELINE_WIDTH = 'min-[1400px]:mx-auto min-[1400px]:max-w-4xl';

const NODE_STYLES: Record<CashDirection, { className: string; Icon: typeof ArrowDownLeft }> = {
  in: { className: 'bg-emerald-50 text-emerald-600 dark:bg-emerald-900/30 dark:text-emerald-400', Icon: ArrowDownLeft },
  out: { className: 'bg-red-50 text-red-500 dark:bg-red-900/30 dark:text-red-400', Icon: ArrowUpRight },
  neutral: { className: 'bg-gray-100 text-gray-500 dark:bg-gray-700 dark:text-gray-400', Icon: ArrowLeftRight },
};

/** Tanggal di timeline mengikuti bahasa aplikasi, bukan `id-ID` tetap seperti `formatDateShort`. */
function useDayFormats() {
  const { locale } = useLanguage();
  return useMemo(() => {
    const format = (options: Intl.DateTimeFormatOptions) => {
      const formatter = new Intl.DateTimeFormat(locale === 'id' ? 'id-ID' : 'en-US', { timeZone: 'UTC', ...options });
      return (date: string) => formatter.format(parseDay(date));
    };
    return {
      weekday: format({ weekday: 'long' }),
      dayAndMonth: format({ weekday: 'long', day: 'numeric', month: 'long' }),
      full: format({ weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }),
      short: format({ day: 'numeric', month: 'short' }),
      shortWithYear: format({ day: 'numeric', month: 'short', year: 'numeric' }),
    };
  }, [locale]);
}

type DayFormats = ReturnType<typeof useDayFormats>;

export function TransactionTimeline({
  transactions,
  allTransactions,
  onOpen,
  onEdit,
  onDelete,
  onContextMenu,
  selectMode = false,
  selectedIds,
  onToggleSelect,
  onSelectMany,
  onEnterSelectMode,
  invoicedTransactionIds,
  highlightAfter,
  highlightIds,
  savedHighlightIds,
  closedUntilDate,
  showEmptyDays = false,
  resetKey,
}: TransactionTimelineProps) {
  const { t } = useLanguage();
  const formats = useDayFormats();
  const baseId = useId();
  const today = todayLocal();

  const [limit, setLimit] = useState(PAGE_SIZE);
  const [lastResetKey, setLastResetKey] = useState(resetKey);
  if (lastResetKey !== resetKey) {
    setLastResetKey(resetKey);
    setLimit(PAGE_SIZE);
  }

  const months = useMemo(() => buildTimeline(transactions), [transactions]);
  const { months: visibleMonths, shown } = useMemo(() => limitTimeline(months, limit), [months, limit]);
  const dateById = useMemo(() => new Map(allTransactions.map((tx) => [tx.id, tx.date])), [allTransactions]);

  const monthLabel = (key: string) => `${t.dashboard.months[Number(key.slice(5, 7)) - 1] ?? ''} ${key.slice(0, 4)}`;
  const monthOptions = months.map(({ key }) => ({ key, label: monthLabel(key) }));
  const monthId = (key: string) => `${baseId}-${key}`;

  const settlementLabel = (tx: Transaction) => {
    const status = settlementStatus(tx);
    if (status === null) return null;
    if (status === 'unsettled') return t.transactions.timeline.unsettled;
    const date = dateById.get(status.settledBy);
    if (!date) return t.transactions.timeline.settled;
    const sameYear = date.slice(0, 4) === tx.date.slice(0, 4);
    return t.transactions.timeline.settledOn.replace('{date}', (sameYear ? formats.short : formats.shortWithYear)(date));
  };

  // Lompat bulan: bulannya dirender dulu (limit dinaikkan), baru digulir ke sana.
  // Sengaja tanpa animasi: gulir halus melewati ribuan piksel makan lebih dari sedetik.
  const [jump, setJump] = useState<{ id: string } | null>(null);
  const jumpToMonth = (key: string) => {
    setLimit((current) => Math.max(current, countThroughMonth(months, key)));
    setJump({ id: monthId(key) });
  };
  useEffect(() => {
    if (jump) document.getElementById(jump.id)?.scrollIntoView({ block: 'start' });
  }, [jump]);

  const days = visibleMonths.flatMap((month) => month.days);
  const lockedUntil = closedUntilDate
    ? t.transactions.periodLockedUntil.replace('{date}', formats.shortWithYear(closedUntilDate))
    : null;
  // Hari pertama (terbaru) yang periodenya sudah ditutup: batasnya satu garis, bukan gembok di tiap baris.
  const firstLockedDate = closedUntilDate ? days.find((day) => day.date <= closedUntilDate)?.date : undefined;
  const newestDate = days[0]?.date;
  const oldestDate = shown >= transactions.length ? days.at(-1)?.date : undefined;

  return (
    <div className={`isolate ${TIMELINE_WIDTH}`}>
      {visibleMonths.map((month, monthIndex) => (
        <section
          key={month.key}
          id={monthId(month.key)}
          className="scroll-mt-[calc(4.5rem+var(--safe-area-top))] md:-scroll-mt-16"
        >
          <MonthHeader
            month={month}
            label={monthLabel(month.key)}
            options={monthOptions}
            onJump={jumpToMonth}
            selection={
              selectMode && onSelectMany
                ? {
                    // Dari `months`, bukan `month` yang mungkin baru dirender sebagian:
                    // hitungan di judulnya sebulan penuh, jadi pilihannya juga.
                    ids: months[monthIndex].days.flatMap((day) => day.transactions.map((tx) => tx.id)),
                    selectedIds,
                    onSelectMany,
                  }
                : undefined
            }
          />

          <ol>
            {month.days.map((day, dayIndex) => {
              const offset = daysBetween(day.date, today);
              const relative = offset === 0 ? t.transactions.timeline.today
                : offset === -1 ? t.transactions.timeline.yesterday
                : offset === 1 ? t.transactions.timeline.tomorrow
                : null;

              return (
                <Fragment key={day.date}>
                  {day.date === firstLockedDate && (
                    <LineNote icon={<Lock className="h-3.5 w-3.5 text-amber-500 dark:text-amber-400" />}>
                      {lockedUntil}
                    </LineNote>
                  )}
                  <li className="md:grid md:grid-cols-[6.5rem_minmax(0,1fr)]">
                    <DayLabel
                      date={day.date}
                      relative={relative}
                      isToday={offset === 0}
                      startsMonth={dayIndex === 0}
                      startsTimeline={day.date === newestDate}
                      formats={formats}
                    />
                    {/* Kolom ini setinggi label tanggal; transaksi terakhirnya mengisi
                        sisanya supaya garis waktu tidak putus di antara dua hari. */}
                    <ol className="flex flex-col">
                      {day.transactions.map((tx, index) => {
                        const isLastOfDay = index === day.transactions.length - 1;
                        return (
                          <TimelineEntry
                            key={tx.id}
                            transaction={tx}
                            settlementLabel={settlementLabel(tx)}
                            startsMonth={dayIndex === 0 && index === 0}
                            startsTimeline={index === 0 && day.date === newestDate}
                            endsDay={isLastOfDay}
                            endsTimeline={isLastOfDay && day.date === oldestDate}
                            lockedNote={closedUntilDate && day.date <= closedUntilDate ? lockedUntil : null}
                            invoiced={invoicedTransactionIds?.has(tx.id) ?? false}
                            isNew={
                              Boolean(highlightAfter && tx.created_at && tx.created_at >= highlightAfter) ||
                              (savedHighlightIds?.has(tx.id) ?? false)
                            }
                            isHighlighted={highlightIds?.has(tx.id) ?? false}
                            selectMode={selectMode}
                            selected={selectedIds?.has(tx.id) ?? false}
                            onOpen={onOpen}
                            onEdit={onEdit}
                            onDelete={onDelete}
                            onContextMenu={onContextMenu}
                            onToggleSelect={onToggleSelect}
                            onEnterSelectMode={onEnterSelectMode}
                          />
                        );
                      })}
                    </ol>
                  </li>
                  {showEmptyDays && day.emptyDaysBefore >= MIN_EMPTY_DAYS && day.date !== days.at(-1)?.date && (
                    <LineNote dashed>{t.transactions.timeline.emptyDays(day.emptyDaysBefore)}</LineNote>
                  )}
                </Fragment>
              );
            })}
          </ol>
        </section>
      ))}

      {shown < transactions.length && (
        <div className="flex flex-col items-center gap-2 pb-2 pt-4">
          <button type="button" onClick={() => setLimit(shown + PAGE_SIZE)} className="btn-ghost min-h-[44px]">
            {t.transactions.timeline.showOlder}
          </button>
          <p className="text-xs text-gray-500 dark:text-gray-400">
            {t.transactions.timeline.shownCount(shown, transactions.length)}
          </p>
        </div>
      )}
    </div>
  );
}

/**
 * Judul bulan. Di md+ menempel di atas wadah scroll; di HP tidak (layout memakai
 * scroll dokumen dan <main> ber-overflow), jadi di sana penandanya pill bulan
 * milik TransactionList.
 */
function MonthHeader({
  month,
  label,
  options,
  onJump,
  selection,
}: {
  month: TimelineMonth;
  label: string;
  options: { key: string; label: string }[];
  onJump: (key: string) => void;
  selection?: { ids: string[]; selectedIds?: Set<string>; onSelectMany: (ids: string[], selected: boolean) => void };
}) {
  const { t } = useLanguage();
  const canJump = options.length > 1;
  const selectedCount = selection ? selection.ids.filter((id) => selection.selectedIds?.has(id)).length : 0;
  const allSelected = !!selection && selectedCount === selection.ids.length;

  return (
    <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-1 border-b border-gray-200 bg-white py-3 dark:border-gray-700 dark:bg-gray-800 md:sticky md:top-0 md:z-20 md:pr-3">
      <div className="flex min-w-0 items-center gap-2.5">
        {selection && (
          <input
            type="checkbox"
            checked={allSelected}
            ref={(el) => { if (el) el.indeterminate = selectedCount > 0 && !allSelected; }}
            onChange={() => selection.onSelectMany(selection.ids, !allSelected)}
            aria-label={t.transactions.timeline.selectMonth.replace('{month}', label)}
            className="ml-1.5 h-4 w-4 flex-shrink-0 rounded border-gray-300 accent-gray-900 focus:ring-gray-500 dark:border-gray-600 dark:accent-gray-100"
          />
        )}
        <div className="relative flex items-center gap-1 rounded-lg focus-within:ring-2 focus-within:ring-primary-500">
          <h2 className="text-lg font-bold text-gray-800 dark:text-gray-100">{label}</h2>
          {canJump && (
            <>
              <ChevronDown aria-hidden="true" className="h-4 w-4 text-gray-400 dark:text-gray-500" />
              {/* Select native ditumpuk transparan di atas judul: daftar bulannya pakai
                  picker bawaan perangkat, termasuk di HP. */}
              <select
                value={month.key}
                onChange={(e) => onJump(e.target.value)}
                aria-label={t.transactions.timeline.jumpToMonth}
                title={t.transactions.timeline.jumpToMonth}
                className="absolute inset-0 h-full w-full cursor-pointer appearance-none opacity-0"
              >
                {options.map((option) => (
                  <option key={option.key} value={option.key}>{option.label}</option>
                ))}
              </select>
            </>
          )}
        </div>
        <span className="text-sm text-gray-500 dark:text-gray-400">{t.transactions.timeline.transactionCount(month.count)}</span>
      </div>

      {(month.cashIn > 0 || month.cashOut > 0) && (
        <dl className="flex flex-wrap items-center gap-x-4 gap-y-0.5 text-xs text-gray-500 dark:text-gray-400 md:gap-x-6">
          {month.cashIn > 0 && <MonthTotal label={t.transactions.moneyIn} amount={month.cashIn} />}
          {month.cashOut > 0 && <MonthTotal label={t.transactions.moneyOut} amount={month.cashOut} />}
        </dl>
      )}
    </div>
  );
}

function MonthTotal({ label, amount }: { label: string; amount: number }) {
  return (
    <div className="flex items-baseline gap-1.5">
      <dt>{label}</dt>
      <dd className="font-semibold tabular-nums text-gray-800 dark:text-gray-100 md:text-sm">{formatCurrency(amount)}</dd>
    </div>
  );
}

/** Tanggal: kolom kiri di md+ (angka besar + nama hari), satu baris di HP. */
function DayLabel({
  date,
  relative,
  isToday,
  startsMonth,
  startsTimeline,
  formats,
}: {
  date: string;
  relative: string | null;
  isToday: boolean;
  startsMonth: boolean;
  startsTimeline: boolean;
  formats: DayFormats;
}) {
  const tone = isToday ? 'text-primary-600 dark:text-primary-400' : 'text-gray-800 dark:text-gray-100';
  return (
    <div className={`relative pb-1 pl-11 md:sticky md:top-14 md:self-start md:pb-5 md:pl-0 ${startsMonth ? 'pt-3 md:pt-4' : 'pt-4 md:pt-1'}`}>
      {!startsTimeline && <span aria-hidden="true" className={`${LINE} inset-y-0 md:hidden`} />}
      {/* HP: tanggal sebaris dengan isi dan setebal nama transaksi, jadi tiap hari diawali garis
          tipis sejajar teks; garis waktu di kirinya tetap menyambung. Hari pertama bulan sudah
          di bawah garis judul bulan. Di md+ kolom tanggal yang memisahkan hari. Warnanya sama
          dengan garis waktu: gray-100 di atas kartu terang hanya 1,09:1, nyaris hilang di HP. */}
      {!startsMonth && (
        <span aria-hidden="true" className="absolute left-11 right-0 top-0 border-t border-gray-200 dark:border-gray-700 md:hidden" />
      )}
      <h3>
        <span className="sr-only">{[relative, formats.full(date)].filter(Boolean).join(', ')}</span>
        <span aria-hidden="true" className="flex items-baseline gap-2">
          <span className={`text-sm font-semibold md:hidden ${tone}`}>{formats.dayAndMonth(date)}</span>
          <span className={`hidden text-2xl font-bold leading-7 tabular-nums md:inline ${tone}`}>{Number(date.slice(8, 10))}</span>
          {relative && (
            <span className={`text-xs font-medium ${isToday ? tone : 'text-gray-500 dark:text-gray-400'}`}>{relative}</span>
          )}
        </span>
        <span aria-hidden="true" className="hidden text-xs text-gray-500 dark:text-gray-400 md:block">{formats.weekday(date)}</span>
      </h3>
    </div>
  );
}

/** Keterangan di garis waktu yang bukan transaksi: jeda panjang, batas periode terkunci. */
function LineNote({ icon, dashed = false, children }: { icon?: ReactNode; dashed?: boolean; children: ReactNode }) {
  return (
    <li className="relative flex min-h-[2.75rem] items-center gap-2 pl-11 md:ml-[6.5rem] md:pl-[3.25rem]">
      <span
        aria-hidden="true"
        className={
          dashed
            ? 'absolute inset-y-0 left-[13px] border-l-2 border-dotted border-gray-300 dark:border-gray-600'
            : `${LINE} inset-y-0`
        }
      />
      {icon && (
        <span aria-hidden="true" className="absolute left-0 flex h-7 w-7 items-center justify-center bg-white dark:bg-gray-800">
          {icon}
        </span>
      )}
      <span className="text-xs text-gray-500 dark:text-gray-400">{children}</span>
    </li>
  );
}

interface TimelineEntryProps {
  transaction: Transaction;
  /** "Belum lunas" / "Lunas 20 Des", null bila tidak ada yang perlu dilunasi. */
  settlementLabel: string | null;
  startsMonth: boolean;
  startsTimeline: boolean;
  endsDay: boolean;
  endsTimeline: boolean;
  /** Terisi = periodenya sudah ditutup: ubah/hapus diganti gembok dengan keterangan ini. */
  lockedNote: string | null;
  invoiced: boolean;
  isNew: boolean;
  isHighlighted: boolean;
  selectMode: boolean;
  selected: boolean;
  onOpen?: (transaction: Transaction) => void;
  onEdit?: (transaction: Transaction) => void;
  onDelete?: (transaction: Transaction) => void;
  onContextMenu: (event: MouseEvent, transaction: Transaction) => void;
  onToggleSelect?: (id: string) => void;
  onEnterSelectMode?: (id?: string) => void;
}

const TimelineEntry = memo(function TimelineEntry({
  transaction: tx,
  settlementLabel,
  startsMonth,
  startsTimeline,
  endsDay,
  endsTimeline,
  lockedNote,
  invoiced,
  isNew,
  isHighlighted,
  selectMode,
  selected,
  onOpen,
  onEdit,
  onDelete,
  onContextMenu,
  onToggleSelect,
  onEnterSelectMode,
}: TimelineEntryProps) {
  const { t } = useLanguage();
  const checkboxId = useId();

  const flow = describeFlow(tx);
  const { className: nodeClass, Icon: NodeIcon } = NODE_STYLES[flowDirection(tx, flow)];

  // Nama boleh kosong di Entri Cepat; keterangannya yang naik jadi judul.
  const title = tx.name || tx.description || t.categories[tx.category];
  const detail = tx.name ? tx.description : '';
  const catalogName = tx.meta?.catalog_item?.name;
  const hasAttachment = !!(tx.meta?.attachments?.length || tx.meta?.attachment);

  // "ke Bank", "Rp 2.720.000 ke Bank", "dari Kas ke Bank". Tanpa kas yang bergerak,
  // status lunasnya lebih berarti daripada nama akun piutang/hutangnya.
  const to = (name: string) => t.transactions.timeline.toAccount.replace('{name}', name);
  const from = (name: string) => t.transactions.timeline.fromAccount.replace('{name}', name);
  const cashNote =
    flow.kind === 'none' ? null
    : flow.kind === 'transfer' ? `${from(flow.from)} ${to(flow.to)}`
    : [flow.cash && formatCurrency(flow.cash), (flow.kind === 'in' ? to : from)(flow.account)].filter(Boolean).join(' ');
  const note = [cashNote, settlementLabel].filter(Boolean).join(' · ') || (flow.kind === 'none' && flow.account);

  // Klik di mana pun pada baris = klik judulnya (area ::after membentang), jadi
  // tombol lain di baris ini tidak bersarang di dalam elemen role="button".
  const stretched =
    'text-left text-sm font-semibold text-gray-800 after:absolute after:inset-0 after:rounded-xl focus-visible:outline-none focus-visible:after:ring-2 focus-visible:after:ring-primary-500 dark:text-gray-100';

  return (
    <li
      data-tx-id={tx.id}
      data-tx-date={tx.date}
      onContextMenu={(e) => onContextMenu(e, tx)}
      className={`relative flex gap-2 md:gap-3 ${NODE_CENTER} ${startsMonth ? 'md:pt-3 md:[--node:30px]' : ''} ${endsDay ? 'flex-1 pb-3 md:pb-5' : 'pb-1'}`}
    >
      <span
        aria-hidden="true"
        className={LINE}
        style={{ top: startsTimeline ? 'var(--node)' : 0, bottom: endsTimeline ? 'calc(100% - var(--node))' : 0 }}
      />

      <div className="relative mt-1 h-7 w-7 flex-shrink-0 rounded-full bg-white dark:bg-gray-800">
        {selectMode ? (
          <span className="flex h-7 w-7 items-center justify-center">
            <input
              id={checkboxId}
              type="checkbox"
              checked={selected}
              onChange={() => onToggleSelect?.(tx.id)}
              className="h-4 w-4 rounded border-gray-300 accent-gray-900 focus:ring-gray-500 dark:border-gray-600 dark:accent-gray-100"
            />
          </span>
        ) : (
          <span className={`flex h-7 w-7 items-center justify-center rounded-full ${nodeClass}`}>
            <NodeIcon aria-hidden="true" className="h-3.5 w-3.5" />
          </span>
        )}
        {/* Pintasan mouse, sama dengan kolom No di tabel. Keyboard & layar sentuh
            memakai tombol "Pilih Banyak" di atas. */}
        {!selectMode && onEnterSelectMode && (
          <button
            type="button"
            tabIndex={-1}
            onClick={() => onEnterSelectMode(tx.id)}
            title={t.transactions.selectRow}
            aria-label={`${t.transactions.selectRow}: ${title}`}
            className="absolute inset-0 hidden items-center justify-center rounded-full bg-gray-100 text-gray-600 opacity-0 transition-opacity hover:opacity-100 dark:bg-gray-700 dark:text-gray-300 [@media(hover:hover)]:flex"
          >
            <ListChecks className="h-4 w-4" />
          </button>
        )}
      </div>

      <div
        className={`group/entry relative flex min-w-0 flex-1 items-start justify-between gap-3 self-start rounded-xl px-2 py-2 transition-colors md:gap-6 md:px-3 ${
          selected
            ? 'bg-gray-100 dark:bg-gray-700/50'
            : isHighlighted
              ? 'bg-blue-50 dark:bg-blue-900/20'
              : 'hover:bg-gray-50 dark:hover:bg-gray-700/40'
        } ${isNew ? 'animate-import-highlight' : ''}`}
      >
        <div className="min-w-0">
          <div className="flex min-h-[1.25rem] flex-wrap items-center gap-x-2 gap-y-1">
            {selectMode ? (
              <label htmlFor={checkboxId} className={`cursor-pointer ${stretched}`}>{title}</label>
            ) : onOpen ? (
              <button type="button" onClick={() => onOpen(tx)} className={stretched}>{title}</button>
            ) : (
              <span className="text-sm font-semibold text-gray-800 dark:text-gray-100">{title}</span>
            )}
            <RowBadges transaction={tx} invoiced={invoiced} showLabel />
          </div>
          {(detail || catalogName || hasAttachment) && (
            <p className="mt-0.5 line-clamp-2 text-sm text-gray-500 dark:text-gray-400">
              {catalogName && (
                <span className="mr-1.5 inline-flex max-w-full items-center rounded-full bg-gray-100 px-2 py-0.5 align-middle text-xs font-medium text-gray-600 dark:bg-gray-700 dark:text-gray-300">
                  <span className="truncate">{catalogName}</span>
                </span>
              )}
              {hasAttachment && (
                <FileText
                  className="mr-1.5 inline-block h-3.5 w-3.5 align-[-2px] text-gray-400 dark:text-gray-500"
                  aria-label={t.transactions.hasAttachment}
                />
              )}
              {detail}
            </p>
          )}
        </div>

        <div className="flex flex-shrink-0 items-start gap-3">
          {!selectMode && (onEdit || onDelete) && (
            <div className="pointer-events-none relative hidden items-center gap-0.5 opacity-0 transition-opacity focus-within:pointer-events-auto focus-within:opacity-100 group-hover/entry:pointer-events-auto group-hover/entry:opacity-100 lg:flex">
              {lockedNote ? (
                <span title={lockedNote} className="p-1.5 text-amber-500 dark:text-amber-400">
                  <Lock className="h-4 w-4" />
                </span>
              ) : (
                <>
                  {onEdit && (
                    <button
                      type="button"
                      onClick={() => onEdit(tx)}
                      title={t.common.edit}
                      aria-label={`${t.common.edit}: ${title}`}
                      className="rounded-lg p-1.5 text-gray-400 transition-colors hover:bg-primary-50 hover:text-primary-500 dark:text-gray-500 dark:hover:bg-primary-900/30"
                    >
                      <Pencil className="h-4 w-4" />
                    </button>
                  )}
                  {onDelete && (
                    <button
                      type="button"
                      onClick={() => onDelete(tx)}
                      title={t.common.delete}
                      aria-label={`${t.common.delete}: ${title}`}
                      className="rounded-lg p-1.5 text-gray-400 transition-colors hover:bg-red-50 hover:text-red-500 dark:text-gray-500 dark:hover:bg-red-900/30"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  )}
                </>
              )}
            </div>
          )}

          <div className="max-w-[7.5rem] text-right md:max-w-none">
            <div className={`text-sm font-semibold tabular-nums ${amountToneClass(tx)}`}>{formatCurrency(tx.amount)}</div>
            {tx.currency_code && tx.currency_code !== 'IDR' && tx.original_amount && (
              <div className="text-xs text-gray-500 dark:text-gray-400">{formatCurrency(tx.original_amount, tx.currency_code)}</div>
            )}
            {note && <div className="mt-0.5 text-xs text-gray-500 dark:text-gray-400">{note}</div>}
          </div>
        </div>
      </div>
    </li>
  );
});
