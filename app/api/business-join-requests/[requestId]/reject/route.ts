import { NextResponse } from 'next/server';
import { forbidden, notFound, unauthorized } from '@/lib/api/server/responses';
import { canManageBusiness, createServerClient, createAdminClient, getAuthenticatedUser } from '@/lib/supabase-server';

export async function POST(
  _request: Request,
  { params }: { params: Promise<{ requestId: string }> }
) {
  try {
    const { requestId } = await params;

    const user = await getAuthenticatedUser();
    if (!user) {
      return unauthorized('Tidak terautentikasi');
    }

    const supabase = await createServerClient();

    const admin = createAdminClient();

    const { data: req, error: fetchErr } = await admin
      .from('business_join_requests')
      .select('id, business_id, status, businesses!inner(created_by)')
      .eq('id', requestId)
      .single();

    if (fetchErr || !req) {
      return notFound('Permintaan tidak ditemukan');
    }

    const business = Array.isArray(req.businesses) ? req.businesses[0] : req.businesses;
    if (!business || !(await canManageBusiness(supabase, user.id, req.business_id))) {
      return forbidden('Anda tidak memiliki akses untuk mengelola bisnis ini');
    }

    if (req.status !== 'pending') {
      return NextResponse.json({ error: 'Permintaan sudah diproses sebelumnya' }, { status: 409 });
    }

    const { error } = await admin
      .from('business_join_requests')
      .update({
        status: 'rejected',
        reviewed_by: user.id,
        reviewed_at: new Date().toISOString(),
      })
      .eq('id', requestId);

    if (error) throw error;

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error rejecting request:', error);
    const message = error instanceof Error ? error.message : 'Gagal menolak permintaan';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
