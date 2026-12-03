import { describe, it, expect, beforeAll, afterAll, vi } from 'vitest';
import {
  toLocalDateString,
  todayLocal,
  lastDayOfMonthLocal,
  firstDayOfMonthLocal,
} from '@/lib/utils/date';

// Jalankan di WIB (UTC+7) — zona tempat bug toISOString() muncul.
const ORIGINAL_TZ = process.env.TZ;
beforeAll(() => {
  process.env.TZ = 'Asia/Jakarta';
});
afterAll(() => {
  process.env.TZ = ORIGINAL_TZ;
  vi.useRealTimers();
});

describe('helper tanggal lokal (WIB)', () => {
  it('sanity: toISOString() memang mundur sehari di WIB', () => {
    expect(new Date(2026, 2, 31).toISOString().split('T')[0]).toBe('2026-03-30');
  });

  it('toLocalDateString mempertahankan tanggal lokal', () => {
    expect(toLocalDateString(new Date(2026, 2, 31))).toBe('2026-03-31');
    expect(toLocalDateString(new Date(2026, 0, 1))).toBe('2026-01-01');
  });

  it('lastDayOfMonthLocal termasuk kabisat & Desember', () => {
    expect(lastDayOfMonthLocal(2026, 2)).toBe('2026-03-31');
    expect(lastDayOfMonthLocal(2028, 1)).toBe('2028-02-29');
    expect(lastDayOfMonthLocal(2026, 1)).toBe('2026-02-28');
    expect(lastDayOfMonthLocal(2026, 11)).toBe('2026-12-31');
  });

  it('firstDayOfMonthLocal tidak jatuh ke bulan sebelumnya', () => {
    expect(firstDayOfMonthLocal(2026, 11)).toBe('2026-12-01');
    expect(firstDayOfMonthLocal(2026, 0)).toBe('2026-01-01');
  });

  it('todayLocal pukul 06.30 WIB tetap hari ini', () => {
    vi.useFakeTimers();
    // 3 Des 2026 06:30 WIB = 2 Des 2026 23:30 UTC
    vi.setSystemTime(new Date('2026-12-02T23:30:00Z'));
    expect(todayLocal()).toBe('2026-12-03');
    vi.useRealTimers();
  });
});
