import { NextResponse } from 'next/server';
import { badRequest, forbidden, notFound, unauthorized } from '@/lib/api/server/responses';
import { z } from 'zod';
import { canManageBusiness, createAdminClient, createServerClient, getAuthenticatedUser } from '@/lib/supabase-server';
import { memberTitleSchema } from '@/lib/validations';
import { normalizeRole } from '@/lib/roles';

const patchMemberSchema = z.object({ member_title: memberTitleSchema });

/**
 * Ubah label jabatan anggota (Staff/Admin/Akuntan, dll — Migration 159).
 * Hanya untuk anggota berakses penuh (business_manager) yang bukan pembuat
 * bisnis; izin tidak berubah, ini murni label tampilan.
 */
export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ businessId: string; memberId: string }> }
) {
  try {
    const { businessId, memberId } = await params;

    const user = await getAuthenticatedUser();
    if (!user) {
      return unauthorized('Tidak terautentikasi');
    }

    const parsed = patchMemberSchema.safeParse(await request.json().catch(() => null));
    if (!parsed.success) {
      return badRequest(parsed.error.issues[0]?.message ?? 'Label tidak valid');
    }

    const admin = createAdminClient();
    const supabase = await createServerClient();

    if (!(await canManageBusiness(supabase, user.id, businessId))) {
      return forbidden('Anda tidak memiliki akses untuk mengelola bisnis ini');
    }

    const [{ data: business }, { data: member }] = await Promise.all([
      admin.from('businesses').select('created_by').eq('id', businessId).single(),
      admin
        .from('user_business_roles')
        .select('id, user_id, role')
        .eq('id', memberId)
        .eq('business_id', businessId)
        .single(),
    ]);

    if (!business) {
      return notFound('Bisnis tidak ditemukan');
    }
    if (!member) {
      return notFound('Anggota tidak ditemukan');
    }
    if (member.user_id === business.created_by) {
      return badRequest('Label pembuat bisnis selalu Pemilik');
    }
    if (normalizeRole(member.role) !== 'business_manager') {
      return badRequest('Label hanya untuk anggota berakses penuh');
    }

    const { error: updateError } = await admin
      .from('user_business_roles')
      .update({ member_title: parsed.data.member_title })
      .eq('id', memberId);

    if (updateError) throw updateError;

    return NextResponse.json({ success: true, member_title: parsed.data.member_title });
  } catch (error) {
    console.error('Error updating member title:', error);
    const message = error instanceof Error ? error.message : 'Gagal mengubah label anggota';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ businessId: string; memberId: string }> }
) {
  try {
    const { businessId, memberId } = await params;

    const user = await getAuthenticatedUser();
    if (!user) {
      return unauthorized('Tidak terautentikasi');
    }

    const admin = createAdminClient();
    const supabase = await createServerClient();

    const { data: business, error: businessError } = await admin
      .from('businesses')
      .select('created_by')
      .eq('id', businessId)
      .single();

    if (businessError || !business) {
      return notFound('Bisnis tidak ditemukan');
    }

    if (!(await canManageBusiness(supabase, user.id, businessId))) {
      return forbidden('Anda tidak memiliki akses untuk mengelola bisnis ini');
    }

    // memberId dari URL = id row di user_business_roles (PK)
    const { data: member, error: memberError } = await admin
      .from('user_business_roles')
      .select('id, user_id')
      .eq('id', memberId)
      .eq('business_id', businessId)
      .single();

    if (memberError || !member) {
      return notFound('Anggota tidak ditemukan');
    }

    // Cegah creator mengeluarkan dirinya sendiri
    if (member.user_id === business.created_by) {
      return badRequest('Pemilik bisnis tidak bisa dikeluarkan');
    }

    const { error: deleteError } = await admin
      .from('user_business_roles')
      .delete()
      .eq('id', memberId);

    if (deleteError) throw deleteError;

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error removing member:', error);
    const message = error instanceof Error ? error.message : 'Gagal mengeluarkan anggota';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
