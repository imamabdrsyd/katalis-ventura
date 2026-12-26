/** Transaksi kembar di mutasi bank tersimpan semua, dan file yang diunggah ulang tidak dobel (Issue #63). */
import { beforeEach, describe, expect, it } from 'vitest';
import { commitBankStatement } from '@/lib/bankStatements/importer';
import { parseBcaStatement } from '@/lib/bankStatements/parsers/bca';
import { parseCsvExcelStatement } from '@/lib/bankStatements/parsers/csvExcel';
import type { BankStatementParsed } from '@/lib/bankStatements/types';
import { createFakeSupabase } from './fakePostgrest';

let tables: Record<string, Record<string, unknown>[]>;
beforeEach(() => { tables = { bank_statement_imports: [], bank_transactions: [] }; });

/** Simpan hasil baca file, lalu [baris baru, baris yang dilewati]. */
async function commit(parsed: BankStatementParsed, accountId = 'bank') {
  const result = await commitBankStatement(createFakeSupabase(tables).client, {
    businessId: 'biz', accountId, userId: 'user', source: 'csv', rawText: '', parsed,
  });
  return [result.inserted_rows, result.skipped_duplicates];
}

const FEE = '05/01/2026,BIAYA ADM,-6500';
const SALE = '05/01/2026,TRSF DARI BUDI,150000';
const csv = (...rows: string[]) => parseCsvExcelStatement(Buffer.from(['Tanggal,Keterangan,Jumlah', ...rows].join('\n')));
const savedAmounts = () => tables.bank_transactions.map((row) => row.amount);

describe('transaksi kembar', () => {
  it('di satu file tersimpan semua, dan unggah ulang tidak menambah apa pun', async () => {
    expect(await commit(csv(FEE, SALE, FEE, FEE))).toEqual([4, 0]);
    expect(await commit(csv(FEE, SALE, FEE, FEE))).toEqual([0, 4]);
    expect(savedAmounts()).toEqual([-6500, 150_000, -6500, -6500]);
  });

  it('file dengan urutan terbalik tetap dikenali sebagai file yang sama', async () => {
    await commit(csv(FEE, SALE, FEE));
    expect(await commit(csv(FEE, FEE, SALE))).toEqual([0, 3]);
  });

  it('ekspor susulan hanya menambah yang belum ada', async () => {
    expect(await commit(csv(FEE))).toEqual([1, 0]);
    expect(await commit(csv(FEE, FEE, '06/01/2026,BIAYA ADM,-6500'))).toEqual([2, 1]);
    // Ekspor lama diunggah lagi: isinya lebih sedikit, tidak ada yang berubah
    expect(await commit(csv(FEE))).toEqual([0, 1]);
    expect(savedAmounts()).toHaveLength(3);
  });

  it('rekening lain punya hitungan sendiri', async () => {
    await commit(csv(FEE, FEE), 'bank-a');
    expect(await commit(csv(FEE, FEE), 'bank-b')).toEqual([2, 0]);
  });

  it('PDF BCA: biaya BI-FAST dari dua transfer di hari yang sama', async () => {
    const transfer = (name: string, amount: string) =>
      `07/04 BI-FAST DB BIF TRANSFER KE\n542\n${name}\nMyBCA\n${amount} DB\n07/04 BI-FAST DB BIF BIAYA TXN KE\n542\nMyBCA\n2,500.00 DB`;
    const parsed = parseBcaStatement(
      ['PERIODE : APRIL 2026', 'TANGGAL KETERANGAN CBG MUTASI SALDO', transfer('BUDI SANTOSO', '100,000.00'), transfer('SITI AMINAH', '75,000.00')].join('\n')
    );
    expect(parsed.rows.map((row) => row.amount)).toEqual([-100_000, -2500, -75_000, -2500]);
    expect(await commit(parsed)).toEqual([4, 0]);
    expect(await commit(parsed)).toEqual([0, 4]);
  });
});

it('baris yang tersimpan sebelum kembar dikenali tidak tersimpan lagi, kembarannya menyusul', async () => {
  // SHA-256 dari "2026-01-05|-6500.00|BIAYA ADM||"
  tables.bank_transactions = [{ account_id: 'bank', amount: -6500, dedup_hash: 'da89a1ebc66dd78862189299ae3b75ba2d19cba035cc43b99515fa308fa19627' }];
  expect(await commit(csv(FEE, FEE))).toEqual([1, 1]);
});
