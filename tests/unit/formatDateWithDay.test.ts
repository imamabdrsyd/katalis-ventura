import { describe, expect, it } from 'vitest';
import { formatDateWithDay } from '@/lib/utils';

// Tanggal lokal, bukan string 'YYYY-MM-DD' (dibaca sebagai UTC), supaya hasilnya
// tidak bergantung pada zona waktu mesin yang menjalankan tes.
const sunday = new Date(2026, 11, 20);

describe('formatDateWithDay', () => {
  it('tanpa locale tetap bahasa Indonesia (dipakai PDF)', () => {
    expect(formatDateWithDay(sunday)).toBe('Minggu, 20 Desember 2026');
  });

  it('mengikuti bahasa aktif', () => {
    expect(formatDateWithDay(sunday, 'id')).toBe('Minggu, 20 Desember 2026');
    expect(formatDateWithDay(sunday, 'en')).toBe('Sunday, December 20, 2026');
  });
});
