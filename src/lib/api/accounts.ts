import { createClient } from '@/lib/supabase';
import type { Account } from '@/types';
import { apiFetch } from './_fetchHelper';

export interface AccountTreeNode extends Account {
  children: AccountTreeNode[];
  level: number;
}

/**
 * Get all accounts for a business (Chart of Accounts)
 */
export async function getAccounts(businessId: string, includeInactive: boolean = true): Promise<Account[]> {
  const supabase = createClient();

  let query = supabase
    .from('accounts')
    .select('*')
    .eq('business_id', businessId);

  if (!includeInactive) {
    query = query.eq('is_active', true);
  }

  query = query.order('sort_order', { ascending: true });

  const { data, error } = await query;

  if (error) throw new Error(error.message);
  return data as Account[];
}

/**
 * Build account tree from flat list
 */
export function buildAccountTree(accounts: Account[]): AccountTreeNode[] {
  const accountMap = new Map<string, AccountTreeNode>();
  const roots: AccountTreeNode[] = [];

  // First pass: create map with empty children
  accounts.forEach(acc => {
    accountMap.set(acc.id, { ...acc, children: [], level: 0 });
  });

  // Second pass: build tree
  accounts.forEach(acc => {
    const node = accountMap.get(acc.id)!;
    if (acc.parent_account_id) {
      const parent = accountMap.get(acc.parent_account_id);
      if (parent) {
        node.level = parent.level + 1;
        parent.children.push(node);
      } else {
        roots.push(node);
      }
    } else {
      roots.push(node);
    }
  });

  // Sort children by sort_order
  const sortChildren = (nodes: AccountTreeNode[]) => {
    nodes.sort((a, b) => a.sort_order - b.sort_order);
    nodes.forEach(n => sortChildren(n.children));
  };
  sortChildren(roots);

  return roots;
}

/**
 * Generate the next available account code for a parent account
 * E.g., if parent is 1000 (Assets) and existing subs are 1100, 1200, returns "1300"
 */
export async function getNextAccountCode(
  businessId: string,
  parentAccountId: string
): Promise<string> {
  const supabase = createClient();

  // Get the parent account
  const { data: parent, error: parentError } = await supabase
    .from('accounts')
    .select('account_code')
    .eq('id', parentAccountId)
    .single();

  if (parentError || !parent) throw new Error('Parent account not found');

  // Get existing sub-accounts
  const { data: siblings, error: sibError } = await supabase
    .from('accounts')
    .select('account_code')
    .eq('business_id', businessId)
    .eq('parent_account_id', parentAccountId);

  if (sibError) throw new Error(sibError.message);

  const baseCode = parseInt(parent.account_code);
  // All sub-accounts must stay within the same 1000-range block (e.g. 5000 → 5001–5999)
  const minCode = baseCode + 1;
  const maxCode = baseCode + 999;

  const existingCodeSet = new Set(
    (siblings || [])
      .map(acc => parseInt(acc.account_code))
      .filter(code => !isNaN(code))
  );

  // Strategy 1: try multiples of 100 (5100, 5200, ... 5900) — preferred convention
  for (let step = 100; step <= 900; step += 100) {
    const candidate = baseCode + step;
    if (!existingCodeSet.has(candidate)) return candidate.toString();
  }

  // Strategy 2: multiples-of-100 all taken — find first available by step of 10
  for (let candidate = minCode; candidate <= maxCode; candidate += 10) {
    if (!existingCodeSet.has(candidate)) return candidate.toString();
  }

  // Strategy 3: multiples-of-10 all taken — find first available by step of 1
  for (let candidate = minCode; candidate <= maxCode; candidate++) {
    if (!existingCodeSet.has(candidate)) return candidate.toString();
  }

  throw new Error(
    `Range kode ${baseCode}–${maxCode} sudah penuh. Tidak ada kode tersedia.`
  );
}

/**
 * Create a new custom account (routes through /api/accounts).
 */
export async function createAccount(
  account: Omit<Account, 'id' | 'created_at' | 'updated_at'>
): Promise<Account> {
  return apiFetch<Account>('/api/accounts', { method: 'POST', body: account });
}

/**
 * Update an existing account (routes through /api/accounts/[id]).
 */
export async function updateAccount(
  id: string,
  updates: Partial<Omit<Account, 'id' | 'business_id' | 'created_at' | 'updated_at'>>
): Promise<Account> {
  return apiFetch<Account>(`/api/accounts/${id}`, { method: 'PATCH', body: updates });
}

/**
 * Designate a LIABILITY account as the Hutang Dividen (Dividend Payable) account
 * for this business. Mirror of setRetainedEarningsAccount.
 */
export async function setDividendPayableAccount(
  businessId: string,
  accountId: string
): Promise<void> {
  await apiFetch('/api/accounts/designate', {
    method: 'POST',
    body: { business_id: businessId, account_id: accountId, flag: 'dividend_payable' },
  });
}

/**
 * Batch update income_statement_section untuk banyak akun sekaligus.
 * Pass null pada `section` untuk reset ke default logic.
 */
export async function bulkUpdateIncomeStatementSection(
  businessId: string,
  updates: Array<{ id: string; section: 'cost_of_revenue' | 'operating_expense' | null }>
): Promise<void> {
  await apiFetch('/api/accounts/income-statement-section', {
    method: 'PATCH',
    body: { business_id: businessId, updates },
  });
}

/**
 * Deactivate an account (soft delete). System accounts cannot be deactivated.
 */
export async function deactivateAccount(id: string): Promise<void> {
  await apiFetch(`/api/accounts/${id}`, { method: 'DELETE' });
}

