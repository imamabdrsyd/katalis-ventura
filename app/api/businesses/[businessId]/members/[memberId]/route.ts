import { NextResponse } from 'next/server';
import { badRequest, forbidden, notFound, unauthorized } from '@/lib/api/server/responses';
import { canManageBusiness, createAdminClient, createServerClient, getAuthenticatedUser } from '@/lib/supabase-server';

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
