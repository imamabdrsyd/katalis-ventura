import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { NextRequest } from 'next/server';

// ─── Mock Supabase & Cloudinary ──────────────────────────────────────────────
// Satu baris business_omni_channels palsu; setiap update dicatat supaya tes bisa
// memeriksa kolom yang ditulis.
const db = vi.hoisted(() => ({
  user: { id: 'user-1' } as { id: string } | null,
  isManager: true,
  row: null as Record<string, unknown> | null,
  selected: '' as string,
  updates: [] as { values: Record<string, unknown>; id: string }[],
  updateError: null as { message: string } | null,
}));

vi.mock('@/lib/supabase-server', () => ({
  getAuthenticatedUser: async () => db.user,
  createServerClient: async () => ({}),
  canManageBusiness: async () => db.isManager,
  createAdminClient: () => ({
    from: () => ({
      select: (cols: string) => {
        db.selected = cols;
        return { eq: () => ({ maybeSingle: async () => ({ data: db.row, error: null }) }) };
      },
      update: (values: Record<string, unknown>) => ({
        eq: async (_col: string, id: string) => {
          db.updates.push({ values, id });
          return { error: db.updateError };
        },
      }),
    }),
  }),
}));

vi.mock('@/lib/api/server/cloudinary', () => ({
  destroyCloudinaryAsset: vi.fn(async () => true),
}));

import { destroyCloudinaryAsset } from '@/lib/api/server/cloudinary';
import { createOmniChannelImageHandlers } from '@/lib/api/server/omniChannelImages';

const BIZ = 'biz-1';
const ctx = { params: Promise.resolve({ businessId: BIZ }) };
const gallery = createOmniChannelImageHandlers('gallery');
const showcase = createOmniChannelImageHandlers('showcase');

const img = (n: number, collection = 'gallery') => ({
  path: `axion/${collection}/${BIZ}/img${n}`,
  url: `https://res.cloudinary.com/demo/image/upload/f_jpg/img${n}`,
  sort_order: n - 1,
});

function request(method: string, opts: { body?: unknown; query?: string } = {}) {
  return new Request(`http://localhost/api/omni-channel/${BIZ}/gallery${opts.query ?? ''}`, {
    method,
    headers: { 'Content-Type': 'application/json' },
    body: opts.body === undefined ? undefined : JSON.stringify(opts.body),
  }) as unknown as NextRequest;
}

beforeEach(() => {
  db.user = { id: 'user-1' };
  db.isManager = true;
  db.row = { id: 'row-1', gallery_images: [img(1), img(2)], showcase_images: [] };
  db.selected = '';
  db.updates = [];
  db.updateError = null;
  vi.mocked(destroyCloudinaryAsset).mockClear();
});

describe('createOmniChannelImageHandlers — otorisasi', () => {
  it('401 tanpa login, 403 bila bukan manager (sebelum menyentuh DB)', async () => {
    db.user = null;
    expect((await gallery.POST(request('POST', { body: {} }), ctx)).status).toBe(401);

    db.user = { id: 'user-1' };
    db.isManager = false;
    expect((await gallery.DELETE(request('DELETE', { query: `?path=${img(1).path}` }), ctx)).status).toBe(403);
    expect((await gallery.PATCH(request('PATCH', { body: { paths: [] } }), ctx)).status).toBe(403);
    expect(db.updates).toHaveLength(0);
    expect(destroyCloudinaryAsset).not.toHaveBeenCalled();
  });
});

describe('POST — daftarkan gambar', () => {
  it('menambah gambar di akhir dengan sort_order = jumlah sebelumnya', async () => {
    const image = { url: 'https://res.cloudinary.com/demo/image/upload/f_jpg/img3', public_id: `axion/gallery/${BIZ}/img3` };
    const res = await gallery.POST(request('POST', { body: image }), ctx);

    expect(res.status).toBe(200);
    const json = await res.json();
    const expected = { path: image.public_id, url: image.url, sort_order: 2 };
    expect(json).toEqual({ image: expected, gallery: [img(1), img(2), expected] });
    expect(db.selected).toBe('id, gallery_images');
    expect(db.updates).toEqual([
      { id: 'row-1', values: { gallery_images: [img(1), img(2), expected], updated_by: 'user-1' } },
    ]);
  });

  it('showcase memakai kolom & key respons sendiri', async () => {
    const image = { url: 'https://x/s1', public_id: `axion/showcase/${BIZ}/s1` };
    const json = await (await showcase.POST(request('POST', { body: image }), ctx)).json();

    expect(Object.keys(json)).toEqual(['image', 'showcase']);
    expect(db.selected).toBe('id, showcase_images');
    expect(db.updates[0].values).toHaveProperty('showcase_images');
  });

  it('menolak public_id di luar folder koleksi bisnis ini', async () => {
    for (const public_id of [
      'axion/gallery/biz-lain/img9',     // bisnis lain
      `axion/showcase/${BIZ}/img9`,      // koleksi lain
      `axion/attachments/${BIZ}/ktp`,    // lampiran privat
    ]) {
      const res = await gallery.POST(request('POST', { body: { url: 'https://x', public_id } }), ctx);
      expect(res.status).toBe(400);
    }
    expect(db.updates).toHaveLength(0);
  });

  it('400 bila field kosong, halaman publik belum ada, atau sudah 12 gambar', async () => {
    const body = { url: 'https://x', public_id: `axion/gallery/${BIZ}/new` };
    expect((await gallery.POST(request('POST', { body: { url: 'https://x' } }), ctx)).status).toBe(400);

    db.row = null;
    const noRow = await gallery.POST(request('POST', { body }), ctx);
    expect(noRow.status).toBe(400);
    expect((await noRow.json()).error).toBe('Simpan halaman publik terlebih dahulu sebelum upload gallery');

    db.row = { id: 'row-1', gallery_images: Array.from({ length: 12 }, (_, i) => img(i + 1)) };
    const full = await gallery.POST(request('POST', { body }), ctx);
    expect((await full.json()).error).toBe('Maksimal 12 gambar per bisnis');
    expect(db.updates).toHaveLength(0);
  });

  it('500 dengan pesan error DB bila update gagal', async () => {
    db.updateError = { message: 'db down' };
    const res = await gallery.POST(request('POST', { body: { url: 'https://x', public_id: `axion/gallery/${BIZ}/n` } }), ctx);
    expect(res.status).toBe(500);
    expect(await res.json()).toEqual({ error: 'db down' });
  });
});

describe('DELETE — hapus gambar', () => {
  it('hapus di Cloudinary (type upload) lalu urutkan ulang sisanya', async () => {
    const res = await gallery.DELETE(request('DELETE', { query: `?path=${img(1).path}` }), ctx);

    expect(res.status).toBe(200);
    expect(destroyCloudinaryAsset).toHaveBeenCalledWith(img(1).path, { type: 'upload' });
    expect(await res.json()).toEqual({ gallery: [{ ...img(2), sort_order: 0 }] });
  });

  it('tidak pernah menghapus aset Cloudinary milik bisnis lain', async () => {
    const res = await gallery.DELETE(request('DELETE', { query: '?path=axion/gallery/biz-lain/img1' }), ctx);

    expect(res.status).toBe(400);
    expect(destroyCloudinaryAsset).not.toHaveBeenCalled();
    expect(db.updates).toHaveLength(0);
  });

  it('400 tanpa path, 404 bila halaman publik belum ada (tanpa destroy)', async () => {
    expect((await gallery.DELETE(request('DELETE'), ctx)).status).toBe(400);

    db.row = null;
    expect((await gallery.DELETE(request('DELETE', { query: `?path=${img(1).path}` }), ctx)).status).toBe(404);
    expect(destroyCloudinaryAsset).not.toHaveBeenCalled();
  });
});

describe('PATCH — susun ulang', () => {
  it('mengikuti urutan paths; path tak dikenal diabaikan tanpa menggeser sort_order', async () => {
    const res = await gallery.PATCH(
      request('PATCH', { body: { paths: [img(2).path, 'axion/gallery/biz-1/hilang', img(1).path] } }),
      ctx
    );

    expect(await res.json()).toEqual({
      gallery: [
        { ...img(2), sort_order: 0 },
        { ...img(1), sort_order: 2 },
      ],
    });
  });

  it('400 bila paths bukan array, 404 bila halaman publik belum ada', async () => {
    expect((await gallery.PATCH(request('PATCH', { body: { paths: 'x' } }), ctx)).status).toBe(400);
    db.row = null;
    expect((await gallery.PATCH(request('PATCH', { body: { paths: [] } }), ctx)).status).toBe(404);
  });
});
