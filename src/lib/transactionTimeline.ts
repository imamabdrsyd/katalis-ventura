/**
 * Susunan data tampilan Timeline di /transactions: transaksi → bulan → hari,
 * plus kalimat pendek "uangnya ke mana" untuk tiap transaksi.
 *
 * Tanpa React supaya bisa diuji (`tests/unit/transactionTimeline.test.ts`).
 * Tidak ada rumus kas baru: semuanya lewat `getNetCashChange()`.
 */

import type { Account, Transaction } from '@/types';
import {
  getCashDirection,
  getNetCashChange,
  isCashAccount,
  type CashDirection,
} from '@/lib/accounting/classification';
import { getSettlementKind } from '@/lib/accounting/guidance/settlement';
import { isSettled, isSettlementEntry } from '@/lib/accounting/guidance/settlementCore';
import { isPresent } from '@/lib/utils';

// ─────────────────── Bulan & hari ───────────────────

export interface TimelineDay {
  /** YYYY-MM-DD */
  date: string;
  transactions: Transaction[];
  /** Jumlah hari kosong antara hari ini dan hari sebelumnya yang punya transaksi. */
  emptyDaysBefore: number;
}

export interface TimelineMonth {
  /** YYYY-MM */
  key: string;
  days: TimelineDay[];
  /** Jumlah transaksi sebulan penuh, termasuk hari yang belum dirender. */
  count: number;
  /** Kas masuk/keluar sebulan penuh. Hanya transaksi posted, sama dengan laporan Arus Kas. */
  cashIn: number;
  cashOut: number;
}

/** Tanggal 'YYYY-MM-DD' sebagai tengah malam UTC, supaya tidak bergeser zona waktu. */
export function parseDay(date: string): Date {
  return new Date(`${date.slice(0, 10)}T00:00:00Z`);
}

/** Selisih hari kalender `a − b`. */
export function daysBetween(a: string, b: string): number {
  return Math.round((parseDay(a).getTime() - parseDay(b).getTime()) / 86_400_000);
}

/** Kelompokkan transaksi (urut terbaru dulu) per bulan lalu per hari. */
export function buildTimeline(transactions: Transaction[]): TimelineMonth[] {
  const months: TimelineMonth[] = [];
  let previous: TimelineDay | undefined;

  for (const t of transactions) {
    const date = t.date.slice(0, 10);
    const key = date.slice(0, 7);

    let month = months.at(-1);
    if (month?.key !== key) {
      month = { key, days: [], count: 0, cashIn: 0, cashOut: 0 };
      months.push(month);
    }

    let day = month!.days.at(-1);
    if (day?.date !== date) {
      day = { date, transactions: [], emptyDaysBefore: 0 };
      if (previous) previous.emptyDaysBefore = Math.max(0, daysBetween(previous.date, date) - 1);
      month!.days.push(day);
      previous = day;
    }

    day!.transactions.push(t);
    month!.count += 1;
    if (t.status === 'posted') {
      const net = getNetCashChange(t);
      if (net > 0) month!.cashIn += net;
      else month!.cashOut -= net;
    }
  }

  return months;
}

/**
 * Potong timeline setelah `limit` transaksi, tapi selalu di batas hari: satu
 * hari tidak pernah tampil separuh. Total bulan tetap angka sebulan penuh.
 */
export function limitTimeline(months: TimelineMonth[], limit: number): { months: TimelineMonth[]; shown: number } {
  const visible: TimelineMonth[] = [];
  let shown = 0;
  for (const month of months) {
    if (shown >= limit) break;
    const days: TimelineDay[] = [];
    for (const day of month.days) {
      if (shown >= limit) break;
      days.push(day);
      shown += day.transactions.length;
    }
    visible.push({ ...month, days });
  }
  return { months: visible, shown };
}

/** Jumlah transaksi dari yang terbaru sampai akhir bulan `key` — batas render untuk lompat bulan. */
export function countThroughMonth(months: TimelineMonth[], key: string): number {
  let total = 0;
  for (const month of months) {
    total += month.count;
    if (month.key === key) return total;
  }
  return total;
}

// ─────────────────── Uangnya ke mana ───────────────────

export type TimelineFlow =
  /** Kas bertambah/berkurang. `cash` diisi bila jumlahnya beda dari `amount` (mis. dipotong komisi). */
  | { kind: 'in' | 'out'; account: string; cash?: number }
  /** Pindah antar rekening kas sendiri. */
  | { kind: 'transfer'; from: string; to: string }
  /** Kas tidak bergerak: akun lawannya (piutang, hutang, persediaan), null bila draft tanpa akun. */
  | { kind: 'none'; account: string | null };

interface Line {
  account: Account | undefined;
  debit: number;
  credit: number;
}

function journalOf(t: Transaction): Line[] {
  if (t.journal_lines?.length) {
    return t.journal_lines.map((l) => ({ account: l.account, debit: l.debit_amount, credit: l.credit_amount }));
  }
  if (!t.debit_account && !t.credit_account) return [];
  return [
    { account: t.debit_account, debit: t.amount, credit: 0 },
    { account: t.credit_account, debit: 0, credit: t.amount },
  ];
}

export function describeFlow(t: Transaction): TimelineFlow {
  const lines = journalOf(t);
  const cashLines = lines.filter((l) => isCashAccount(l.account));
  const cashNames = (side: 'debit' | 'credit') =>
    cashLines.filter((l) => l[side] > 0).map((l) => l.account?.account_name).filter(isPresent).join(', ');

  const net = getNetCashChange(t);
  if (net !== 0) {
    const cash = Math.abs(net);
    return {
      kind: net > 0 ? 'in' : 'out',
      account: cashNames(net > 0 ? 'debit' : 'credit'),
      cash: Math.abs(cash - t.amount) < 0.5 ? undefined : cash,
    };
  }
  if (cashLines.length > 0) return { kind: 'transfer', from: cashNames('credit'), to: cashNames('debit') };

  const side = t.category === 'EARN' ? 'debit' : 'credit';
  const [largest] = lines.filter((l) => l[side] > 0).sort((a, b) => b[side] - a[side]);
  return { kind: 'none', account: largest?.account?.account_name ?? null };
}

/** Arah simpul di garis waktu. Draft tanpa akun memakai tebakan kategori, seperti panel kontak. */
export function flowDirection(t: Transaction, flow: TimelineFlow): CashDirection {
  if (flow.kind === 'in' || flow.kind === 'out') return flow.kind;
  return flow.kind === 'none' && flow.account === null ? getCashDirection(t) : 'neutral';
}

/**
 * Status piutang/hutang/dividen sebuah transaksi: ID transaksi pelunasnya,
 * 'unsettled', atau null bila memang tidak ada yang perlu dilunasi.
 * Aturannya sama dengan tab "Belum Lunas".
 */
export function settlementStatus(t: Transaction): { settledBy: string } | 'unsettled' | null {
  if (isSettled(t)) return { settledBy: t.meta!.settled_by_transaction_id! };
  if (isSettlementEntry(t) || getSettlementKind(t) === null) return null;
  return 'unsettled';
}
