/**
 * Tanggal yang tersimpan mengikuti hari di jam pengguna, bukan UTC.
 * Di WIB, `new Date().toISOString()` masih menunjuk kemarin sampai pukul 07.00,
 * jadi pembayaran booking dan invoice (Issue #58) serta pelunasan (Issue #59)
 * yang dibuat dini hari mundur sehari. Kasir memakai helper yang sama lewat
 * `useCashier`. Tanggal yang dihitung server diuji di `tanggalServerWib.test.ts`.
 */
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import type { Booking, Transaction } from '@/types';
import { createMultiLineTransaction } from '@/lib/api/transactions';
import { markBookingPaid } from '@/lib/api/bookings';
import { buildInvoicePrefill } from '@/lib/accounting/guidance/invoiceFromTransaction';
import { SETTLEMENT_KINDS, type SettlementKind } from '@/lib/accounting/guidance/settlement';
import { ACC, doubleEntryTxn, makeAccount } from './fixtures';

const booking = vi.hoisted(() => ({
  id: 'bk-1',
  business_id: 'biz-1',
  unit_id: null,
  check_in: '2026-12-26',
  check_out: '2026-12-28',
  nights: 2,
  price_per_night: 450000,
  total_amount: 900000,
  guest_name: 'Tamu Uji',
  status: 'confirmed',
  payment_status: 'unpaid',
  channel: 'direct',
  is_external: false,
  transaction_id: null,
}));

// Rantai query seperlunya: baca booking (maybeSingle) lalu tautkan transaksi (single)
vi.mock('@/lib/supabase', () => ({
  createClient: () => {
    const query: Record<string, unknown> = {};
    for (const step of ['from', 'select', 'eq', 'is', 'update']) query[step] = () => query;
    query.maybeSingle = async () => ({ data: booking, error: null });
    query.single = async () => ({ data: { ...booking, payment_status: 'paid' }, error: null });
    return query;
  },
}));
vi.mock('@/lib/api/contacts', () => ({ saveContactFromTransaction: vi.fn() }));
vi.mock('@/lib/api/transactions', () => ({
  createMultiLineTransaction: vi.fn(async () => ({ id: 'txn-1' })),
  deleteTransaction: vi.fn(),
}));

const accounts = [
  makeAccount({ code: '1100', name: 'Kas', type: 'ASSET', is_cash_equivalent: true }),
  { ...makeAccount({ code: '4100', name: 'Pendapatan Sewa', type: 'REVENUE' }), parent_account_id: 'acc-4000' },
];

const dividendPayable = makeAccount({ code: '2300', name: 'Hutang Dividen', type: 'LIABILITY', is_dividend_payable: true });
const unsettled: [string, SettlementKind, Transaction][] = [
  ['piutang', 'receivable', doubleEntryTxn({ category: 'EARN', amount: 900_000, debit: ACC.piutang, credit: ACC.revenue })],
  ['hutang', 'payable', doubleEntryTxn({ category: 'OPEX', amount: 700_000, debit: ACC.opexExpense, credit: ACC.payable })],
  ['dividen', 'dividend', doubleEntryTxn({ category: 'FIN', amount: 500_000, debit: ACC.prive, credit: dividendPayable })],
];

/** [jam di WIB, saat yang sama dalam UTC, tanggal yang benar, jatuh tempo +7 hari] */
const moments = [
  ['00.05', '2026-12-24T17:05:00Z', '2026-12-25', '2027-01-01'],
  ['06.30', '2026-12-24T23:30:00Z', '2026-12-25', '2027-01-01'],
  ['06.30 tahun baru', '2026-12-31T23:30:00Z', '2027-01-01', '2027-01-08'],
  ['14.00', '2026-12-25T07:00:00Z', '2026-12-25', '2027-01-01'],
] as const;

const ORIGINAL_TZ = process.env.TZ;
beforeAll(() => {
  process.env.TZ = 'Asia/Jakarta';
  vi.useFakeTimers();
});
afterAll(() => {
  process.env.TZ = ORIGINAL_TZ;
  vi.useRealTimers();
});
beforeEach(() => vi.mocked(createMultiLineTransaction).mockClear());

describe.each(moments)('pukul %s WIB', (_jam, instant, today, dueDate) => {
  beforeEach(() => vi.setSystemTime(new Date(instant)));

  it('pembayaran booking dicatat hari itu', async () => {
    await markBookingPaid(booking as unknown as Booking, { method: 'cash', accounts, userId: 'user-1' });
    expect(createMultiLineTransaction).toHaveBeenCalledTimes(1);
    expect(vi.mocked(createMultiLineTransaction).mock.calls[0][0].date).toBe(today);
  });

  it('invoice dari transaksi bertanggal hari itu', () => {
    const prefill = buildInvoicePrefill({ transactions: [] });
    expect(prefill.invoice_date).toBe(today);
    expect(prefill.due_date).toBe(dueDate);
  });

  it.each(unsettled)('pelunasan %s, penuh dan sebagian, bertanggal hari itu', (_label, kind, original) => {
    const { buildFull, buildPartial } = SETTLEMENT_KINDS[kind];
    for (const settlement of [buildFull(original, accounts), buildPartial(original, 100_000, accounts)]) {
      expect(settlement.date).toBe(today);
      expect(settlement.fx_rate_date).toBe(today);
    }
  });
});

it('tanggal yang diberikan pemanggil tetap dipakai', () => {
  vi.setSystemTime(new Date('2026-12-24T23:30:00Z'));
  expect(buildInvoicePrefill({ transactions: [], today: '2026-11-30' }).invoice_date).toBe('2026-11-30');
});
