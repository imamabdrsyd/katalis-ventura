/** Di bawah UUID mana pun yang dihasilkan database — titik mulai halaman pertama. */
const BEFORE_FIRST_ID = '00000000-0000-0000-0000-000000000000';

interface PageResult<Row> {
  data: Row[] | null;
  error: { message: string } | null;
  /** Jumlah baris yang cocok dengan filter halaman ini, bukan yang terkirim. */
  count: number | null;
}

/**
 * Ambil SEMUA baris yang cocok dengan sebuah query Supabase, berapa pun jumlahnya.
 *
 * PostgREST memotong tiap response di "Max rows" (bawaan Supabase: 1000) tanpa
 * error, dan `.limit(3000)` tidak menaikkannya. Laporan dari data yang terpotong
 * tetap terlihat rapi padahal angkanya salah. Jadi query yang hasilnya dijumlah,
 * atau dipakai untuk cek duplikat, wajib lewat sini.
 *
 * Halaman disambung lewat `id` terakhir, bukan nomor baris (`.range()`): transaksi
 * yang ditambah, dihapus, atau diganti tanggalnya selagi halaman berikutnya dimuat
 * tidak membuat baris lain terlewat atau terhitung dua kali.
 *
 * Hasilnya urut `id`; urutkan sendiri bila butuh urutan lain (lihat `newestFirst`).
 *
 * @example
 * const rows = await fetchAllRows((afterId) =>
 *   supabase
 *     .from('transactions')
 *     .select('id, amount', { count: 'exact' })
 *     .eq('business_id', businessId)
 *     .gt('id', afterId)
 *     .order('id')
 * );
 */
export async function fetchAllRows<Row extends { id: string }>(
  fetchPage: (afterId: string) => PromiseLike<PageResult<Row>>
): Promise<Row[]> {
  const rows: Row[] = [];
  let afterId = BEFORE_FIRST_ID;

  for (;;) {
    const { data, error, count } = await fetchPage(afterId);
    if (error) throw new Error(error.message);
    if (!data || count === null) {
      throw new Error("fetchAllRows: query wajib memakai select(kolom, { count: 'exact' })");
    }

    for (const row of data) {
      if (row.id <= afterId) {
        throw new Error("fetchAllRows: query wajib memakai .gt('id', afterId).order('id')");
      }
      rows.push(row);
      afterId = row.id;
    }

    if (data.length >= count) return rows;
    if (data.length === 0) throw new Error(`fetchAllRows: ${count} baris tidak terkirim`);
  }
}

/** Pembanding untuk `.sort()`: tanggal terbaru dulu, lalu yang terakhir dicatat. */
export function newestFirst(
  a: { date: string; created_at?: string | null },
  b: { date: string; created_at?: string | null }
): number {
  if (a.date !== b.date) return a.date < b.date ? 1 : -1;
  const [createdA, createdB] = [a.created_at ?? '', b.created_at ?? ''];
  if (createdA !== createdB) return createdA < createdB ? 1 : -1;
  return 0;
}
