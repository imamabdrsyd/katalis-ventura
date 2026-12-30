import * as XLSX from 'xlsx';
import { parseImportAmount } from './importAmount';
import { serialToIsoDate } from './importDate';
import { decodeImportText } from './importText';
import { ParsedRow, ImportMode } from './types';

/** Format sel yang menampilkan hari atau tahun. Format jam saja dan mata uang tidak termasuk. */
function isDateFormat(format: unknown): boolean {
  // Buang dulu teks harfiah: "Rp", [$-421], \-
  return typeof format === 'string' && /[dy]/i.test(format.replace(/"[^"]*"|\[[^\]]*\]|\\./g, ''));
}

/**
 * Teks yang tampil di sel angka Excel bisa salah dibaca kembali: 1,125 tampil
 * "1.125", dan 1234567 bisa tampil "1.23E+06". Hanya untuk sel seperti itu teksnya
 * diganti nilai aslinya. Selisih sampai 0,5 berarti selnya cuma menyembunyikan
 * desimal, jadi angka yang tampil tetap dipakai.
 */
function unambiguousNumberText(text: string | undefined, value: number): string | undefined {
  if (!text || !/[.,]|\de[+-]?\d/i.test(text) || /[:%]/.test(text)) return text;
  if (Math.abs(parseImportAmount(text) - value) <= 0.5) return text;
  // Nol tambahan supaya tiga angka desimal tidak terbaca sebagai ribuan
  return String(value).replace(/(\.\d{3})$/, '$10');
}

/**
 * Sheet pertama, tiap sel sebagai teks yang tampil di file, kecuali tanggal. Dipakai juga
 * oleh mutasi bank di server.
 *
 * Teks tanggal dari library tidak bisa dipercaya: di Excel ikut format selnya
 * ("1/5/26" untuk 5 Januari), sedangkan di CSV dan tabel HTML library menebak
 * sendiri dengan urutan Amerika. Jadi tanggal Excel diambil dari nilai selnya, dan
 * untuk CSV/HTML file dibaca sekali lagi apa adanya (`raw`) untuk teks aslinya.
 * Angka di CSV/HTML juga memakai teks aslinya, karena library membaca "1.500"
 * sebagai satu setengah. Hurufnya dibaca `decodeImportText()`, karena tanpa itu "Café"
 * di CSV jadi "CafÃ©".
 */
export function readFirstSheet(data: string | ArrayBuffer | Uint8Array): XLSX.WorkSheet {
  const text = typeof data === 'string' ? data : decodeImportText(new Uint8Array(data));
  const source = text ?? data;
  const type = text === null ? 'array' : 'string';
  const workbook = XLSX.read(source, { type, cellNF: true });
  const firstSheetName = workbook.SheetNames[0];
  const worksheet = workbook.Sheets[firstSheetName];
  const written = XLSX.read(source, { type, raw: true }).Sheets[firstSheetName];
  const date1904 = Boolean(workbook.Workbook?.WBProps?.date1904);

  for (const [address, cell] of Object.entries(worksheet)) {
    if (address.startsWith('!') || cell.t !== 'n') continue;
    const source = written[address];
    if (source.t === 's') cell.w = source.v;
    else if (isDateFormat(cell.z)) cell.w = serialToIsoDate(cell.v, date1904) ?? cell.w;
    else cell.w = unambiguousNumberText(cell.w, cell.v);
  }

  return worksheet;
}

/** Isi sheet pertama, satu objek per baris dengan judul kolom sebagai kuncinya. */
function readFirstSheetRows(data: string | ArrayBuffer): Record<string, any>[] {
  return XLSX.utils.sheet_to_json(readFirstSheet(data), {
    raw: false, // teks yang tampil, bukan nilai mentah
    defval: '', // sel kosong
  });
}

/**
 * Parse Excel file to JSON array
 */
export async function parseExcelFile(file: File): Promise<ParsedRow[]> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();

    reader.onload = (e) => {
      try {
        const data = e.target?.result;
        if (!data) {
          reject(new Error('Failed to read file'));
          return;
        }

        resolve(normalizeRows(readFirstSheetRows(data)));
      } catch (error) {
        reject(new Error(`Failed to parse Excel file: ${error instanceof Error ? error.message : 'Unknown error'}`));
      }
    };

    reader.onerror = () => {
      reject(new Error('Failed to read file'));
    };

    reader.readAsArrayBuffer(file);
  });
}

/**
 * Mapping kolom yang dihasilkan LLM: field standar AXION → nama header asli di file.
 * null = field tidak ada padanannya di file.
 */
export interface ColumnMapping {
  date: string | null;
  description: string | null;
  amount: string | null;
  name: string | null;
  category: string | null;
}

/**
 * Parse file Excel/CSV jadi raw rows TANPA normalisasi kolom.
 * Header dipertahankan apa adanya supaya bisa dipetakan oleh LLM.
 * Mengembalikan { headers, rows } — rows berupa array object dgn key = header asli.
 */
export async function parseExcelRaw(
  file: File
): Promise<{ headers: string[]; rows: Record<string, any>[] }> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const data = e.target?.result;
        if (!data) {
          reject(new Error('Failed to read file'));
          return;
        }
        const rows = readFirstSheetRows(data);
        const headers = rows.length > 0 ? Object.keys(rows[0]) : [];
        resolve({ headers, rows });
      } catch (error) {
        reject(new Error(`Failed to parse file: ${error instanceof Error ? error.message : 'Unknown error'}`));
      }
    };
    reader.onerror = () => reject(new Error('Failed to read file'));
    reader.readAsArrayBuffer(file);
  });
}

/**
 * Terapkan ColumnMapping (dari LLM) ke raw rows → ParsedRow[].
 * Field yang mapping-nya null akan kosong. Field lain (account, debit, dst) dikosongkan
 * karena smart-import resolver yang akan menentukan akun debit/kredit.
 */
export function applyColumnMapping(
  rows: Record<string, any>[],
  mapping: ColumnMapping
): ParsedRow[] {
  return rows.map((row) => {
    const pick = (header: string | null) =>
      header && header in row ? row[header] : '';
    return {
      date: String(pick(mapping.date) ?? '').trim(),
      description: String(pick(mapping.description) ?? '').trim(),
      amount: pick(mapping.amount),
      name: String(pick(mapping.name) ?? '').trim(),
      category: String(pick(mapping.category) ?? '').trim(),
      account: '',
    } as ParsedRow;
  });
}

/**
 * Normalize row data - convert column names to standard format
 *
 * EXPORTED dengan sengaja: sumber data non-file (Google Sheets) perlu masuk
 * pipeline import di titik yang SAMA PERSIS dengan output `parseExcelFile`,
 * supaya validator, smart resolver, preview UI, dan `createTransactionsBulk`
 * di hilir tidak perlu diubah sama sekali. Lihat `./sheetsParser.ts`.
 */
export function normalizeRow(row: any): ParsedRow {
  const normalized: any = {};

  // Map of possible column variations to standard names
  const columnMappings: Record<string, string[]> = {
    date: ['date', 'tanggal', 'tgl', 'tanggal transaksi'],
    category: ['category', 'kategori', 'type', 'tipe', 'jenis', 'jenis transaksi'],
    name: ['name', 'nama', 'customer', 'vendor', 'pelanggan', 'nama pelanggan', 'nama vendor'],
    description: [
      'description', 'deskripsi', 'keterangan', 'notes', 'catatan',
      // Product/item column names commonly found in non-standard files
      'item', 'produk', 'barang', 'nama barang', 'nama item', 'nama produk',
      'uraian', 'uraian barang', 'detail', 'rincian',
    ],
    amount: ['amount', 'jumlah', 'nominal', 'total', 'total harga', 'harga total', 'subtotal'],
    account: ['account', 'akun', 'payment method', 'metode pembayaran'],
    debit_account: ['debit account', 'debit', 'dr', 'akun debit', 'debit_account'],
    credit_account: ['credit account', 'credit', 'cr', 'akun kredit', 'credit_account'],
    // Unit breakdown fields
    qty: ['qty', 'quantity', 'jumlah item', 'jumlah barang', 'kuantitas', 'jumlah unit', 'banyak'],
    unit_price: [
      'harga satuan', 'harga/unit', 'unit price', 'price per unit',
      'harga per unit', 'harga unit', 'satuan harga', 'harga per pcs', 'price',
    ],
  };

  // Get all keys from the row (case-insensitive)
  const rowKeys = Object.keys(row);
  const mappedRowKeys = new Set<string>();

  // For each standard column, find matching column in the row
  for (const [standardKey, variations] of Object.entries(columnMappings)) {
    const matchingKey = rowKeys.find((key) =>
      variations.some((variation) => key.toLowerCase().trim() === variation.toLowerCase())
    );

    if (matchingKey) {
      normalized[standardKey] = row[matchingKey];
      mappedRowKeys.add(matchingKey);
    } else {
      normalized[standardKey] = '';
    }
  }

  // Smart description fallback: if no description column matched,
  // look for an unmapped column that has text (not numeric) values — likely the item/product name
  if (!normalized.description || String(normalized.description).trim() === '') {
    for (const key of rowKeys) {
      if (mappedRowKeys.has(key)) continue;
      const val = String(row[key] || '').trim();
      // Must be non-empty and not purely numeric
      if (val && isNaN(Number(val.replace(/[.,\s]/g, '')))) {
        normalized.description = val;
        break;
      }
    }
  }

  return normalized as ParsedRow;
}

/** Versi batch dari `normalizeRow` — entry point yang dipakai pemanggil baru. */
export function normalizeRows(rows: Record<string, any>[]): ParsedRow[] {
  return rows.map((row) => normalizeRow(row));
}

/** System categories that indicate the file was already in full-import format */
const SYSTEM_CATEGORIES = new Set(['earn', 'opex', 'var', 'capex', 'tax', 'fin']);

/**
 * Detect import mode from parsed data.
 * Smart mode: has description + date + amount, and category (if any) is not a system category.
 * This also handles non-standard files (e.g. with Qty + Harga Satuan columns).
 */
export function detectImportMode(rows: ParsedRow[]): ImportMode {
  if (rows.length === 0) return 'full';

  // Check first few rows to determine mode
  const sampleSize = Math.min(rows.length, 3);
  let smartCount = 0;

  for (let i = 0; i < sampleSize; i++) {
    const row = rows[i];
    const hasDescription = row.description && String(row.description).trim() !== '';
    const hasDate = row.date && String(row.date).trim() !== '';
    const hasAmount = row.amount !== '' && row.amount !== null && row.amount !== undefined;

    // Category is "missing for smart" if either not present, OR present but not a system category
    // (e.g. "Bahan / Kemasan", "Operasional (BBM)" are user-defined labels, not system codes)
    const categoryVal = String(row.category || '').trim().toLowerCase();
    const categoryIsUserDefined = !categoryVal || !SYSTEM_CATEGORIES.has(categoryVal);

    const missingName = !row.name || String(row.name).trim() === '';

    if (hasDescription && hasDate && hasAmount && categoryIsUserDefined && missingName) {
      smartCount++;
    }
  }

  // If majority of sample rows match smart pattern
  return smartCount >= Math.ceil(sampleSize / 2) ? 'smart' : 'full';
}

/**
 * Validate file before parsing
 */
export function validateFile(file: File): { valid: boolean; error?: string } {
  const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5MB
  const ALLOWED_EXTENSIONS = ['.xlsx', '.xls', '.csv'];
  const ALLOWED_MIME_TYPES = [
    'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    'application/vnd.ms-excel',
    'text/csv',
    'application/octet-stream', // Sometimes Excel files are detected as this
  ];

  // Check file size
  if (file.size > MAX_FILE_SIZE) {
    return {
      valid: false,
      error: `File size (${(file.size / 1024 / 1024).toFixed(2)}MB) exceeds 5MB limit`,
    };
  }

  // Check extension
  const fileName = file.name.toLowerCase();
  const hasValidExtension = ALLOWED_EXTENSIONS.some((ext) => fileName.endsWith(ext));

  if (!hasValidExtension) {
    return {
      valid: false,
      error: 'Invalid file format. Please upload .xlsx, .xls, or .csv file',
    };
  }

  // Check MIME type
  if (file.type && !ALLOWED_MIME_TYPES.includes(file.type)) {
    // Allow if extension is valid (sometimes MIME type is not set correctly)
    if (!hasValidExtension) {
      return {
        valid: false,
        error: 'Invalid file type. Please upload a valid Excel or CSV file',
      };
    }
  }

  // Check for malicious filename patterns
  if (fileName.match(/[<>:"|?*]/)) {
    return {
      valid: false,
      error: 'Invalid filename. Please rename the file and try again',
    };
  }

  return { valid: true };
}
