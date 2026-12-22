import { describe, expect, it } from 'vitest';
import { formatDate, formatDateShort, formatDateTime, formatDateWithDay } from '@/lib/utils';
import { formatAuditValue } from '@/lib/api/audit';

// Tanggal lokal, bukan string 'YYYY-MM-DD' (dibaca sebagai UTC), supaya hasilnya
// tidak bergantung pada zona waktu mesin yang menjalankan tes.
const sunday = new Date(2026, 11, 20, 14, 5);

describe('formatter tanggal', () => {
  it('tanpa locale tetap bahasa Indonesia (laporan, PDF)', () => {
    expect(formatDate(sunday)).toBe('20 Desember 2026');
    expect(formatDateWithDay(sunday)).toBe('Minggu, 20 Desember 2026');
    expect(formatDateShort(sunday)).toBe('20 Des 2026');
    expect(formatDateTime(sunday)).toBe('20 Desember 2026 pukul 14.05');
  });

  it('mengikuti bahasa aktif', () => {
    expect(formatDate(sunday, 'en')).toBe('December 20, 2026');
    expect(formatDateWithDay(sunday, 'en')).toBe('Sunday, December 20, 2026');
    expect(formatDateShort(sunday, 'en')).toBe('Dec 20, 2026');
    expect(formatDateTime(sunday, 'en')).toBe('December 20, 2026 at 02:05 PM');
    expect(formatDateWithDay(sunday, 'id')).toBe('Minggu, 20 Desember 2026');
  });
});

describe('formatAuditValue: nilai tanggal di riwayat perubahan', () => {
  // Pertengahan bulan & siang UTC: bulannya sama di zona waktu mana pun
  const date = '2026-12-15';
  const datetime = '2026-12-15T05:00:00+00:00';

  it('tanpa locale tetap bahasa Indonesia', () => {
    expect(formatAuditValue(date, { field: 'date' })).toMatch(/^\d+ Des 2026$/);
    expect(formatAuditValue(datetime)).toMatch(/^\d+ Desember 2026 pukul /);
  });

  it('mengikuti locale yang diberikan', () => {
    expect(formatAuditValue(date, { field: 'date', locale: 'en' })).toMatch(/^Dec \d+, 2026$/);
    expect(formatAuditValue(datetime, { locale: 'en' })).toMatch(/^December \d+, 2026 at /);
  });
});
