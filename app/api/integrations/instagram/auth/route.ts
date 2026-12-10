import { NextRequest, NextResponse } from 'next/server';
import { badRequest, forbidden, unauthorized } from '@/lib/api/server/responses';
import { canManageBusiness, getAuthenticatedUser, createServerClient } from '@/lib/supabase-server';
import { getInstagramAuthUrl } from '@/lib/instagram/oauth';
import { businessIdSchema } from '@/lib/validations';

/**
 * GET /api/integrations/instagram/auth?businessId=<uuid>
 * Redirect manager ke halaman otorisasi Instagram.
 * businessId dibawa di `state` agar terbaca di callback.
 */
export async function GET(request: NextRequest) {
  const user = await getAuthenticatedUser();
  if (!user) {
    return unauthorized();
  }

  const businessId = request.nextUrl.searchParams.get('businessId');
  if (!businessId) {
    return badRequest('businessId is required');
  }

  const parsed = businessIdSchema.safeParse(businessId);
  if (!parsed.success) {
    return badRequest('Invalid business ID');
  }

  // Hanya manager bisnis ini yang boleh menghubungkan akun
  const supabase = await createServerClient();
  if (!(await canManageBusiness(supabase, user.id, businessId))) {
    return forbidden();
  }

  const appUrl = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000';
  const redirectUri = `${appUrl}/api/integrations/instagram/callback`;

  return NextResponse.redirect(getInstagramAuthUrl(redirectUri, businessId));
}
