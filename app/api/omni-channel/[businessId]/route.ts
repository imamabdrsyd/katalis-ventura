import { NextRequest, NextResponse } from 'next/server';
import { revalidateTag } from 'next/cache';
import {
  canManageBusiness,
  getAuthenticatedUser,
  getBusinessRoleForUser,
  createAdminClient,
  createServerClient,
} from '@/lib/supabase-server';
import { isReservedSlug, isValidSlugFormat } from '@/lib/utils/slugUtils';
import { PUBLIC_BUSINESSES_CACHE_TAG, publicSlugCacheTag } from '@/lib/publicPageCache';
import { z } from 'zod';

const nullToUndefined = <T,>(value: T | null | undefined): T | undefined => value ?? undefined;

const widgetLabelsSchema = z.object({
  date_label: z.string().optional(),
  checkin_label: z.string().optional(),
  checkout_label: z.string().optional(),
  note_label: z.string().optional(),
  note_placeholder: z.string().optional(),
  cta_label: z.string().optional(),
  action_label: z.string().optional(),
}).nullish().transform(nullToUndefined);

const featuredProductSchema = z.object({
  show: z.boolean(),
  name: z.string().max(200),
  description: z.string().max(500).optional(),
  image_url: z.string().url().optional().or(z.literal('')),
  image_fit: z.enum(['cover', 'contain']).optional(),
  image_position_x: z.number().min(0).max(100).optional(),
  image_position_y: z.number().min(0).max(100).optional(),
  price_label: z.string().max(100).optional(),
  link_url: z.string().url().optional().or(z.literal('')),
  link_label: z.string().max(100).optional(),
}).optional().nullable();

const upsertSchema = z.object({
  slug: z.string().min(3).max(64),
  is_published: z.boolean(),
  title: z.string().min(1).max(200),
  tagline: z.string().max(300).optional().nullable(),
  bio: z.string().max(1000).optional().nullable(),
  logo_url: z.preprocess(
    (val) => (typeof val === 'string' && val.trim() === '' ? null : val),
    z.string().url().nullable().optional()
  ),
  banner_url: z.preprocess(
    (val) => (typeof val === 'string' && val.trim() === '' ? null : val),
    z.string().url().nullable().optional()
  ),
  // layout_mode, widget_date_mode, widget_labels & banner_position NOT NULL di DB
  // (berdefault): null = tidak diisi, bukan ditolak DB.
  layout_mode: z.enum(['classic', 'modern', 'clean']).nullish().transform(nullToUndefined),
  widget_date_mode: z.enum(['single', 'double']).nullish().transform(nullToUndefined),
  widget_labels: widgetLabelsSchema,
  show_pricing: z.boolean().optional(),
  show_gallery: z.boolean().optional(),
  show_showcase: z.boolean().optional(),
  show_widget: z.boolean().optional(),
  show_links: z.boolean().optional(),
  default_price: z.number().nonnegative().nullable().optional(),
  price_unit: z.string().max(50).nullable().optional(),
  featured_product: featuredProductSchema,
  featured_item_ids: z.array(z.string().uuid()).optional(),
  // Rate Card (migr 152). Field yang tidak terdaftar di schema ini DIBUANG
  // Zod secara senyap — gejalanya "tombol simpan jalan tapi tidak ada yang
  // berubah", jadi setiap kolom baru wajib ikut didaftarkan di sini.
  show_rate_card: z.boolean().optional(),
  rate_card_item_ids: z.array(z.string().uuid()).max(50).optional(),
  rate_card_title: z.string().max(80).nullable().optional(),
  rate_card_note: z.string().max(300).nullable().optional(),
  button_color: z.string().max(20).nullable().optional(),
  banner_position: z.string().max(50).nullish().transform(nullToUndefined),
});

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ businessId: string }> }
) {
  const user = await getAuthenticatedUser();
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const { businessId } = await params;
  // Sama dengan RLS "Members can view": admin client melewati RLS, jadi cek di sini.
  // Tanpa cek ini user login mana pun bisa membaca draft halaman bisnis lain.
  if (!(await getBusinessRoleForUser(await createServerClient(), user.id, businessId))) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }

  const supabase = createAdminClient();
  const { data, error } = await supabase
    .from('business_omni_channels')
    .select('*, links:business_omni_channel_links(*), pricing_rules:business_pricing_rules(*)')
    .eq('business_id', businessId)
    .single();

  if (error && error.code !== 'PGRST116') {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ data: data ?? null });
}

export async function PUT(
  req: NextRequest,
  { params }: { params: Promise<{ businessId: string }> }
) {
  const user = await getAuthenticatedUser();
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const { businessId } = await params;
  const body = await req.json();
  const parsed = upsertSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: 'Validation failed', details: parsed.error.issues }, { status: 400 });
  }

  const { slug } = parsed.data;
  if (!isValidSlugFormat(slug)) {
    return NextResponse.json({ error: 'Format slug tidak valid' }, { status: 400 });
  }
  if (isReservedSlug(slug)) {
    return NextResponse.json({ error: 'Slug tidak tersedia (reserved)' }, { status: 400 });
  }

  // Use admin client to bypass RLS — auth is already verified above via getAuthenticatedUser
  const supabase = createAdminClient();
  const server = await createServerClient();

  if (!(await canManageBusiness(server, user.id, businessId))) {
    console.error('[omni-channel] Forbidden debug:', {
      userId: user.id,
      businessId,
    });
    return NextResponse.json({
      error: 'Forbidden',
    }, { status: 403 });
  }

  const { data, error } = await supabase
    .from('business_omni_channels')
    .upsert(
      { ...parsed.data, business_id: businessId, created_by: user.id, updated_by: user.id },
      { onConflict: 'business_id' }
    )
    .select()
    .single();

  if (error) {
    if (error.code === '23505') {
      return NextResponse.json({ error: 'Slug sudah digunakan bisnis lain' }, { status: 409 });
    }
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  // Data halaman publik di-cache 60 detik (app/[slug]/page.tsx). Tanpa ini,
  // owner yang baru menyimpan perubahan bisa membuka halamannya dan masih
  // melihat versi lama sampai satu menit — persis momen yang bikin orang
  // mengira fitur simpannya rusak lalu menyimpan berulang kali.
  //
  // Catatan: kalau slug-nya BARU SAJA diganti, alamat LAMA masih menyajikan
  // versi cache sampai maksimal 60 detik. Tidak di-handle di sini karena
  // butuh query tambahan di tiap penyimpanan cuma untuk kasus rename yang
  // jarang, dan jendelanya sudah pendek.
  // Next 16: argumen kedua wajib. 'max' = buang seluruh entri bertag ini
  // (updateTag khusus Server Action, tidak sah di Route Handler).
  revalidateTag(publicSlugCacheTag(slug), 'max');
  // Widget Storefront di landing page membaca konfigurasi yang sama lewat
  // /api/public-businesses, yang punya cache sendiri.
  revalidateTag(PUBLIC_BUSINESSES_CACHE_TAG, 'max');

  return NextResponse.json({ data });
}
