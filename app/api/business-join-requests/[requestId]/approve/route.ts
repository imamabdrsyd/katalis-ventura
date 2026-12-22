import { NextRequest, NextResponse } from 'next/server';
import { badRequest, forbidden, notFound, unauthorized } from '@/lib/api/server/responses';
import { z } from 'zod';
import { createServerClient, createAdminClient, getAuthenticatedUser, isBusinessOwner } from '@/lib/supabase-server';
import { memberTitleSchema } from '@/lib/validations';

// CRIT-02 fix: role yang diberikan saat approve ditentukan oleh approver,
// BUKAN dibaca dari profiles.default_role requester. Sebelumnya, requester
// yang sempat self-promote ke profiles.default_role='superadmin' otomatis
// jadi superadmin di bisnis saat owner approve.
//
// 'superadmin' sengaja tidak diizinkan lewat jalur ini — promosi superadmin
// harus eksplisit lewat member management, bukan side-effect approve.
//
// member_title = label tampilan (Staff/Admin/Akuntan, dll) untuk anggota
// berakses penuh yang bukan pemilik. Hanya disimpan bila role business_manager;
// izin tetap dari kolom role (Migration 159).
const approveBodySchema = z
  .object({
    role: z.enum(['investor', 'business_manager']).optional(),
    member_title: memberTitleSchema,
  })
  .partial()
  .default({});

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ requestId: string }> }
) {
  try {
    const { requestId } = await params;

    const user = await getAuthenticatedUser();
    if (!user) {
      return unauthorized('Tidak terautentikasi');
    }

    // Body opsional — UI lama yang POST tanpa body tetap kompatibel
    // (default = investor).
    let parsedBody: z.infer<typeof approveBodySchema> = {};
    try {
      const raw = await request.json();
      const parsed = approveBodySchema.safeParse(raw ?? {});
      if (!parsed.success) {
        return badRequest('Role tidak valid (gunakan investor atau business_manager)');
      }
      parsedBody = parsed.data;
    } catch {
      parsedBody = {};
    }

    const assignedRole: 'investor' | 'business_manager' = parsedBody.role ?? 'investor';
    const memberTitle = assignedRole === 'business_manager' ? parsedBody.member_title ?? null : null;

    const supabase = await createServerClient();
    const admin = createAdminClient();

    const { data: req, error: fetchErr } = await admin
      .from('business_join_requests')
      .select('id, business_id, requester_id, status')
      .eq('id', requestId)
      .single();

    if (fetchErr || !req) {
      return notFound('Permintaan tidak ditemukan');
    }

    // Khusus pemilik (migr 161): staff tidak boleh memasukkan anggota baru.
    if (!(await isBusinessOwner(supabase, req.business_id))) {
      return forbidden('Hanya pemilik bisnis yang dapat menyetujui permintaan bergabung');
    }

    if (req.status !== 'pending') {
      return NextResponse.json({ error: 'Permintaan sudah diproses sebelumnya' }, { status: 409 });
    }

    const { error: updateErr } = await admin
      .from('business_join_requests')
      .update({
        status: 'approved',
        reviewed_by: user.id,
        reviewed_at: new Date().toISOString(),
      })
      .eq('id', requestId);

    if (updateErr) throw updateErr;

    const { error: roleErr } = await admin
      .from('user_business_roles')
      .upsert(
        {
          user_id: req.requester_id,
          business_id: req.business_id,
          role: assignedRole,
          member_title: memberTitle,
          invited_by: user.id,
        },
        { onConflict: 'user_id,business_id' }
      );

    if (roleErr) throw roleErr;

    return NextResponse.json({ success: true, role: assignedRole, member_title: memberTitle });
  } catch (error) {
    console.error('Error approving request:', error);
    const message = error instanceof Error ? error.message : 'Gagal menyetujui permintaan';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
