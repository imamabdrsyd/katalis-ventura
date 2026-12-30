/** Huruf selain A–Z terbaca sesuai filenya, apa pun aplikasi yang menyimpannya (Issue #67). */
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';
import * as XLSX from 'xlsx';
import { parseCsvExcelStatement } from '@/lib/bankStatements/parsers/csvExcel';
import { parseExcelFile, parseExcelRaw } from '@/lib/import/excelParser';
import { decodeImportText } from '@/lib/import/importText';
import { generateErrorReport } from '@/lib/import/templateGenerator';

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

const TEXT = 'Café Señor – “Kopi” ’25, €5…';
/** Letak huruf yang tidak sama dengan Latin-1. */
const WINDOWS_1252: Record<string, number> = { '€': 0x80, '…': 0x85, 'Š': 0x8a, '’': 0x92, '“': 0x93, '”': 0x94, '•': 0x95, '–': 0x96, '—': 0x97, '™': 0x99 };
const MAC_ROMAN: Record<string, number> = {
  'É': 0x83, 'á': 0x87, 'à': 0x88, 'ã': 0x8b, 'é': 0x8e, 'è': 0x8f, 'ñ': 0x96, 'ü': 0x9f, '°': 0xa1, '…': 0xc9, '\u00a0': 0xca,
  'Ã': 0xcc, '–': 0xd0, '“': 0xd2, '”': 0xd3, '’': 0xd5, '€': 0xdb,
};
const encodeWith = (table: Record<string, number>) => (text: string) => Buffer.from([...text].map((char) => table[char] ?? char.charCodeAt(0)));

const ENCODINGS: [string, (text: string) => Buffer][] = [
  ['UTF-8 (Google Sheets, Numbers)', (text) => Buffer.from(text)],
  ['UTF-8 dengan BOM (Excel "CSV UTF-8")', (text) => Buffer.from(`\uFEFF${text}`)],
  ['Windows-1252 (Excel di Windows)', encodeWith(WINDOWS_1252)],
  ['Mac Roman (Excel di Mac)', encodeWith(MAC_ROMAN)],
  ['UTF-16 (Excel "Unicode Text")', (text) => Buffer.from(`\uFEFF${text}`, 'utf16le')],
];
const HEADERS = ['Tanggal', 'Keterangan', 'Debit', 'Jumlah'];
const ROW = ['05/01/2026', TEXT, '1.500', '1.500'];

describe.each(ENCODINGS)('%s', (_label, encode) => {
  const csv = encode([HEADERS, ROW].map((cells) => cells.join(';')).join('\r\n'));

  it('CSV di halaman Transaksi, chat, dan mutasi bank', async () => {
    const file = new File([new Uint8Array(csv)], 'impor.csv');
    expect(await parseExcelFile(file)).toMatchObject([{ date: '05/01/2026', description: TEXT, amount: '1.500' }]);
    expect((await parseExcelRaw(file)).rows).toEqual([{ Tanggal: '05/01/2026', Keterangan: TEXT, Debit: '1.500', Jumlah: '1.500' }]);
    expect(parseCsvExcelStatement(csv).rows).toMatchObject([{ posted_at: '2026-01-05', description: TEXT, amount: -1500 }]);
  });

  it('.xls berisi tabel HTML: nominal di sebelahnya ikut utuh', async () => {
    const table = [HEADERS, ROW].map((cells) => `<tr>${cells.map((cell) => `<td>${cell}</td>`).join('')}</tr>`).join('');
    const file = new File([new Uint8Array(encode(`<html><body><table>${table}</table></body></html>`))], 'impor.xls');
    expect(await parseExcelFile(file)).toMatchObject([{ description: TEXT, amount: '1.500' }]);
  });
});

/** Satu huruf khusus per file: petunjuknya paling sedikit. */
const oneCell = (text: string) => `Tanggal;Keterangan;Jumlah\r\n05/01/2026;${text};1.500\r\n`;

it.each(['Kopi – Teh', 'Jum’at', '“KOPI”', 'dst…', 'CAFÉ', 'Élite', 'CRÈME BRÛLÉE', 'à la carte', 'eBay’s', 'Škoda', 'Merek™', '• Ø 12 × 5 cm', 'sabtu–minggu', 'kopi—susu'])(
  'dari Windows, tidak dikira dari Mac: %s',
  (text) => expect(decodeImportText(encodeWith(WINDOWS_1252)(oneCell(text)))).toBe(oneCell(text))
);

it.each(['Kopi – Teh', 'Jum’at', '“Kopi”', 'dst…', 'CAFÉ', 'Élite', 'Crème', 'São Paulo', 'Müller', 'Bogotá', 'voilà', '€5', 'Suhu 30°C', 'Rp\u00a01.500.000'])(
  'dari Mac: %s',
  (text) => expect(decodeImportText(encodeWith(MAC_ROMAN)(oneCell(text)))).toBe(oneCell(text))
);

it('baris yang dipisah CR saja hanya dari Mac', () => {
  const lines = 'Keterangan\rEl Niño\r';
  expect(decodeImportText(encodeWith(MAC_ROMAN)(lines))).toBe(lines);
});

it.each(['xlsx', 'biff8'] as const)('buku kerja Excel (%s) tidak dibaca sebagai teks', async (bookType) => {
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, XLSX.utils.aoa_to_sheet([HEADERS, ROW]), 'Sheet1');
  const data = XLSX.write(workbook, { type: 'array', bookType });
  expect(decodeImportText(new Uint8Array(data))).toBeNull();
  expect(await parseExcelFile(new File([data], 'impor.xls'))).toMatchObject([{ description: TEXT }]);
});

it('emoji dan huruf di luar Latin', () => {
  const text = 'Kopi ☕️ 🎉, 咖啡, ₫, Łódź';
  expect(decodeImportText(new TextEncoder().encode(text))).toBe(text);
});

it('laporan error yang diunduh terbaca benar di Excel', async () => {
  const report = generateErrorReport([{ row: 2, column: 'amount', message: 'Amount is required', originalValue: TEXT }]);
  const bytes = new Uint8Array(await report.arrayBuffer());
  expect([...bytes.slice(0, 3)]).toEqual([0xef, 0xbb, 0xbf]);
  expect(decodeImportText(bytes)).toContain(TEXT);
});
