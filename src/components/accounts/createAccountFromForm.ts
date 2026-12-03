import type { Account } from '@/types';
import * as accountsApi from '@/lib/api/accounts';
import type { AccountFormData } from './AccountForm';

/**
 * Simpan akun baru dari isian `AccountForm`. Satu sumber untuk halaman
 * Chart of Accounts dan dialog "buat akun cepat" di form transaksi, supaya
 * aturan flag per tipe (is_stock hanya EQUITY, is_cash_equivalent hanya ASSET,
 * dst.) tidak bercabang.
 */
export async function createAccountFromForm(
  businessId: string,
  data: AccountFormData
): Promise<Account> {
  const isDepreciable = data.account_type === 'ASSET' && data.default_category === 'CAPEX';
  const newAccount = await accountsApi.createAccount({
    business_id: businessId,
    account_code: data.account_code,
    account_name: data.account_name,
    account_type: data.account_type,
    normal_balance: data.normal_balance,
    parent_account_id: data.parent_account_id || undefined,
    is_active: true,
    is_system: false,
    is_retained_earnings: false,
    is_stock: data.account_type === 'EQUITY' && (data.is_stock ?? false),
    is_dividend: data.is_dividend ?? false,
    is_dividend_payable: false,
    profit_share_pct: data.account_type === 'EQUITY' && data.is_stock ? (data.profit_share_pct ?? null) : null,
    owner_stock_account_id: data.account_type === 'EQUITY' && data.is_dividend ? (data.owner_stock_account_id ?? null) : null,
    contact_id: data.account_type === 'EQUITY' && data.is_stock ? (data.contact_id ?? null) : null,
    is_cash_equivalent: data.account_type === 'ASSET' && (data.is_cash_equivalent ?? false),
    is_trade_receivable: data.account_type === 'ASSET' && (data.is_trade_receivable ?? false),
    is_operating_payable: data.account_type === 'LIABILITY' && (data.is_operating_payable ?? false),
    sort_order: data.sort_order,
    description: data.description,
    default_category: data.default_category,
    useful_life_months: isDepreciable ? data.useful_life_months : undefined,
    residual_value: isDepreciable ? data.residual_value : undefined,
    acquisition_date: isDepreciable ? data.acquisition_date : undefined,
  });

  if (data.is_dividend_payable) {
    await accountsApi.setDividendPayableAccount(businessId, newAccount.id);
    return { ...newAccount, is_dividend_payable: true };
  }

  return newAccount;
}
