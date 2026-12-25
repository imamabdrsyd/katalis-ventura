import * as XLSX from 'xlsx';
import { readFirstSheet } from '@/lib/import/excelParser';
import { parseImportAmount } from '@/lib/import/importAmount';
import { detectDateOrder, parseImportDate, type DateOrder } from '@/lib/import/importDate';
import type { BankStatementParsed, BankStatementRow } from '../types';

/**
 * Parser untuk file mutasi bank dalam format CSV/XLSX. Berjalan di server.
 *
 * Baris judul kolom dicari di seluruh sheet, karena ekspor bank biasanya diawali
 * beberapa baris info rekening. Arah uangnya dibaca dari:
 *   - kolom Debit + Kredit yang terpisah, atau
 *   - satu kolom Mutasi/Jumlah dengan tanda DB/CR yang menempel di angkanya
 *     ("1,000.00 DB") atau berdiri di kolom sendiri, atau dengan tanda minus.
 *
 * Hasilnya: keluar (debit) negatif, masuk (kredit) positif.
 */

type Field =
  | 'date' | 'description' | 'amount' | 'debit' | 'credit'
  | 'balance' | 'reference' | 'counterparty' | 'direction';
type Columns = Partial<Record<Field, number>>;

/** Judul kolom sesudah `headerName()`. Termasuk yang dipakai ekspor BCA, Mandiri, BRI, dan BNI. */
const COLUMN_NAMES: Record<Field, string[]> = {
  date: ['date', 'tanggal', 'tgl', 'posting date', 'post date', 'transaction date', 'tgl transaksi', 'tanggal transaksi', 'tgl tran'],
  description: ['description', 'deskripsi', 'keterangan', 'remark', 'remarks', 'narasi', 'uraian', 'uraian transaksi', 'transaction details', 'desk tran'],
  amount: ['amount', 'mutasi', 'nominal', 'jumlah'],
  debit: ['debit', 'debet', 'db', 'mutasi debet', 'mutasi debit', 'pengeluaran', 'keluar', 'out', 'withdrawal'],
  credit: ['credit', 'kredit', 'cr', 'mutasi kredit', 'pemasukan', 'masuk', 'in', 'deposit'],
  balance: ['balance', 'saldo', 'running balance', 'ledger', 'saldo akhir mutasi'],
  reference: ['reference', 'referensi', 'ref', 'reference code', 'reference no', 'no referensi', 'journal no'],
  counterparty: ['counterparty', 'lawan transaksi', 'penerima', 'pengirim', 'beneficiary'],
  direction: ['type', 'tipe', 'db/cr', 'd/c', 'd/k', 'debit/kredit', 'debet/kredit', 'mutasi type'],
};

/** Tanda arah sebagai kata sendiri: "1,000.00 DB", "25000DR", "K". Bukan "DR" di dalam "IDR". */
const DIRECTION_MARK = /(^|[^a-z])(DB|DR|D|DEBIT|DEBET|CR|KR|C|K|CREDIT|KREDIT)(?![a-z])\.?/i;

/** "Tgl." → "tgl", "MUTASI_DEBET" → "mutasi debet", "Debit (IDR)" → "debit" */
function headerName(cell: string): string {
  return cell
    .toLowerCase()
    .replace(/\(.*?\)/g, ' ')
    .replace(/[^a-z/]+/g, ' ')
    .replace(/ ?\/ ?/g, '/')
    .trim();
}

/** Letak tiap kolom bila baris ini baris judul, atau null. */
function readHeader(cells: string[]): Columns | null {
  const names = cells.map(headerName);
  const columns: Columns = {};
  for (const [field, variations] of Object.entries(COLUMN_NAMES) as [Field, string[]][]) {
    const index = names.findIndex((name) => variations.includes(name));
    if (index >= 0) columns[field] = index;
  }
  const hasAmount = columns.debit !== undefined || columns.credit !== undefined || columns.amount !== undefined;
  return columns.date !== undefined && hasAmount ? columns : null;
}

/** Di ekspor KlikBCA, tanda DB/CR ada di kolom tanpa judul, jadi dikenali dari isinya. -1 bila tidak ada. */
function findDirectionColumn(rows: string[][], columns: Columns): number | undefined {
  const taken = Object.values(columns);
  const isMark = (cell: string) => cell.replace(DIRECTION_MARK, '') === '';
  return rows[0]?.findIndex((_, index) => {
    const cells = rows.map((row) => row[index]).filter(Boolean);
    return !taken.includes(index) && cells.length > 0 && cells.every(isMark);
  });
}

/** Rentang di baris "Periode : 11/12/2025 - 10/01/2026" di atas tabel. */
function findPeriod(rows: string[][]): [string, string] | null {
  for (const cells of rows) {
    const written = cells.join(' ').match(/\d{4}-\d{2}-\d{2}|\d{1,2}[-/. ][a-z\d]+[-/. ]\d{4}/gi) ?? [];
    const [start, end] = written.map((date) => parseImportDate(date));
    if (written.length === 2 && start && end) return [start, end];
  }
  return null;
}

/** Tanggal di ekspor BCA ditulis tanpa tahun: "05/01" */
const NO_YEAR = /^\d{1,2}[-/.]\d{1,2}$/;

function readDate(text: string, order: DateOrder, period: [string, string] | null): string | null {
  if (!NO_YEAR.test(text)) return parseImportDate(text, order);
  if (!period) return null;

  const separator = text.replace(/\d/g, '');
  const candidates = period.map((edge) => parseImportDate(text + separator + edge.slice(0, 4), order));
  return candidates.find((date) => date && date >= period[0] && date <= period[1]) ?? null;
}

/** Nominal satu sel. Tanpa angka ("", "-") berarti nol, dan NaN bila angkanya tidak terbaca. */
function readAmount(text: string): number {
  if (!/\d/.test(text)) return 0;
  return parseImportAmount(text.replace(DIRECTION_MARK, '$1 ').trim().replace(/^\+/, ''));
}

function isMoneyOut(text: string): boolean {
  return /^D/i.test(text.match(DIRECTION_MARK)?.[2] ?? '');
}

/** "baris 12, 15, 20, 21, 22, dan 7 lainnya" */
function listRows(numbers: number[]): string {
  const rest = numbers.length - 5;
  return `baris ${numbers.slice(0, 5).join(', ')}${rest > 0 ? `, dan ${rest} lainnya` : ''}`;
}

/**
 * Parser utama untuk file CSV/XLSX mutasi bank.
 * Input: file buffer (server-side).
 */
export function parseCsvExcelStatement(fileBuffer: Buffer): BankStatementParsed {
  const sheet = readFirstSheet(fileBuffer);
  const table = XLSX.utils
    .sheet_to_json<string[]>(sheet, { header: 1, raw: false, defval: '' })
    // Tanda petik di depan ("'05/01") dipakai BCA supaya Excel tidak mengubah isinya
    .map((cells) => cells.map((cell) => String(cell).trim().replace(/^['’]/, '')));

  const headerIndex = table.findIndex((cells) => readHeader(cells));
  const columns = table[headerIndex] && readHeader(table[headerIndex]);
  if (!columns) {
    const warning = table.some((cells) => cells.some(Boolean))
      ? 'Judul kolomnya tidak ketemu. Butuh kolom tanggal, lalu kolom debit dan kredit atau satu kolom jumlah.'
      : 'File kosong.';
    return { bank_code: 'GENERIC', rows: [], validation: { is_balanced: false, warnings: [warning] } };
  }

  const cell = (cells: string[], field: Field) => cells[columns[field] ?? -1] ?? '';
  const body = table.slice(headerIndex + 1);
  const order = detectDateOrder(body.map((cells) => cell(cells, 'date')));
  const period = findPeriod(table.slice(0, headerIndex));
  const dates = body.map((cells) => readDate(cell(cells, 'date'), order, period));

  const hasPair = columns.debit !== undefined || columns.credit !== undefined;
  if (!hasPair) columns.direction ??= findDirectionColumn(body.filter((_, i) => dates[i]), columns);

  const firstRowNumber = XLSX.utils.decode_range(sheet['!ref'] ?? 'A1').s.r + headerIndex + 2;
  const rows: BankStatementRow[] = [];
  const unreadable: number[] = [];
  let pending = 0;
  let hasDirection = hasPair;

  body.forEach((cells, i) => {
    let amount: number;
    if (hasPair) {
      // Debit kadang ditulis minus atau dalam kurung, artinya tetap uang keluar
      amount = readAmount(cell(cells, 'credit')) - Math.abs(readAmount(cell(cells, 'debit')));
    } else {
      const mark = `${cell(cells, 'direction')} ${cell(cells, 'amount')}`;
      amount = readAmount(cell(cells, 'amount'));
      if (isMoneyOut(mark)) amount = -Math.abs(amount);
      if (amount < 0 || DIRECTION_MARK.test(mark)) hasDirection = true;
    }
    if (amount === 0) return; // saldo awal, baris kosong, catatan kaki

    const posted_at = dates[i];
    if (!posted_at || Number.isNaN(amount)) {
      // Baris total dan ringkasan tidak punya tanggal, jadi bukan transaksi yang terlewat
      const written = cell(cells, 'date');
      if (/^pend/i.test(written)) pending++;
      else if (/\d/.test(written)) unreadable.push(firstRowNumber + i);
      return;
    }

    const balanceText = cell(cells, 'balance');
    const balance = /\d/.test(balanceText) ? readAmount(balanceText) : NaN;
    rows.push({
      posted_at,
      description: cell(cells, 'description') || 'Mutasi bank',
      amount,
      running_balance: Number.isNaN(balance) ? undefined : balance,
      reference_code: cell(cells, 'reference') || undefined,
      counterparty_name: cell(cells, 'counterparty') || undefined,
    });
  });

  // Sebagian bank menaruh transaksi terbaru di atas. Saldo awal dihitung dari yang paling lama
  if (rows.length > 1 && rows[0].posted_at > rows[rows.length - 1].posted_at) rows.reverse();

  const warnings: string[] = [];
  if (unreadable.length > 0) {
    warnings.push(`${unreadable.length} transaksi dilewati karena tanggal atau jumlahnya tidak terbaca (${listRows(unreadable)}).`);
  }
  if (!period && body.some((cells) => NO_YEAR.test(cell(cells, 'date')))) {
    warnings.push('Tanggalnya tanpa tahun, dan baris Periode tidak ada di atas tabelnya.');
  }
  if (pending > 0) warnings.push(`${pending} transaksi PEND dilewati karena belum dibukukan bank.`);
  if (rows.length > 0 && !hasDirection) {
    warnings.push('Tidak ada tanda DB/CR atau minus di file ini, jadi semua baris dibaca sebagai uang masuk.');
  }
  if (hasPair && columns.debit === undefined) warnings.push('Kolom debit tidak ketemu, jadi uang keluar tidak ikut terbaca.');
  if (hasPair && columns.credit === undefined) warnings.push('Kolom kredit tidak ketemu, jadi uang masuk tidak ikut terbaca.');

  const [first] = rows;
  const last = rows[rows.length - 1];
  return {
    bank_code: 'GENERIC',
    rows,
    period_start: first?.posted_at,
    period_end: last?.posted_at,
    opening_balance: first?.running_balance !== undefined ? first.running_balance - first.amount : undefined,
    closing_balance: last?.running_balance,
    validation: { is_balanced: true, warnings },
  };
}
