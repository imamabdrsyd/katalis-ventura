/**
 * Mutasi bank dari CSV/Excel terbaca sesuai filenya (Issue #62). Susunan kolomnya mengikuti
 * ekspor bank sungguhan, isinya contoh.
 */
import { afterAll, describe, expect, it } from 'vitest';
import * as XLSX from 'xlsx';
import { parseCsvExcelStatement } from '@/lib/bankStatements/parsers/csvExcel';

const csv = (...lines: string[]) => parseCsvExcelStatement(Buffer.from(lines.join('\n')));
const read = (parsed: ReturnType<typeof csv>) => parsed.rows.map((row) => [row.posted_at, row.amount]);

/** Satu sheet sebagai file .xlsx sungguhan. `formats` mengisi format sel, mis. { A2: 'm/d/yy' }. */
function xlsx(cells: unknown[][], formats: Record<string, string> = {}) {
  const sheet = XLSX.utils.aoa_to_sheet(cells);
  for (const [address, format] of Object.entries(formats)) sheet[address].z = format;
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, sheet, 'Sheet1');
  return parseCsvExcelStatement(XLSX.write(workbook, { type: 'buffer' }));
}

describe('ekspor bank', () => {
  it('KlikBCA Bisnis: info rekening di atas, tanggal tanpa tahun, ringkasan di bawah', () => {
    const parsed = csv(
      'Informasi Rekening - Mutasi Rekening',
      "No. rekening,:,'1234567890",
      'Periode,:,11/12/2025 - 10/01/2026',
      '',
      'Tanggal Transaksi,Keterangan,Cabang,Jumlah,Saldo',
      `'30/12,SETORAN KLIRING,'0065,"239,850.00 CR","4,802,989.39"`,
      `'05/01,TRSF E-BANKING DB,'0000,"65,137.00 DB","4,737,852.39"`,
      `PEND,TRSF E-BANKING CR,'0000,"100,000.00 CR","4,837,852.39"`,
      'Saldo Awal,:,"4,563,139.39"',
      'Mutasi Debet,:,"65,137.00",1',
      'Saldo Akhir,:,"4,737,852.39"'
    );
    expect(read(parsed)).toEqual([['2025-12-30', 239_850], ['2026-01-05', -65_137]]);
    expect(parsed.rows[1]).toMatchObject({ description: 'TRSF E-BANKING DB', running_balance: 4_737_852.39 });
    expect(parsed.opening_balance).toBeCloseTo(4_563_139.39, 2);
    expect(parsed).toMatchObject({ closing_balance: 4_737_852.39, period_start: '2025-12-30', period_end: '2026-01-05' });
    expect(parsed.validation?.warnings).toEqual(['1 transaksi PEND dilewati karena belum dibukukan bank.']);
  });

  it('KlikBCA perorangan: tanda DB/CR di kolom tanpa judul', () => {
    const parsed = csv(
      'Periode : 01/01/2026 - 31/01/2026',
      'Tgl.,Keterangan,Cab.,Mutasi,,Saldo',
      '15/01,BIAYA ADM,0000,"10,000.00",DB,"90,000.00"',
      '16/01,SETORAN TUNAI,0000,"500,000.00",CR,"590,000.00"'
    );
    expect(read(parsed)).toEqual([['2026-01-15', -10_000], ['2026-01-16', 500_000]]);
    expect(parsed.validation?.warnings).toEqual([]);
  });

  it('Mandiri', () => {
    const parsed = csv(
      'Account No,Date,Val. Date,Transaction Code,Description,Description,Reference No.,Debit,Credit,',
      '1030001026344,05/01/26,06/01/26,7820,"MCM InhouseTrf","Pembelian madu",INV-1,"152,900.00",".00",',
      '1030001026344,06/01/26,06/01/26,6858,"Transfer DARI ANGIN","",,".00","825,000.00",'
    );
    expect(read(parsed)).toEqual([['2026-01-05', -152_900], ['2026-01-06', 825_000]]);
    expect(parsed.rows[0]).toMatchObject({ description: 'MCM InhouseTrf', reference_code: 'INV-1' });
  });

  it.each([
    ['DATE,TIME,REMARK,DEBET,CREDIT,LEDGER,TELLER ID', '05/01/26,03:42:14', '06/01/26,08:00:00'],
    ['TGL_TRAN,JAM_TRAN,DESK_TRAN,MUTASI_DEBET,MUTASI_KREDIT,SALDO_AKHIR_MUTASI,KODE', '2026-01-05,03:42:14', '2026-01-06,08:00:00'],
  ])('BRI: %s', (header, first, second) => {
    const parsed = csv(header, `${first},DARI 0206,0.00,"500,000.00","1,438,000.00",X`, `${second},BIAYA ADM,"12,500.00",0.00,"1,425,500.00",X`);
    expect(read(parsed)).toEqual([['2026-01-05', 500_000], ['2026-01-06', -12_500]]);
    expect(parsed.rows[1]).toMatchObject({ description: 'BIAYA ADM', running_balance: 1_425_500 });
  });

  it('BNI: jam menempel di tanggal, terbaru di atas', () => {
    const parsed = csv(
      'Post Date,Value Date,Branch,Journal No.,Description,Debit,Credit,Balance',
      '06/01/26 08.10.00,06/01/26 08.10.00,0989,359824,BIAYA,"6,500.00",.00,"244,000.00"',
      '05/01/26 12.28.07,05/01/26 12.28.07,0989,359823,TRANSFER DARI | EKA,.00,"250,500.00","250,500.00"'
    );
    expect(read(parsed)).toEqual([['2026-01-05', 250_500], ['2026-01-06', -6_500]]);
    expect(parsed).toMatchObject({ opening_balance: 0, closing_balance: 244_000, period_start: '2026-01-05' });
  });
});

describe('tanggal', () => {
  const serial = (day: number) => 46022 + day; // 46023 = 1 Januari 2026
  const originalTz = process.env.TZ;
  afterAll(() => { process.env.TZ = originalTz; });

  it.each(['UTC', 'Asia/Jakarta', 'America/New_York'])('sel tanggal Excel dibaca dari nilainya, apa pun formatnya (server di %s)', (tz) => {
    process.env.TZ = tz;
    for (const format of ['m/d/yy', 'mm/dd/yyyy', 'dd/mm/yyyy', 'dd/mm/yyyy hh:mm', 'dd-mmm-yy', 'yyyy-mm-dd', 'd mmmm yyyy']) {
      const parsed = xlsx([['Tanggal', 'Keterangan', 'Debit', 'Kredit'], [serial(5), 'A', 1000, ''], [serial(15), 'B', '', 2000]], { A2: format, A3: format });
      expect(read(parsed)).toEqual([['2026-01-05', -1000], ['2026-01-15', 2000]]);
    }
  });

  it.each([
    ['05/01/2026', '2026-01-05'], ['5-1-26', '2026-01-05'], ['2026-01-05', '2026-01-05'], ['5 Jan 2026', '2026-01-05'],
    ['15/01/2026 08:30', '2026-01-15'], ["'05/01/2026", '2026-01-05'], ['01/15/2026', '2026-01-15'],
  ])('teks %s', (written, date) => {
    expect(read(csv('Tanggal,Keterangan,Jumlah', `${written},A,-1000`))).toEqual([[date, -1000]]);
  });

  it('yang tidak terbaca dilewati dengan peringatan, bukan ditebak', () => {
    const parsed = csv('Tanggal;Keterangan;Debit;Kredit', '', '31/02/2026;A;1000;', '05/01/2026;B;2000;', '06/01/2026;C;1.500.00;', 'TOTAL;;3000;0');
    expect(read(parsed)).toEqual([['2026-01-05', -2000]]);
    expect(parsed.validation?.warnings).toEqual(['2 transaksi dilewati karena tanggal atau jumlahnya tidak terbaca (baris 3, 5).']);
  });

  it('tanpa tahun dan tanpa periode ditolak', () => {
    const parsed = csv('Tanggal,Keterangan,Jumlah', '05/01,A,1000 DB');
    expect(parsed.rows).toEqual([]);
    expect(parsed.validation?.warnings.join(' ')).toContain('Tanggalnya tanpa tahun');
  });
});

describe('jumlah', () => {
  it.each([
    ['1.500.000', 1_500_000], ['1,500,000', 1_500_000], ['Rp 1.500.000', 1_500_000], ['150.000', 150_000],
    ['1.500.000,00', 1_500_000], ['1,500,000.00', 1_500_000], ['1500000.5', 1_500_000.5],
    ['(1.500.000,00)', 1_500_000], ['-1.500.000', 1_500_000],
  ])('debit %s keluar, kredit masuk', (written, amount) => {
    const cell = `"${written}"`;
    expect(read(csv('Tanggal,Debit,Kredit', `05/01/2026,${cell},`))).toEqual([['2026-01-05', -amount]]);
    if (!/^[-(]/.test(written)) expect(read(csv('Tanggal,Debit,Kredit', `05/01/2026,-,${cell}`))).toEqual([['2026-01-05', amount]]);
  });

  it.each([
    ['1.500.000 DB', -1_500_000], ['1,500,000.00DB', -1_500_000], ['DB 1.500.000', -1_500_000], ['25000DR', -25_000],
    ['2.000,00 D', -2000], ['111.111,00 C', 111_111], ['1.500.000 CR', 1_500_000], ['1.500.000,00 K', 1_500_000],
    ['-1.500.000', -1_500_000], ['+1.500.000', 1_500_000], ['IDR -1.500.000', -1_500_000], ['- IDR 1.500.000', -1_500_000],
  ])('satu kolom: %s', (written, amount) => {
    const parsed = csv('Tanggal,Keterangan,Mutasi', `05/01/2026,A,"${written}"`);
    expect(read(parsed)).toEqual([['2026-01-05', amount]]);
    expect(parsed.validation?.warnings).toEqual(written.startsWith('+') ? [expect.stringContaining('uang masuk')] : []);
  });

  it.each([['DB', -1000], ['D', -1000], ['Debet', -1000], ['CR', 1000], ['Kredit', 1000]])('kolom tipe %s', (type, amount) => {
    expect(read(csv('Tanggal,Tipe,Jumlah', `05/01/2026,${type},1000`))).toEqual([['2026-01-05', amount]]);
  });

  it('sel angka Excel tanpa desimal', () => {
    const parsed = xlsx([['Tanggal', 'Debit', 'Kredit', 'Saldo'], ['05/01/2026', 1_500_000, 0, 8_500_000]], { B2: '#,##0', D2: '#,##0' });
    expect(parsed.rows).toMatchObject([{ amount: -1_500_000, running_balance: 8_500_000 }]);
  });

  it('memberi tahu kalau arah uangnya tidak bisa diketahui', () => {
    expect(csv('Tanggal,Jumlah', '05/01/2026,1000').validation?.warnings).toEqual([expect.stringContaining('uang masuk')]);
    expect(csv('Tanggal,Uang keluar (Rp),Kredit', '05/01/2026,500,1000').validation?.warnings).toEqual([expect.stringContaining('Kolom debit')]);
  });
});

it.each([['', 'File kosong.'], ['a,b\n1,2', 'Judul kolomnya tidak ketemu']])('file %j ditolak dengan alasan', (content, reason) => {
  const parsed = csv(content);
  expect(parsed.rows).toEqual([]);
  expect(parsed.validation?.warnings[0]).toContain(reason);
});
