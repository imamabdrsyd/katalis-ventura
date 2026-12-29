'use client';

/**
 * OutstandingSettlementPicker
 *
 * Dipakai di halaman Journal Entry untuk jenis transaksi yang sebenarnya bukan
 * "entry baru" melainkan PELUNASAN atas transaksi yang sudah ada:
 *
 *   - bayar_hutang      → daftar hutang yang belum lunas
 *   - terima_pelunasan  → daftar piutang belum lunas (usaha & talangan, 2 tab)
 *
 * Alih-alih menyuruh user mengetik ulang akun + nominal (yang membuat pelunasan
 * tidak pernah tertaut ke transaksi asalnya), komponen ini menampilkan daftar
 * kewajiban/piutang outstanding lebih dulu. Pelunasan dijalankan lewat RPC
 * `settle_transaction` yang sama dengan tombol Lunasi di modal detail, sehingga
 * meta `settled_by_transaction_id` / `partial_settlements` tetap konsisten.
 *
 * Penuh vs sebagian dipilih DI DALAM baris (dua tombol setelah baris dibuka),
 * bukan lewat dua jenis transaksi terpisah — dari sisi user kejadiannya sama,
 * yang beda hanya nominalnya.
 *
 * Bila tidak ada satu pun transaksi outstanding, parent yang memutuskan untuk
 * langsung menampilkan form manual (lihat journal-entry/page.tsx).
 */

import { useMemo, useState } from 'react';
import { toast } from 'sonner';
import type { Account, Transaction } from '@/types';
import { formatCurrency, formatDate, getErrorMessage } from '@/lib/utils';
import { settleTransaction } from '@/lib/api/transactions';
import { isSettled, isSettlementEntry, getPartialSettlementIds } from '@/lib/accounting/guidance/settlementCore';
import { SETTLEMENT_KINDS, type SettlementKind } from '@/lib/accounting/guidance/settlement';
import { isAdvanceReceivableAccount } from '@/lib/accounting/classification';
import { findDefaultCashAccount } from '@/lib/utils/quickTransactionHelper';
import { CurrencyInputWithCalculator } from '@/components/ui/CurrencyInputWithCalculator';
import { SegmentedToggle } from '@/components/ui/SegmentedToggle';
import { useLanguage } from '@/context/LanguageContext';
import { Search, PenLine } from 'lucide-react';

/**
 * Sisi yang dilunasi. `dividend` = dividen yang sudah di-declare tapi belum
 * dibayar — arah jurnalnya sama dengan hutang (Dr kewajiban / Cr kas), tapi
 * deteksi & meta-nya lewat helper dividendSettlement.
 */
export type SettlementSide = SettlementKind;

/** Sub-jenis piutang — dipakai sebagai tab di sisi AR. */
export type ReceivableKind = 'trade' | 'advance';

interface OutstandingSettlementPickerProps {
  side: SettlementSide;
  transactions: Transaction[];
  accounts: Account[];
  /** Dipanggil setelah pelunasan berhasil — parent refetch transaksi */
  onSettled: () => void | Promise<void>;
  /** Escape hatch: user ingin catat manual lewat form biasa */
  onManualEntry: () => void;
}

/** Talangan = piutang yang akunnya advance/talangan, bukan piutang usaha. */
function isAdvanceReceivableTransaction(t: Transaction): boolean {
  if (t.is_multi_line && t.journal_lines) {
    return t.journal_lines.some(
      (l) => l.debit_amount > 0 && isAdvanceReceivableAccount(l.account)
    );
  }
  return isAdvanceReceivableAccount(t.debit_account);
}

/**
 * Daftar transaksi outstanding untuk sisi tertentu.
 * `receivableKind` hanya berlaku saat side='receivable'; undefined = semua piutang.
 */
export function getOutstandingTransactions(
  side: SettlementSide,
  transactions: Transaction[],
  receivableKind?: ReceivableKind
): Transaction[] {
  const rows = transactions.filter((t) => {
    if (t.status === 'draft') return false;
    if (!SETTLEMENT_KINDS[side].matches(t) || isSettled(t) || isSettlementEntry(t)) return false;
    if (side !== 'receivable' || !receivableKind) return true;
    const isAdvance = isAdvanceReceivableTransaction(t);
    return receivableKind === 'advance' ? isAdvance : !isAdvance;
  });
  return rows.sort((a, b) => b.date.localeCompare(a.date));
}

export function OutstandingSettlementPicker({
  side,
  transactions,
  accounts,
  onSettled,
  onManualEntry,
}: OutstandingSettlementPickerProps) {
  const { t: i18n, locale } = useLanguage();
  const tp = i18n.journalEntry.picker;

  const strategy = SETTLEMENT_KINDS[side];
  const isReceivable = side === 'receivable';
  const isDividend = side === 'dividend';
  // Arah jurnal: hutang & dividen sama-sama Dr kewajiban / Cr kas.
  const isPayable = !isReceivable;

  // Tab piutang: default ke tab yang ada isinya supaya user tidak mendarat di
  // daftar kosong padahal tab sebelah penuh.
  const tradeRows = useMemo(
    () => (isReceivable ? getOutstandingTransactions('receivable', transactions, 'trade') : []),
    [isReceivable, transactions]
  );
  const advanceRows = useMemo(
    () => (isReceivable ? getOutstandingTransactions('receivable', transactions, 'advance') : []),
    [isReceivable, transactions]
  );
  const [receivableTab, setReceivableTab] = useState<ReceivableKind>(() =>
    tradeRows.length > 0 ? 'trade' : advanceRows.length > 0 ? 'advance' : 'trade'
  );

  const [search, setSearch] = useState('');
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [partialMode, setPartialMode] = useState(false);
  const [partialAmount, setPartialAmount] = useState(0);
  const [partialDisplay, setPartialDisplay] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const cashAccount = useMemo(() => findDefaultCashAccount(accounts), [accounts]);

  const rows = useMemo(() => {
    if (!isReceivable) return getOutstandingTransactions(side, transactions);
    return receivableTab === 'advance' ? advanceRows : tradeRows;
  }, [isReceivable, side, transactions, receivableTab, advanceRows, tradeRows]);

  const filtered = useMemo(() => {
    const kw = search.trim().toLowerCase();
    if (!kw) return rows;
    return rows.filter(
      (t) =>
        (t.name ?? '').toLowerCase().includes(kw) ||
        (t.description ?? '').toLowerCase().includes(kw)
    );
  }, [rows, search]);

  /** Sisa outstanding sebuah transaksi, memperhitungkan cicilan sebelumnya. */
  const paymentsOf = (t: Transaction): Transaction[] => {
    const partialIds = getPartialSettlementIds(t);
    return transactions.filter((p) => partialIds.includes(p.id));
  };
  const outstandingOf = (t: Transaction): number => strategy.getOutstanding(t, paymentsOf(t));

  const resetRowState = () => {
    setPartialMode(false);
    setPartialAmount(0);
    setPartialDisplay('');
    setError('');
  };

  /** Buka baris pada mode tertentu; klik tombol yang sama lagi = tutup. */
  const openRow = (t: Transaction, mode: 'full' | 'partial') => {
    const alreadyOpen = selectedId === t.id && partialMode === (mode === 'partial');
    resetRowState();
    if (alreadyOpen) {
      setSelectedId(null);
      return;
    }
    setSelectedId(t.id);
    setPartialMode(mode === 'partial');
  };

  const closeRow = () => {
    setSelectedId(null);
    resetRowState();
  };

  const handleSubmit = async (original: Transaction, mode: 'full' | 'partial') => {
    const outstanding = outstandingOf(original);

    if (mode === 'partial') {
      if (partialAmount <= 0) {
        setError(tp.enterAmount);
        return;
      }
      if (partialAmount >= outstanding) {
        setError(tp.mustBeLessThan.replace('{amount}', formatCurrency(outstanding)));
        return;
      }
    }

    const settlementData =
      mode === 'partial'
        ? strategy.buildPartial(original, partialAmount, accounts)
        : strategy.buildFull(original, accounts, paymentsOf(original));

    setSubmitting(true);
    setError('');
    try {
      await settleTransaction({
        originalTransactionId: original.id,
        settlementData,
        partialAmount: mode === 'partial' ? partialAmount : undefined,
        outstandingAmount: outstanding,
      });
      toast.success(i18n.settlement.success[side][mode]);
      setSelectedId(null);
      resetRowState();
      await onSettled();
    } catch (err) {
      const msg = getErrorMessage(err, tp.failed);
      setError(msg);
      toast.error(msg);
    } finally {
      setSubmitting(false);
    }
  };

  /** Akun lawan yang akan dicatat — hutang didebit, piutang dikredit. */
  const counterAccountOf = (t: Transaction): { code?: string; name?: string } => {
    const acc = strategy.getSettledAccount(t).account;
    return { code: acc?.account_code, name: acc?.account_name };
  };

  return (
    <div className="card-static space-y-4 !p-4 md:!p-6">
      {/* Di HP keterangannya turun selebar kartu; di samping tombol ia terjepit. */}
      <div className="grid grid-cols-[1fr_auto] items-start gap-x-3 sm:flex sm:justify-between">
        <div className="contents sm:block">
          <h3 className="text-base font-semibold text-gray-800 dark:text-gray-100">
            {isDividend ? tp.dividendTitle : isPayable ? tp.payableTitle : tp.receivableTitle}
          </h3>
          <p className="col-span-2 row-start-2 text-xs text-gray-500 dark:text-gray-400 mt-0.5">
            {isDividend
              ? tp.dividendSubtitle
              : isPayable
                ? tp.payableSubtitle
                : tp.receivableSubtitle}
          </p>
        </div>
        <button
          type="button"
          onClick={onManualEntry}
          className="col-start-2 row-start-1 shrink-0 flex items-center gap-1.5 px-3 py-2 max-sm:-mr-3 max-sm:-mt-1.5 text-sm font-medium text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-xl transition-colors"
        >
          <PenLine className="w-4 h-4" />
          {tp.manualEntry}
        </button>
      </div>

      {/* Tab piutang usaha vs talangan — jurnalnya beda kategori (EARN vs FIN),
          jadi memisahkannya membantu user memastikan tagihan yang benar. */}
      {isReceivable && (
        <SegmentedToggle
          options={[
            { value: 'trade', label: `${tp.tabTrade} (${tradeRows.length})` },
            { value: 'advance', label: `${tp.tabAdvance} (${advanceRows.length})` },
          ]}
          value={receivableTab}
          onChange={(v) => {
            setReceivableTab(v);
            setSelectedId(null);
            resetRowState();
          }}
          className="max-[389px]:[&_button]:px-3 max-[389px]:[&_button]:text-xs"
        />
      )}

      {rows.length > 5 && (
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 dark:text-gray-500" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={tp.searchPlaceholder}
            className="input-search pl-9"
          />
        </div>
      )}

      {/* max-h + overflow-y-auto: daftar tagihan yang mengurus scroll-nya
          sendiri, bukan panel form-nya. Halaman Journal Entry scroll normal
          mengikuti dokumen, jadi tanpa batas tinggi di sini daftar panjang
          akan mendorong tombol simpan jauh ke bawah layar. */}
      <div className="max-h-[60vh] overflow-y-auto rounded-xl border border-gray-200 dark:border-gray-700 divide-y divide-gray-100 dark:divide-gray-700">
        {filtered.length === 0 && (
          <p className="px-4 py-6 text-sm text-center text-gray-500 dark:text-gray-400">
            {tp.noResults.replace('{keyword}', search)}
          </p>
        )}
        {filtered.map((t) => {
          const outstanding = outstandingOf(t);
          const counter = counterAccountOf(t);
          const isSelected = selectedId === t.id;
          const partialCount = getPartialSettlementIds(t).length;

          return (
            <div key={t.id}>
              {/* Dua aksi langsung di baris supaya jalur lunas maupun cicil
                  sama-sama 2 klik: pilih aksi → konfirmasi. Di bawah xl kedua
                  tombol turun ke baris sendiri: sebaris, judulnya tinggal ±40px
                  di HP. */}
              <div
                className={`flex flex-wrap items-center gap-x-3 gap-y-2.5 px-4 py-3 transition-colors xl:flex-nowrap ${
                  isSelected
                    ? 'bg-primary-50 dark:bg-primary-900/20'
                    : 'hover:bg-gray-50 dark:hover:bg-gray-700/50'
                }`}
              >
                <div className="min-w-0 flex-1">
                  {/* Judul = keterangan transaksi. Nama kontak turun ke sub —
                      satu kontak bisa punya banyak tagihan, jadi namanya saja
                      tidak membedakan baris mana yang mau dilunasi. */}
                  <p className="text-sm font-semibold text-gray-800 dark:text-gray-100 max-xl:line-clamp-2 xl:truncate">
                    {t.description || t.name || tp.untitled}
                  </p>
                  <div className="flex flex-wrap items-center gap-x-1.5 gap-y-1 min-w-0 text-xs text-gray-500 dark:text-gray-400 max-xl:mt-0.5 xl:flex-nowrap">
                    <span className="shrink-0">{formatDate(t.date, locale)}</span>

                    {t.description && t.name && (
                      <>
                        <span className="hidden text-gray-300 dark:text-gray-600 xl:inline">·</span>
                        {/* Chip netral — nama kontak dibaca sebagai entitas, bukan
                            bagian dari kalimat metadata di sebelahnya. */}
                        <span className="truncate px-1.5 py-0.5 rounded-md bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300 font-medium xl:shrink-0">
                          {t.name}
                        </span>
                      </>
                    )}

                    {/* Akunnya baru muat mulai xl; di bawah itu terbaca di jurnal
                        yang muncul begitu salah satu aksi dipilih. */}
                    {counter.code && (
                      <>
                        <span className="hidden text-gray-300 dark:text-gray-600 xl:inline">·</span>
                        <span className="hidden truncate xl:inline">
                          {/* Kode akun mono seperti di keterangan jurnal & buku besar */}
                          <span className="font-mono text-gray-400 dark:text-gray-500">
                            {counter.code}
                          </span>{' '}
                          {counter.name}
                        </span>
                      </>
                    )}

                    {partialCount > 0 && (
                      <>
                        <span className="hidden text-gray-300 dark:text-gray-600 xl:inline">·</span>
                        <span className="shrink-0">
                          {tp.installmentCount.replace('{count}', String(partialCount))}
                        </span>
                      </>
                    )}
                  </div>
                </div>

                <div className="shrink-0 text-right">
                  <p className="text-sm font-bold text-gray-800 dark:text-gray-100">
                    {formatCurrency(outstanding)}
                  </p>
                  <p className="text-[11px] text-gray-400 dark:text-gray-500">{tp.remaining}</p>
                </div>
                <div className="flex w-full items-center gap-1.5 xl:w-auto">
                  <button
                    type="button"
                    onClick={() => openRow(t, 'full')}
                    className={`flex-1 px-3 py-2.5 text-xs font-semibold rounded-lg border transition-colors xl:flex-none xl:py-1.5 ${
                      isSelected && !partialMode
                        ? 'border-emerald-500 text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-900/20'
                        : 'border-gray-300 dark:border-gray-600 text-emerald-600 dark:text-emerald-400 hover:bg-emerald-50 dark:hover:bg-emerald-900/20'
                    }`}
                  >
                    {isPayable ? tp.payFull : tp.receiveFull}
                  </button>
                  <button
                    type="button"
                    onClick={() => openRow(t, 'partial')}
                    className={`flex-1 px-3 py-2.5 text-xs font-semibold rounded-lg border transition-colors xl:flex-none xl:py-1.5 ${
                      isSelected && partialMode
                        ? 'border-primary-500 text-primary-600 dark:text-primary-400 bg-primary-50 dark:bg-primary-900/20'
                        : 'border-gray-300 dark:border-gray-600 text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700'
                    }`}
                  >
                    {isPayable ? tp.payPartial : tp.receivePartial}
                  </button>
                </div>
              </div>

              {isSelected && (
                <div className="px-4 pb-4 pt-1 space-y-3 bg-primary-50/50 dark:bg-primary-900/10">
                  {partialMode && (
                    <CurrencyInputWithCalculator
                      label={tp.amountLabel}
                      displayValue={partialDisplay}
                      onChange={(num, fmt) => {
                        setPartialAmount(num);
                        setPartialDisplay(fmt);
                        setError('');
                      }}
                      colorVariant="default"
                      autoFocus
                    />
                  )}

                  <div className="px-3 py-2 bg-white dark:bg-gray-800 rounded-md font-mono text-xs text-gray-600 dark:text-gray-300 border border-gray-200 dark:border-gray-700">
                    {isPayable ? (
                      <>
                        Dr {counter.code} – {counter.name} &nbsp;|&nbsp; Cr{' '}
                        {cashAccount?.account_code ?? '1200'} – {cashAccount?.account_name ?? 'Bank'}{' '}
                        &nbsp;|&nbsp; {formatCurrency(partialMode ? partialAmount : outstanding)}
                      </>
                    ) : (
                      <>
                        Dr {cashAccount?.account_code ?? '1200'} –{' '}
                        {cashAccount?.account_name ?? 'Bank'} &nbsp;|&nbsp; Cr {counter.code} –{' '}
                        {counter.name} &nbsp;|&nbsp;{' '}
                        {formatCurrency(partialMode ? partialAmount : outstanding)}
                      </>
                    )}
                  </div>

                  {error && <p className="text-xs text-red-500 dark:text-red-400">{error}</p>}

                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => handleSubmit(t, partialMode ? 'partial' : 'full')}
                      disabled={submitting}
                      className={`${partialMode ? 'btn-primary-glow' : 'btn-emerald-glow'} flex-1 whitespace-nowrap`}
                    >
                      {submitting
                        ? tp.processing
                        : partialMode
                          ? tp.recordPayment
                          : isPayable
                            ? tp.payFull
                            : tp.receiveFull}
                    </button>
                    <button
                      type="button"
                      onClick={closeRow}
                      disabled={submitting}
                      className="btn-ghost sm:flex-1"
                    >
                      {tp.cancel}
                    </button>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
