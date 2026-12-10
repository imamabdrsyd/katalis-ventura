import { NextRequest, NextResponse } from 'next/server';
import { badRequest, forbidden, unauthorized } from '@/lib/api/server/responses';
import { canManageBusiness, getAuthenticatedUser, createServerClient } from '@/lib/supabase-server';
import { getShopeeAuthUrl } from '@/lib/ecommerce/shopee/auth';
import { businessIdSchema } from '@/lib/validations';

/**
 * GET /api/ecommerce/shopee/auth?businessId=<uuid>
 * Redirect user ke halaman otorisasi Shopee.
 * State (businessId) di-encode di redirect URL agar bisa dibaca di callback.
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

  // Verifikasi user adalah manager bisnis ini
  const supabase = await createServerClient();
  if (!(await canManageBusiness(supabase, user.id, businessId))) {
    return forbidden();
  }

  // Callback URL — sertakan businessId sebagai query param
  const appUrl = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000';
  const redirectUrl = `${appUrl}/api/ecommerce/shopee/callback?businessId=${businessId}`;

  const authUrl = getShopeeAuthUrl(redirectUrl);

  return NextResponse.redirect(authUrl);
}
