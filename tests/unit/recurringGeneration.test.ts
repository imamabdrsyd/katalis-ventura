import { describe, it, expect, vi, beforeEach } from 'vitest';

/**
 * Issue #54: satu template recurring hanya boleh menghasilkan satu transaksi aktif
 * per tanggal jatuh tempo, walaupun generator dipanggil berkali-kali bersamaan.
 *
 * Database tiruan di bawah meniru dua hal yang penting di produksi:
 * - index unik `uq_transactions_recurring_template_date` (migr 158) menolak insert
 *   kedua untuk template + tanggal yang sama;
 * - UPDATE template dengan `.eq('next_due_date', lama)` tidak mengubah apa pun bila
 *   putaran lain sudah memajukannya.
 * Tiap operasi menunggu satu tick, supaya dua putaran benar-benar bersilangan
 * seperti request jaringan.
 */

type Row = Record<string, unknown>;

const db: { templates: Row[]; transactions: Row[] } = { templates: [], transactions: [] };
const createCalls: Row[] = [];
let failNextCreateWith: Error | null = null;

const tick = () => new Promise((resolve) => setTimeout(resolve, 0));

function query(table: 'recurring_transactions' | 'transactions') {
  const filters: Array<(row: Row) => boolean> = [];
  let patch: Row | null = null;
  let limit = Infinity;

  const rows = () => (table === 'recurring_transactions' ? db.templates : db.transactions);

  const builder = {
    select: () => builder,
    update: (values: Row) => {
      patch = values;
      return builder;
    },
    eq: (column: string, value: unknown) => {
      filters.push((row) => row[column] === value);
      return builder;
    },
    lte: (column: string, value: string) => {
      filters.push((row) => String(row[column]) <= value);
      return builder;
    },
    is: (column: string, value: null) => {
      filters.push((row) => (row[column] ?? null) === value);
      return builder;
    },
    contains: (column: string, value: Row) => {
      filters.push((row) =>
        Object.entries(value).every(([k, v]) => (row[column] as Row | null)?.[k] === v)
      );
      return builder;
    },
    limit: (n: number) => {
      limit = n;
      return builder;
    },
    overrideTypes: () => builder,
    then: (resolve: (result: { data: Row[]; error: null }) => unknown) =>
      tick().then(() => {
        const matched = rows().filter((row) => filters.every((f) => f(row)));
        if (patch) {
          for (const row of matched) Object.assign(row, patch);
          return resolve({ data: matched.map((r) => ({ id: r.id })), error: null });
        }
        return resolve({ data: matched.slice(0, limit).map((r) => ({ ...r })), error: null });
      }),
  };
  return builder;
}

vi.mock('@/lib/supabase', () => ({
  createClient: () => ({ from: query }),
}));

vi.mock('@/lib/api/transactions', () => ({
  createTransaction: async (tx: Row) => {
    createCalls.push(tx);
    await tick();
    if (failNextCreateWith) {
      const err = failNextCreateWith;
      failNextCreateWith = null;
      throw err;
    }
    const templateId = (tx.meta as Row).recurring_template_id;
    const duplicate = db.transactions.some(
      (row) =>
        row.deleted_at === null &&
        (row.meta as Row).recurring_template_id === templateId &&
        row.date === tx.date
    );
    if (duplicate) {
      throw new Error(
        'duplicate key value violates unique constraint "uq_transactions_recurring_template_date"'
      );
    }
    const row = { ...tx, id: `tx-${db.transactions.length + 1}`, deleted_at: null };
    db.transactions.push(row);
    return row;
  },
}));

const BUSINESS = 'biz-hillside';
const USER = 'user-1';
const DUE = '2026-12-20';

function template(id: string, overrides: Row = {}): Row {
  return {
    id,
    business_id: BUSINESS,
    name: id,
    description: '',
    amount: 100_000,
    category: 'OPEX',
    account: '',
    debit_account_id: 'acc-expense',
    credit_account_id: 'acc-bank',
    is_double_entry: true,
    notes: null,
    meta: null,
    frequency: 'monthly',
    interval_value: 1,
    next_due_date: DUE,
    end_date: null,
    status: 'active',
    last_generated_date: '2026-11-20',
    total_generated: 7,
    ...overrides,
  };
}

/** Modul generator yang segar, seperti tab browser lain dengan memorinya sendiri. */
async function freshGenerator() {
  vi.resetModules();
  const mod = await import('@/lib/api/recurring');
  return mod.generateDueRecurringTransactions;
}

const generatedFor = (templateId: string) =>
  db.transactions.filter(
    (row) => row.deleted_at === null && (row.meta as Row).recurring_template_id === templateId
  );

beforeEach(() => {
  db.templates = [template('gca2'), template('indihome')];
  db.transactions = [];
  createCalls.length = 0;
  failNextCreateWith = null;
  vi.spyOn(console, 'error').mockImplementation(() => {});
});

describe('generator recurring tidak membuat transaksi dobel', () => {
  it('dua pemanggilan bersamaan di satu tab memakai satu putaran', async () => {
    const generate = await freshGenerator();

    const [a, b] = await Promise.all([generate(BUSINESS, USER), generate(BUSINESS, USER)]);

    expect(a).toBe(2);
    expect(b).toBe(2);
    expect(createCalls).toHaveLength(2);
    expect(generatedFor('gca2')).toHaveLength(1);
    expect(generatedFor('indihome')).toHaveLength(1);
  });

  it('dua tab yang berjalan bersamaan tetap menghasilkan satu transaksi per template', async () => {
    const tabA = await freshGenerator();
    const tabB = await freshGenerator();

    const counts = await Promise.all([tabA(BUSINESS, USER), tabB(BUSINESS, USER)]);

    expect(counts[0] + counts[1]).toBe(2);
    expect(generatedFor('gca2')).toHaveLength(1);
    expect(generatedFor('indihome')).toHaveLength(1);

    const gca = db.templates.find((t) => t.id === 'gca2')!;
    expect(gca.next_due_date).toBe('2027-01-20');
    expect(gca.last_generated_date).toBe(DUE);
    expect(gca.total_generated).toBe(8);
  });

  it('putaran kedua setelah putaran pertama selesai tidak membuat apa pun', async () => {
    const generate = await freshGenerator();
    await generate(BUSINESS, USER);

    const again = await (await freshGenerator())(BUSINESS, USER);

    expect(again).toBe(0);
    expect(db.transactions).toHaveLength(2);
  });

  it('transaksi yang sudah ada tapi template belum maju: template dimajukan tanpa transaksi baru', async () => {
    // Putaran sebelumnya terhenti setelah insert, sebelum memajukan template.
    db.templates = [template('gca2')];
    db.transactions = [
      { id: 'tx-old', date: DUE, deleted_at: null, meta: { recurring_template_id: 'gca2' } },
    ];

    const count = await (await freshGenerator())(BUSINESS, USER);

    expect(count).toBe(0);
    expect(generatedFor('gca2')).toHaveLength(1);
    expect(db.templates[0].next_due_date).toBe('2027-01-20');
  });

  it('draft yang sudah dihapus user tidak dihitung sebagai transaksi yang ada', async () => {
    db.templates = [template('gca2')];
    db.transactions = [
      { id: 'tx-deleted', date: DUE, deleted_at: '2026-12-20T11:31:24Z', meta: { recurring_template_id: 'gca2' } },
    ];

    const count = await (await freshGenerator())(BUSINESS, USER);

    expect(count).toBe(1);
    expect(generatedFor('gca2')).toHaveLength(1);
  });

  it('insert gagal karena alasan lain: template tidak dimajukan, dicoba lagi lain kali', async () => {
    db.templates = [template('gca2')];
    failNextCreateWith = new Error('Tidak dapat membuat transaksi di periode ini.');

    const count = await (await freshGenerator())(BUSINESS, USER);

    expect(count).toBe(0);
    expect(db.transactions).toHaveLength(0);
    expect(db.templates[0].next_due_date).toBe(DUE);
    expect(db.templates[0].total_generated).toBe(7);
  });
});
