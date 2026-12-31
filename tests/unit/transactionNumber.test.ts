import { describe, expect, it } from 'vitest';
import { splitTransactionNumbers } from '@/lib/utils/transactionNumber';

/** Nomor transaksi yang ditemukan di teks (elemen berindeks ganjil). */
const numbersIn = (text: string) => splitTransactionNumbers(text).filter((_, i) => i % 2 === 1);

describe('splitTransactionNumbers', () => {
  it('memisahkan nomor dari tanda baca di sekitarnya', () => {
    expect(splitTransactionNumbers('Penyesuaian TXN-2026-0236: komisi malam 1 Jan')).toEqual([
      'Penyesuaian ',
      'TXN-2026-0236',
      ': komisi malam 1 Jan',
    ]);
    expect(numbersIn('Pengakuan pendapatan (TXN-2026-0236)')).toEqual(['TXN-2026-0236']);
    expect(numbersIn('hasil jual TXN-2026-0269, kurs Rp17.645/USD')).toEqual(['TXN-2026-0269']);
    expect(numbersIn('Lihat #TXN-2026-0236.')).toEqual(['TXN-2026-0236']);
  });

  it('menemukan semua nomor kalau ada lebih dari satu', () => {
    expect(numbersIn('TXN-2026-0236 dan TXN-2027-0001')).toEqual(['TXN-2026-0236', 'TXN-2027-0001']);
  });

  it('mengenali nomor di atas 9.999 dan huruf kecil', () => {
    expect(numbersIn('Retur TXN-2026-10000')).toEqual(['TXN-2026-10000']);
    expect(numbersIn('Retur txn-2026-0236')).toEqual(['txn-2026-0236']);
  });

  it('membiarkan teks yang hanya mirip nomor transaksi', () => {
    for (const text of ['', 'Bayar listrik', 'TXN-2026', 'TXN-2026-236', 'TXN-26-0236', 'TXN-2026-0236A', 'XTXN-2026-0236']) {
      expect(splitTransactionNumbers(text)).toEqual([text]);
    }
  });

  it('tidak mengubah isi teks', () => {
    const text = 'Dibiayai TXN-2026-0269 (lihat TXN-2026-0236).';
    expect(splitTransactionNumbers(text).join('')).toBe(text);
  });
});
