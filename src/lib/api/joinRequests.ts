import { createClient } from '@/lib/supabase';

export type JoinRequestStatus = 'pending' | 'approved' | 'rejected';

/** Akses yang diminta requester — usulan saja, role final dipilih pemilik saat approve (migr 161). */
export type JoinRequestedRole = 'investor' | 'business_manager';

export interface JoinRequest {
  id: string;
  business_id: string;
  requester_id: string;
  status: JoinRequestStatus;
  requested_role: JoinRequestedRole;
  message: string | null;
  reviewed_by: string | null;
  reviewed_at: string | null;
  created_at: string;
  updated_at: string;
  requester?: {
    id: string;
    full_name: string | null;
    avatar_url: string | null;
    email?: string;
  };
}

export async function submitJoinRequest(
  businessId: string,
  requesterId: string,
  requestedRole: JoinRequestedRole = 'investor',
  message?: string
): Promise<JoinRequest> {
  const supabase = createClient();

  // Upsert handles the case where a user was removed and wants to re-join:
  // an old approved/rejected row would block a fresh INSERT due to the
  // UNIQUE(business_id, requester_id) constraint, so we reset it to pending.
  const { data, error } = await supabase
    .from('business_join_requests')
    .upsert(
      {
        business_id: businessId,
        requester_id: requesterId,
        requested_role: requestedRole,
        message: message || null,
        status: 'pending',
        reviewed_by: null,
        reviewed_at: null,
      },
      { onConflict: 'business_id,requester_id' }
    )
    .select()
    .single()
    .overrideTypes<JoinRequest, { merge: false }>();

  if (error) throw error;
  return data;
}

export async function cancelJoinRequest(requestId: string): Promise<void> {
  const supabase = createClient();
  const { error } = await supabase
    .from('business_join_requests')
    .delete()
    .eq('id', requestId);
  if (error) throw error;
}

export async function getMyJoinRequests(): Promise<JoinRequest[]> {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return [];

  const { data, error } = await supabase
    .from('business_join_requests')
    .select('*')
    .eq('requester_id', user.id)
    .order('created_at', { ascending: false })
    .overrideTypes<JoinRequest[], { merge: false }>();

  if (error) throw error;
  return data || [];
}

export async function getBusinessJoinRequests(businessId: string): Promise<JoinRequest[]> {
  const supabase = createClient();
  const { data: requests, error } = await supabase
    .from('business_join_requests')
    .select('*')
    .eq('business_id', businessId)
    .order('created_at', { ascending: false });

  if (error) throw error;
  if (!requests || requests.length === 0) return [];

  const requesterIds = Array.from(new Set(requests.map((r) => r.requester_id)));
  const { data: profiles } = await supabase
    .from('profiles')
    .select('id, full_name, avatar_url')
    .in('id', requesterIds);

  const profileMap = new Map((profiles || []).map((p: any) => [p.id, p]));

  return requests.map((r) => ({
    ...r,
    requester: profileMap.get(r.requester_id) || { id: r.requester_id, full_name: null, avatar_url: null },
  })) as JoinRequest[];
}

