import { describe, expect, it, vi } from 'vitest';

// Tangkap output PDF alih-alih mengunduh. jsPDF tidak mengompresi stream secara
// default, jadi teks yang dicetak bisa dicari langsung sebagai `(teks) Tj`.
const saved = vi.hoisted(() => ({ name: '', pdf: '' }));

vi.mock('jspdf', async (importOriginal) => {
  const mod = await importOriginal<typeof import('jspdf')>();
  const Real = mod.default;
  function CapturingPDF(...args: ConstructorParameters<typeof Real>) {
    const doc = new Real(...args);
    doc.save = ((name: string) => {
      saved.name = name;
      saved.pdf = doc.output();
    }) as typeof doc.save;
    return doc;
  }
  return { ...mod, default: CapturingPDF };
});

import {
  exportBalanceSheetToPDF,
  exportCashFlowToPDF,
  exportIncomeStatementToPDF,
  exportSCEToPDF,
  exportSelectedTransactionsToPDF,
} from '@/lib/export';
import type { BalanceSheetData, FinancialSummary, SCEData, Transaction } from '@/types';

/** Teks yang benar-benar tercetak (operator Tj) di seluruh halaman. */
const printed = () => [...saved.pdf.matchAll(/\((.*?)\) Tj/g)].map((m) => m[1]);
const pageCount = () => (saved.pdf.match(/\/Type \/Page\n/g) ?? []).length;

function expectReportChrome(title: string, periodLine: string) {
  const text = printed();
  expect(text).toContain(title);
  expect(text).toContain('Villa Ubud');
  expect(text).toContain(periodLine);
  expect(text.some((t) => t.startsWith('Dicetak oleh AXION pada '))).toBe(true);
  expect(text).toContain(`Halaman 1 dari ${pageCount()}`);
}

const summary = {
  totalEarn: 125_000_000, totalVar: 40_000_000, grossProfit: 85_000_000, totalOpex: 30_500_000,
  totalDepreciation: 2_500_000, totalInterest: 1_200_000, totalTax: 3_000_000, netProfit: 47_800_000,
} as FinancialSummary;

describe('export PDF laporan (header, tabel, footer bersama)', () => {
  it('Laba Rugi: pengurang dalam kurung + baris margin', async () => {
    await exportIncomeStatementToPDF('Villa Ubud', 'Jan 2026', summary);

    expect(saved.name).toBe('Laporan-Laba-Rugi-Villa Ubud-Jan 2026.pdf');
    expectReportChrome('LAPORAN LABA RUGI', 'Periode: Jan 2026');
    const text = printed();
    expect(text).toContain('LABA BERSIH');
    // Kolom jumlah tepat setelah labelnya; kurung di-escape di literal string PDF.
    const amountAfter = (label: string) => text[text.indexOf(label) + 1];
    expect(amountAfter('TOTAL HARGA POKOK PENJUALAN')).toMatch(/^\\\(Rp.40\.000\.000\\\)$/);
    expect(amountAfter('TOTAL PENDAPATAN')).toMatch(/^Rp.125\.000\.000$/);
    expect(amountAfter('    Margin kotor')).toBe('68.00%');
  });

  it('Arus Kas & Neraca memakai tabel yang sama', async () => {
    await exportCashFlowToPDF('Villa Ubud', '2026', {
      operating: 40_000_000, investing: -10_000_000, financing: 5_000_000,
      netCashFlow: 35_000_000, openingBalance: 15_000_000, closingBalance: 50_000_000,
    });
    expectReportChrome('LAPORAN ARUS KAS', 'Periode: 2026');
    expect(printed()).toContain('SALDO AKHIR');

    await exportBalanceSheetToPDF('Villa Ubud', '31 Des 2026', {
      assets: {
        cash: 50_000_000, inventory: 0, receivables: 0, otherCurrentAssets: 0, totalCurrentAssets: 50_000_000,
        fixedAssets: 0, accumulatedDepreciation: 0, totalFixedAssets: 0, totalAssets: 50_000_000,
      },
      liabilities: { loans: 10_000_000, totalLiabilities: 10_000_000 },
      equity: { capital: 30_000_000, retainedEarnings: 10_000_000, totalEquity: 40_000_000 },
    } as BalanceSheetData);
    expectReportChrome('NERACA', 'Per: 31 Des 2026');
    expect(printed()).toEqual(expect.arrayContaining(['Seimbang', 'Aset = Liabilitas + Ekuitas']));
  });

  it('Perubahan Ekuitas: header & footer bersama', async () => {
    await exportSCEToPDF('Villa Ubud', '2026', {
      periodStart: '2026-01-01', periodEnd: '2026-12-31', owners: [],
      retainedOpening: 0, netIncome: 1_000_000, dividendsDeclared: 0, retainedClosing: 1_000_000,
      dividendReconciliation: [], totalEquityOpening: 0, totalEquityClosing: 1_000_000, isReconciled: true,
    } as SCEData);
    expectReportChrome('LAPORAN PERUBAHAN EKUITAS', 'Periode: 2026');
  });

  it('daftar transaksi: footer tercetak di setiap halaman', async () => {
    const txs = Array.from({ length: 120 }, (_, i) => ({
      id: `t${i}`, date: '2026-03-01', name: 'Vendor', description: `Transaksi ${i}`, amount: 100_000, meta: {},
    })) as unknown as Transaction[];
    await exportSelectedTransactionsToPDF('Villa Ubud', 'Daftar Beban', undefined, txs);

    const pages = pageCount();
    expect(pages).toBeGreaterThan(1);
    for (let i = 1; i <= pages; i++) expect(printed()).toContain(`Halaman ${i} dari ${pages}`);
  });
});
