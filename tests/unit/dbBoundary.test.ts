import { describe, it, expect } from 'vitest';
import { updateTransactionSchema } from '@/lib/validations';
import { mapOrderToTransaction } from '@/lib/ecommerce/shopee/mapper';
import type { ShopeeOrderDetail } from '@/lib/ecommerce/shopee/types';

/**
 * Batas aplikasi ↔ skema DB yang ditemukan saat klien Supabase diberi tipe
 * hasil generate (Batch 5b): nilai yang lolos validasi app tapi ditolak
 * constraint NOT NULL di DB.
 */
describe('kolom FX NOT NULL', () => {
  it('fx_rate & fx_gain_loss_amount null dianggap tidak diisi', () => {
    const parsed = updateTransactionSchema.parse({ fx_rate: null, fx_gain_loss_amount: null });
    expect(parsed.fx_rate).toBeUndefined();
    expect(parsed.fx_gain_loss_amount).toBeUndefined();
  });

  it('nilai FX yang diisi tetap diteruskan', () => {
    const parsed = updateTransactionSchema.parse({ fx_rate: 16000, fx_gain_loss_amount: -2500 });
    expect(parsed.fx_rate).toBe(16000);
    expect(parsed.fx_gain_loss_amount).toBe(-2500);
  });
});

describe('mapper Shopee', () => {
  it('mengisi kolom account (NOT NULL tanpa default di DB)', () => {
    const order = {
      order_sn: 'SN1',
      create_time: 1_700_000_000,
      buyer_username: 'pembeli',
      total_amount: 50000,
      payment_method: 'ShopeePay',
      item_list: [],
    } as unknown as ShopeeOrderDetail;

    const tx = mapOrderToTransaction(order, 'biz', { cashOrBankAccountId: 'bank', revenueAccountId: 'rev' });
    expect(tx.account).toBe('');
    expect(tx.is_double_entry).toBe(true);
  });
});
