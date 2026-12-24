/**
 * Tanggal dari file impor tersimpan persis seperti yang tertulis di file (Issue #60).
 * File sungguhan dibaca lewat jalur yang sama dengan halaman Transaksi, di tiga zona
 * waktu Indonesia, karena semuanya berjalan di browser pengguna.
 */
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';
import * as XLSX from 'xlsx';
import { parseExcelFile, parseExcelRaw } from '@/lib/import/excelParser';
import { validateRowsSmart } from '@/lib/import/excelValidator';
import { parseImportAmount } from '@/lib/import/importAmount';
import { detectDateOrder, normalizeRowDates, parseImportDate } from '@/lib/import/importDate';
import { parseSheetValues } from '@/lib/import/sheetsParser';

const HEADERS = ['Tanggal', 'Keterangan', 'Jumlah'];

const textFile = (dates: string[], name = 'impor.csv', separator = ',') =>
  new File(
    [[HEADERS, ...dates.map((date) => [`"${date}"`, 'Bayar listrik', '150000'])].map((row) => row.join(separator)).join('\n')],
    name
  );

/** File Excel dengan tanggal yang sama di tiap baris, dalam format sel yang berbeda-beda. */
function excelFile(serial: number, formats: string[], bookType: XLSX.BookType = 'xlsx', date1904 = false) {
  const sheet = XLSX.utils.aoa_to_sheet([HEADERS, ...formats.map(() => [serial, 'Bayar listrik', 150000])]);
  formats.forEach((format, i) => (sheet[`A${i + 2}`].z = format));
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, sheet, 'Sheet1');
  if (date1904) workbook.Workbook = { WBProps: { date1904 } };
  return new File([XLSX.write(workbook, { type: 'array', bookType })], `impor.${bookType === 'xlsx' ? 'xlsx' : 'xls'}`);
}

/** Tanggal yang disimpan per baris, atau 'ditolak'. */
async function importDates(file: File): Promise<string[]> {
  const { validRows, invalidRows } = validateRowsSmart(normalizeRowDates(await parseExcelFile(file)));
  return [...validRows, ...invalidRows]
    .sort((a, b) => a.row - b.row)
    .map(({ valid, data }) => (valid ? data.date : 'ditolak'));
}

const ORIGINAL_TZ = process.env.TZ;
beforeAll(() => {
  vi.useFakeTimers({ toFake: ['Date'], now: new Date('2026-12-24T07:00:00Z') });
  // Vitest berjalan di Node, yang punya File tapi tidak punya FileReader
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
afterAll(() => {
  process.env.TZ = ORIGINAL_TZ;
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

describe.each(['Asia/Jakarta', 'Asia/Makassar', 'Asia/Jayapura'])('di %s', (zone) => {
  beforeAll(() => {
    process.env.TZ = zone;
  });

  it('CSV: semua cara menulis 5 Januari 2026 tersimpan 5 Januari', async () => {
    const written = [
      '2026-01-05', '2026/01/05', '05/01/2026', '5/1/2026', '5/1/26', '05-01-2026', '05.01.2026',
      '5 Jan 2026', '5 Januari 2026', '05-Jan-26', "5 Jan '26", 'January 5, 2026', 'Senin, 5 Januari 2026',
      '05/01/2026 08:30', '05/01/2026 08.30', '2026-01-05 23:59:59', '2026-01-05T00:00:00',
    ];
    expect(await importDates(textFile(written))).toEqual(written.map(() => '2026-01-05'));
  });

  it('CSV: nama bulan Indonesia dan singkatannya', async () => {
    const written = {
      '2 Pebruari 2026': '2026-02-02', '3 Mar 2026': '2026-03-03', '1 Mei 2026': '2026-05-01',
      '17 Agustus 2026': '2026-08-17', '17 Agt 2026': '2026-08-17', '17 Ags 2026': '2026-08-17',
      '9 Okt 2026': '2026-10-09', '10 Nop 2026': '2026-11-10', '25 Des 2025': '2025-12-25',
    };
    expect(await importDates(textFile(Object.keys(written)))).toEqual(Object.values(written));
  });

  it('CSV Amerika dikenali dari tanggal di atas 12, dan berlaku untuk seluruh file', async () => {
    expect(await importDates(textFile(['01/05/2026', '01/15/2026', '12/31/2025']))).toEqual([
      '2026-01-05', '2026-01-15', '2025-12-31',
    ]);
  });

  it('CSV: jam dengan zona tertulis dihitung ke hari pengguna', async () => {
    expect(
      await importDates(textFile(['2026-01-04T23:30:00Z', '2026-01-05T00:00:00.000Z', '2026-01-05 08:30:00 +0700', '2026-01-04 20:00 UTC']))
    ).toEqual(Array(4).fill('2026-01-05'));
  });

  it.each([
    ['.xlsx', 'xlsx', 46027, false],
    ['.xls', 'biff8', 46027, false],
    ['pukul 23.45', 'xlsx', 46027.99, false],
    ['Excel Mac lama (1904)', 'xlsx', 46027 - 1462, true],
  ] as const)('sel tanggal Excel %s: format sel tidak mengubah tanggalnya', async (_label, bookType, serial, date1904) => {
    const formats = [
      'm/d/yy', 'm/d/yy h:mm', 'dd/mm/yyyy', 'd/m/yyyy', 'mm/dd/yyyy', 'yyyy-mm-dd', 'dd-mm-yyyy',
      'dd-mmm-yy', 'd mmmm yyyy', '[$-421]dddd, d mmmm yyyy;@',
    ];
    expect(await importDates(excelFile(serial, formats, bookType, date1904))).toEqual(formats.map(() => '2026-01-05'));
  });

  it('nomor tanggal dari Google Sheets', () => {
    const { parsed } = parseSheetValues([HEADERS, [46027, 'Bayar listrik', 150000], [46027.99, 'Bayar air', 80000]]);
    expect(normalizeRowDates(parsed).map((row) => row.date)).toEqual(['2026-01-05', '2026-01-05']);
  });
});

it('tanggal yang tidak terbaca ditolak dengan teks aslinya, bukan dikira-kira', async () => {
  const written = [
    '31/02/2026', '13/13/2026', 'Januari 2026', '15 Januari', '2026', '46027', 'kemarin', '5 Foo 2026', '05/01/2026 - 09/01/2026',
  ];
  const { validCount, invalidRows } = validateRowsSmart(normalizeRowDates(await parseExcelFile(textFile(written))));
  expect(validCount).toBe(0);
  expect(invalidRows.map((row) => row.data.date)).toEqual(written);
  expect(invalidRows.every((row) => row.errors[0].message.startsWith('Invalid date format'))).toBe(true);
});

it('angka yang bukan nomor tanggal ditolak tanpa menggagalkan seluruh file', async () => {
  const numbers = [20260115, 1_500_000_000, -5];
  const { parsed } = parseSheetValues([HEADERS, ...numbers.map((number) => [number, 'Bayar listrik', 150000])]);
  expect(validateRowsSmart(normalizeRowDates(parsed)).invalidRows.map((row) => row.data.date)).toEqual(numbers);
  expect(await importDates(excelFile(1_500_000_000, ['dd/mm/yyyy']))).toEqual(['ditolak']);
});

it('batas 10 tahun ke belakang dan 1 tahun ke depan', async () => {
  expect(await importDates(textFile(['2016-12-23', '2016-12-24', '2027-12-24', '2027-12-25']))).toEqual([
    'ditolak', '2016-12-24', '2027-12-24', 'ditolak',
  ]);
});

describe('kolom selain tanggal tidak berubah', () => {
  it('CSV: nominal dan keterangan yang mirip tanggal', async () => {
    const rows = await parseExcelFile(
      new File(['Tanggal;Keterangan;Jumlah\n05/01/2026;April 2026;1.500.000\n="06/01/2026";1-2-2026;Rp250.000\n'], 'impor.csv')
    );
    expect(rows).toMatchObject([
      { date: '05/01/2026', description: 'April 2026', amount: '1.500.000' },
      { date: '06/01/2026', description: '1-2-2026', amount: 'Rp250.000' },
    ]);
  });

  it('.xls berisi tabel HTML: nominal berdesimal tetap dibaca sebagai angka', async () => {
    const cells = (...values: string[]) => `<tr>${values.map((value) => `<td>${value}</td>`).join('')}</tr>`;
    const html = `<html><body><table>${cells(...HEADERS)}${cells('05/01/2026', 'Sewa', '1,500,000.00')}${cells('15/01/2026', 'Gaji', '2.000.000')}</table></body></html>`;
    const rows = normalizeRowDates(await parseExcelFile(new File([html], 'mutasi.xls')));
    expect(rows.map((row) => [row.date, parseImportAmount(row.amount)])).toEqual([
      ['2026-01-05', 1_500_000],
      ['2026-01-15', 2_000_000],
    ]);
  });

  it('.xls berisi teks dengan pemisah tab', async () => {
    expect(await importDates(textFile(['05/01/2026', '2026-01-15'], 'impor.xls', '\t'))).toEqual(['2026-01-05', '2026-01-15']);
  });

  it('Excel: jam dan mata uang', async () => {
    const sheet = XLSX.utils.aoa_to_sheet([['Tanggal', 'Jam', 'Jumlah', 'Keterangan'], [46027, 0.35, 1500000, 'Sewa']]);
    Object.assign(sheet.A2, { z: 'd/m/yyyy' });
    Object.assign(sheet.B2, { z: 'hh:mm' });
    Object.assign(sheet.C2, { z: '"Rp"#,##0;[Red]"Rp"#,##0' });
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, sheet, 'Sheet1');
    const { headers, rows } = await parseExcelRaw(new File([XLSX.write(workbook, { type: 'array' })], 'impor.xlsx'));
    expect(headers).toEqual(['Tanggal', 'Jam', 'Jumlah', 'Keterangan']);
    expect(rows).toEqual([{ Tanggal: '2026-01-05', Jam: '08:24', Jumlah: 'Rp1,500,000', Keterangan: 'Sewa' }]);
  });

  it('file kosong dan file yang hanya berisi judul kolom', async () => {
    expect(await parseExcelFile(new File([''], 'kosong.csv'))).toEqual([]);
    expect(await parseExcelFile(new File([HEADERS.join(',')], 'judul.csv'))).toEqual([]);
  });
});

describe('urutan hari dan bulan', () => {
  it.each([
    ['semuanya ambigu: hari dulu', ['05/01/2026', '06/02/2026'], 'dmy'],
    ['ada angka pertama di atas 12', ['05/01/2026', '15/01/2026'], 'dmy'],
    ['ada angka kedua di atas 12', ['01/05/2026', '01/15/2026'], 'mdy'],
    ['dua-duanya ada: hari dulu', ['15/01/2026', '01/15/2026'], 'dmy'],
    ['bukan tanggal angka', ['2026-01-15', '5 Januari 2026', '', 46027, null], 'dmy'],
  ])('%s', (_label, values, order) => {
    expect(detectDateOrder(values)).toBe(order);
  });

  it('chat AXION Agent membaca yang ambigu bulan dulu (Airbnb), sisanya sama', () => {
    expect(parseImportDate('05/01/2026', 'mdy')).toBe('2026-05-01');
    expect(parseImportDate('25/12/2026', 'mdy')).toBe('2026-12-25');
    expect(parseImportDate('17 Agustus 2026', 'mdy')).toBe('2026-08-17');
  });
});
