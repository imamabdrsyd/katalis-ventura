/**
 * Rincian "dari mana angka ini" untuk popup kartu KPI dashboard.
 *
 * Tidak ada rumus akuntansi baru di sini. Semua langkah diturunkan dari fungsi di
 * `calculations.ts` yang juga menghasilkan angka di kartunya, dan jumlah langkah
 * selalu sama dengan angka itu (dijaga `tests/unit/dashboardBreakdown.test.ts`).
 */

import type { FinancialSummary, Transaction } from '@/types';
import {
  calculateCashFlow,
  calculateFinancialSummary,
  extractIncomeStatementLineItems,
  type AccountLineItem,
} from '@/lib/calculations';

/** Di bawah setengah rupiah dianggap nol: tampilannya dibulatkan ke rupiah penuh. */
const ROUNDING = 0.5;

const isZero = (amount: number) => Math.abs(amount) < ROUNDING;

/** Satu langkah yang menambah (+) atau mengurangi (−) angka berjalan. */
export interface BreakdownStep<Key extends string> {
  key: Key;
  delta: number;
}

// ─────────────────── Laba/Rugi ───────────────────

export type ProfitStepKey = 'revenue' | 'cogs' | 'opex' | 'depreciation' | 'interest' | 'tax';

/** Pendapatan lalu tiap kelompok biaya. Jumlahnya = `summary.netProfit`. */
export function profitSteps(summary: FinancialSummary): BreakdownStep<ProfitStepKey>[] {
  const costs: BreakdownStep<ProfitStepKey>[] = [
    { key: 'cogs', delta: -summary.totalVar },
    { key: 'opex', delta: -summary.totalOpex },
    { key: 'depreciation', delta: -summary.totalDepreciation },
    { key: 'interest', delta: -summary.totalInterest },
    { key: 'tax', delta: -summary.totalTax },
  ];
  return [{ key: 'revenue', delta: summary.totalEarn }, ...costs.filter((s) => !isZero(s.delta))];
}

/** Nama akun di balik tiap langkah laba, dari nominal terbesar. */
export function profitStepAccounts(
  transactions: Transaction[]
): Partial<Record<ProfitStepKey, string[]>> {
  const items = extractIncomeStatementLineItems(transactions);
  const names = (lines: AccountLineItem[]) =>
    [...lines].sort((a, b) => Math.abs(b.total) - Math.abs(a.total)).map((l) => l.accountName);
  return {
    revenue: names(items.revenue),
    cogs: names(items.cogs),
    opex: names(items.opex),
    interest: names(items.interest),
    tax: names(items.tax),
  };
}

// ─────────────────── Saldo Kas ───────────────────

export type CashStepKey = 'settingsCapital' | 'financing' | 'investing' | 'operating' | 'other';

/**
 * Saldo kas dipecah per aktivitas, sejak transaksi pertama. Jumlahnya = `cashBalance`.
 *
 * Bisnis yang modalnya hanya diisi di pengaturan (tanpa jurnal) mendapat tambahan
 * kas sebesar modal itu di `calculateBalanceSheet`. Tambahan itu tidak punya
 * transaksi, jadi ditampilkan sebagai langkah sendiri.
 */
export function cashSteps(
  transactions: Transaction[],
  cashBalance: number,
  settingsCapital: number
): BreakdownStep<CashStepKey>[] {
  const flow = calculateCashFlow(transactions);
  const unexplained = cashBalance - flow.netCashFlow;
  const isSettingsCapital = settingsCapital > 0 && isZero(unexplained - settingsCapital);

  const steps: BreakdownStep<CashStepKey>[] = [
    { key: 'settingsCapital', delta: isSettingsCapital ? unexplained : 0 },
    { key: 'financing', delta: flow.financing },
    { key: 'investing', delta: flow.investing },
    { key: 'operating', delta: flow.operating },
    { key: 'other', delta: isSettingsCapital ? 0 : unexplained },
  ];
  return steps.filter((s) => !isZero(s.delta));
}

// ─────────────────── Pendapatan ───────────────────

export interface RevenueSource {
  label: string;
  amount: number;
  transactionCount: number;
}

export interface RevenueSources {
  sources: RevenueSource[];
  /** Sumber di luar yang terbesar, digabung jadi satu. */
  rest: { amount: number; sourceCount: number } | null;
  /** Transaksi yang benar-benar menambah/mengurangi pendapatan. */
  transactionCount: number;
}

/**
 * Pendapatan dikelompokkan per akun. Kalau semuanya masuk ke satu akun, rincian
 * per akun tidak menjelaskan apa-apa, jadi dikelompokkan per nama di transaksinya.
 */
export function revenueSources(
  transactions: Transaction[],
  unnamedLabel: string,
  limit = 5
): RevenueSources {
  const byAccount = extractIncomeStatementLineItems(transactions).revenue;
  const contributing = new Set(byAccount.flatMap((item) => item.transactions));

  const grouped: RevenueSource[] =
    byAccount.length > 1
      ? byAccount.map((item) => ({
          label: item.accountName,
          amount: item.total,
          transactionCount: item.transactions.length,
        }))
      : groupByName([...contributing], unnamedLabel);

  const sorted = grouped.filter((s) => !isZero(s.amount)).sort((a, b) => b.amount - a.amount);
  // "1 sumber lain" tidak lebih ringkas daripada menyebut sumbernya.
  const sources = sorted.length <= limit + 1 ? sorted : sorted.slice(0, limit);
  const hidden = sorted.slice(sources.length);

  return {
    sources,
    rest: hidden.length > 0
      ? { amount: hidden.reduce((sum, s) => sum + s.amount, 0), sourceCount: hidden.length }
      : null,
    transactionCount: contributing.size,
  };
}

function groupByName(transactions: Transaction[], unnamedLabel: string): RevenueSource[] {
  const groups = new Map<string, RevenueSource>();
  for (const t of transactions) {
    const label = t.name?.trim() || unnamedLabel;
    const group = groups.get(label) ?? { label, amount: 0, transactionCount: 0 };
    group.amount += calculateFinancialSummary([t]).totalEarn;
    group.transactionCount += 1;
    groups.set(label, group);
  }
  return [...groups.values()];
}

// ─────────────────── Tata letak ilustrasi ───────────────────

/** Posisi satu batang, dalam persen lebar bidang gambar. */
export interface WaterfallBar {
  left: number;
  width: number;
  /** Nilai berjalan setelah langkah ini: titik sambung ke batang berikutnya. */
  end: number;
}

export interface WaterfallLayout {
  bars: WaterfallBar[];
  total: WaterfallBar;
  /** Posisi garis nol. Lebih dari 0 berarti ada nilai berjalan yang minus. */
  zero: number;
}

/** Susun langkah jadi batang air terjun: tiap batang mulai di ujung batang sebelumnya. */
export function layoutWaterfall(deltas: number[]): WaterfallLayout {
  const running = [0];
  for (const delta of deltas) running.push(running[running.length - 1] + delta);

  const min = Math.min(...running);
  const range = Math.max(...running) - min || 1;
  const position = (value: number) => ((value - min) / range) * 100;
  const bar = (from: number, to: number): WaterfallBar => ({
    left: position(Math.min(from, to)),
    width: (Math.abs(to - from) / range) * 100,
    end: position(to),
  });

  return {
    bars: deltas.map((_, i) => bar(running[i], running[i + 1])),
    total: bar(0, running[running.length - 1]),
    zero: position(0),
  };
}

/** Isi (0–1) tiap kotak dari 100 kotak untuk sebuah persentase; tandanya diabaikan. */
export function percentCells(percent: number): number[] {
  return Array.from({ length: 100 }, (_, i) => Math.min(1, Math.max(0, Math.abs(percent) - i)));
}
