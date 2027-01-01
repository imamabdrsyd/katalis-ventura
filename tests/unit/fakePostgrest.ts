import { createClient } from '@supabase/supabase-js';

type Row = Record<string, unknown>;

interface FakePostgrestOptions {
  /** Setting "Max rows" Supabase: batas baris per response, berapa pun `limit` yang diminta. */
  maxRows?: number;
  /** Dijalankan setelah tiap response — untuk meniru data yang berubah di tengah pemuatan. */
  afterRequest?: (requestNumber: number) => void;
  /**
   * Dijalankan sebelum dan sesudah data ditulis. Melempar = koneksi putus di titik itu:
   * `before` datanya tidak masuk, `after` datanya masuk tapi jawabannya hilang.
   */
  onWrite?: (stage: 'before' | 'after', table: string) => void;
}

/** Kolom biasa, kolom tabel ter-embed (`debit_account.account_type`), atau kunci JSON (`meta->>x`). */
function valueAt(row: Row, column: string): unknown {
  return column.split(/->>|\./).reduce<unknown>((value, key) => (value as Row | null | undefined)?.[key], row) ?? null;
}

/** Filter yang dipakai query transaksi. Operator lain sengaja melempar, bukan diabaikan. */
function matches(row: Row, column: string, condition: string): boolean {
  const value = valueAt(row, column);
  const dot = condition.indexOf('.');
  const operator = condition.slice(0, dot);
  const operand = condition.slice(dot + 1);

  switch (operator) {
    case 'eq':
      return String(value) === operand;
    case 'is':
      return operand === 'null' && value === null;
    case 'gt':
      return value !== null && String(value) > operand;
    case 'gte':
      return value !== null && String(value) >= operand;
    case 'lte':
      return value !== null && String(value) <= operand;
    case 'in':
      return operand.slice(1, -1).split(',').includes(String(value));
    case 'not':
      return !matches(row, column, operand);
    case 'ilike': {
      const pattern = operand.split('%').map((part) => part.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('.*');
      return value !== null && new RegExp(`^${pattern}$`, 'is').test(String(value));
    }
    default:
      throw new Error(`fakePostgrest: operator "${operator}" belum didukung`);
  }
}

/**
 * Client Supabase ASLI di atas PostgREST tiruan.
 *
 * Yang ditiru adalah perilaku yang membuat laporan terpotong diam-diam: response
 * dibatasi `maxRows` dengan status sukses, dan jumlah sebenarnya hanya terlihat
 * di `Content-Range` bila diminta lewat `Prefer: count=exact`.
 */
export function createFakeSupabase(
  tables: Record<string, Row[]>,
  { maxRows = 1000, afterRequest, onWrite }: FakePostgrestOptions = {}
) {
  const requests: URL[] = [];
  let insertedRows = 0;

  const fakeFetch: typeof fetch = async (input, init) => {
    const url = new URL(input instanceof Request ? input.url : String(input));
    requests.push(url);

    const table = url.pathname.split('/').pop()!;
    const params = url.searchParams;
    let rows = [...(tables[table] ?? [])];

    for (const [key, condition] of params) {
      if (['select', 'order', 'limit', 'offset', 'columns', 'on_conflict'].includes(key)) continue;
      // `or=(…)`, atau `debit_account.or=(…)` untuk kolom milik tabel ter-embed
      if (key === 'or' || key.endsWith('.or')) {
        const embed = key.slice(0, -2);
        const alternatives = condition.slice(1, -1).split(',');
        rows = rows.filter((row) =>
          alternatives.some((alt) => {
            const dot = alt.indexOf('.');
            return matches(row, embed + alt.slice(0, dot), alt.slice(dot + 1));
          })
        );
        continue;
      }
      // Embed to-many (`items.is_active`): yang disaring isinya, baris induknya tetap ada
      const [embed, ...path] = key.split('.');
      if (path.length > 0 && rows.some((row) => Array.isArray(row[embed]))) {
        rows = rows.map((row) => ({
          ...row,
          [embed]: (row[embed] as Row[]).filter((child) => matches(child, path.join('.'), condition)),
        }));
        continue;
      }
      rows = rows.filter((row) => matches(row, key, condition));
    }

    // UPDATE/DELETE hanya mengenai baris yang lolos filter — persis yang diuji oleh
    // tes otorisasi (filter pemilik yang lupa = baris bisnis lain ikut berubah).
    // Pemanggilan fungsi (`/rpc/…`) juga POST, tapi bukan INSERT.
    const method = init?.method ?? 'GET';
    const isInsert = method === 'POST' && !url.pathname.includes('/rpc/');
    if (isInsert || method === 'PATCH' || method === 'DELETE') {
      onWrite?.('before', table);
      if (isInsert) {
        const values = JSON.parse(String(init?.body)) as Row | Row[];
        const unique = params.get('on_conflict')?.split(',');
        if (unique && !new Headers(init?.headers).get('Prefer')?.includes('resolution=ignore-duplicates')) {
          throw new Error('fakePostgrest: upsert yang menimpa baris lama belum didukung');
        }
        const saved = [...(tables[table] ?? [])];
        rows = [];
        for (const value of [values].flat()) {
          // ON CONFLICT DO NOTHING: yang bentrok dilewati, termasuk dengan baris di permintaan yang sama
          if (unique && saved.some((row) => unique.every((column) => row[column] === value[column]))) continue;
          // Kunci utama: id yang sudah ada menggagalkan seluruh permintaan
          if (value.id && saved.some((row) => row.id === value.id)) {
            return new Response(
              JSON.stringify({ code: '23505', details: `Key (id)=(${value.id}) already exists.`, hint: null, message: `duplicate key value violates unique constraint "${table}_pkey"` }),
              { status: 409, headers: { 'Content-Type': 'application/json' } }
            );
          }
          const row = { id: fakeUuid(++insertedRows), ...value };
          saved.push(row);
          rows.push(row);
        }
        tables[table] = saved;
      } else if (method === 'PATCH') {
        const values = JSON.parse(String(init?.body ?? '{}')) as Row;
        rows.forEach((row) => Object.assign(row, values));
      } else {
        tables[table] = (tables[table] ?? []).filter((row) => !rows.includes(row));
      }
      onWrite?.('after', table);
      const wantsRows = new Headers(init?.headers).get('Prefer')?.includes('return=representation');
      if (!wantsRows) return new Response(null, { status: 204 });
    }

    const order = (params.get('order') ?? '').split(',').filter(Boolean);
    rows.sort((a, b) => {
      for (const term of order) {
        const [column, direction] = term.split('.');
        const [x, y] = [String(a[column]), String(b[column])];
        if (x !== y) return (x < y ? -1 : 1) * (direction === 'desc' ? -1 : 1);
      }
      return 0;
    });

    const total = rows.length;
    const offset = Number(params.get('offset') ?? 0);
    const limit = Math.min(Number(params.get('limit') ?? Infinity), maxRows);
    const page = rows.slice(offset, offset + limit);

    // `.single()`: PostgREST mengembalikan satu objek, atau 406 bila barisnya tidak tepat satu
    if (new Headers(init?.headers).get('Accept')?.includes('vnd.pgrst.object')) {
      const [only] = page;
      return page.length === 1
        ? new Response(JSON.stringify(only), { status: 200, headers: { 'Content-Type': 'application/json' } })
        : new Response(
            JSON.stringify({ code: 'PGRST116', details: `The result contains ${page.length} rows`, hint: null, message: 'JSON object requested, multiple (or no) rows returned' }),
            { status: 406, headers: { 'Content-Type': 'application/json' } }
          );
    }

    const wantsCount = new Headers(init?.headers).get('Prefer')?.includes('count=exact');
    const range = page.length > 0 ? `${offset}-${offset + page.length - 1}` : '*';
    const body = JSON.stringify(page);

    afterRequest?.(requests.length);

    return new Response(body, {
      status: wantsCount && page.length < total ? 206 : 200,
      headers: {
        'Content-Type': 'application/json',
        'Content-Range': `${range}/${wantsCount ? total : '*'}`,
      },
    });
  };

  const client = createClient('http://fake.supabase.test', 'anon-key', {
    global: { fetch: fakeFetch },
    auth: { persistSession: false, autoRefreshToken: false },
  });

  return { client, requests };
}

/** UUID tiruan yang tersebar acak terhadap urutan pembuatan, seperti `gen_random_uuid()`. */
export function fakeUuid(n: number): string {
  const hex = ((n * 2654435761) % 2 ** 32).toString(16).padStart(8, '0');
  return `${hex}-0000-4000-8000-${n.toString(16).padStart(12, '0')}`;
}
