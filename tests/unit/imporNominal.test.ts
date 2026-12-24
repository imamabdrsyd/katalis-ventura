/** Nominal dari file impor tersimpan sebesar yang tertulis di file (Issue #61). */
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';
import * as XLSX from 'xlsx';
import { parseExcelFile } from '@/lib/import/excelParser';
import { validateRowsSmart } from '@/lib/import/excelValidator';
import { parseImportAmount } from '@/lib/import/importAmount';

beforeAll(() => {
  vi.stubGlobal(
    'FileReader',
    class {
      onload?: (event: { target: { result: ArrayBuffer } }) => void;
      readAsArrayBuffer(file: File) {
        void file.arrayBuffer().then((result) => this.onload?.({ target: { result } }));
      }
    }
  );
});
afterAll(() => vi.unstubAllGlobals());

const HEADERS = ['Tanggal', 'Keterangan', 'Jumlah'];
const amounts = async (file: File) => (await parseExcelFile(file)).map((row) => parseImportAmount(row.amount));

it.each<[unknown, number]>([
  ['1500000', 1_500_000], [1500000.5, 1500000.5],
  ['1.500.000', 1_500_000], ['1,500,000', 1_500_000],
  ['1.500.000,00', 1_500_000], ['1,500,000.00', 1_500_000],
  ['1.500.000,5', 1500000.5], ['1,500,000.75', 1500000.75],
  ['1.500', 1500], ['1,500', 1500], ['150.000', 150_000],
  ['1500.50', 1500.5], ['1500,5', 1500.5], ['1500000.123', 1500000.123],
  ['0,125', 0.125], ['0.125', 0.125], ['1.1250', 1.125], ['2,5', 2.5], ['.5', 0.5],
  ['Rp1.500.000', 1_500_000], ['Rp. 1.500.000,-', 1_500_000], ['IDR 1,500,000.00', 1_500_000],
  ['$1,234.56', 1234.56], [' Rp1,500,000.00 ', 1_500_000], ['1.500.000 IDR', 1_500_000],
  ['1 500 000', 1_500_000], ["1'500'000", 1_500_000], ['1,50,000', 150_000], ['10 pcs', 10],
  ['1,5E+06', 1_500_000], ['-1.500.000', -1_500_000], ['-Rp1.500', -1500], ['(1.500.000,00)', -1_500_000],
])('%j dibaca %d', (written, amount) => {
  expect(parseImportAmount(written)).toBe(amount);
});

it.each(['', '-', 'abc', '1,5 juta', '500rb', '2jt', '1.500.00', '12/05', '1.5.2026', null, undefined])(
  '%j ditolak, bukan ditebak',
  (written) => {
    expect(parseImportAmount(written)).toBeNaN();
    expect(
      validateRowsSmart([{ date: '2026-01-05', description: 'Sewa', amount: written } as never]).validCount
    ).toBe(0);
  }
);

describe('file sungguhan', () => {
  const written = ['1.500.000,00', '1,500,000.00', '1.500', '1,500', '1500.5', 'Rp 250.000'];
  const expected = [1_500_000, 1_500_000, 1500, 1500, 1500.5, 250_000];

  it('CSV', async () => {
    const lines = written.map((amount) => `05/01/2026;Sewa;${amount}`);
    expect(await amounts(new File([[HEADERS.join(';'), ...lines].join('\n')], 'a.csv'))).toEqual(expected);
  });

  it('.xls berisi tabel HTML', async () => {
    const row = (cells: string[]) => `<tr>${cells.map((cell) => `<td>${cell}</td>`).join('')}</tr>`;
    const html = `<html><table>${row(HEADERS)}${written.map((a) => row(['05/01/2026', 'Sewa', a])).join('')}</table></html>`;
    expect(await amounts(new File([html], 'a.xls'))).toEqual(expected);
  });

  it.each<[string, number, number]>([
    ['General', 1_500_000, 1_500_000], ['General', 1.125, 1.125], ['General', 1500.5, 1500.5],
    ['#,##0', 1_500_000, 1_500_000], ['#,##0.00', 1_500_000, 1_500_000], ['#,##0.000', 1500, 1500],
    ['_("Rp"* #,##0.00_)', 1_500_000, 1_500_000], ['0.00E+00', 1_234_567, 1_234_567],
    ['#,##0', 33333.3333, 33333], ['#,##0.00', 33333.3333, 33333.33],
  ])('Excel berformat %s: %d', async (format, value, amount) => {
    const sheet = XLSX.utils.aoa_to_sheet([HEADERS, ['05/01/2026', 'Sewa', value]]);
    sheet.C2.z = format;
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, sheet, 'Sheet1');
    expect(await amounts(new File([XLSX.write(workbook, { type: 'array' })], 'a.xlsx'))).toEqual([amount]);
  });
});
