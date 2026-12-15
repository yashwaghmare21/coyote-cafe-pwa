import { redirect } from 'next/navigation';
import { createSupabaseServerClient } from '@/lib/supabase/server';

export interface UserProfile {
  id: string;
  full_name: string;
  email: string | null;
  phone: string | null;
  role: 'CUSTOMER' | 'ADMIN';
  status: 'ACTIVE' | 'BLOCKED';
}

/**
 * Resolves the verified Supabase Auth user and their active public.users profile.
 * Returns null if unauthenticated or if the account is blocked.
 */
export async function getAuthenticatedProfile(): Promise<UserProfile | null> {
  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    return null;
  }

  const { data: profile, error: profileError } = await supabase
    .from('users')
    .select('id, full_name, email, phone, role, status')
    .eq('id', user.id)
    .maybeSingle();

  if (profileError || !profile || profile.status !== 'ACTIVE') {
    return null;
  }

  return profile as UserProfile;
}

/**
 * Requires an active authenticated user in Server Components; redirects to /login otherwise.
 */
export async function requireAuth(callbackPath = '/dashboard'): Promise<UserProfile> {
  const profile = await getAuthenticatedProfile();
  if (!profile) {
    redirect(`/login?callbackUrl=${encodeURIComponent(callbackPath)}`);
  }
  return profile;
}

/**
 * Requires an active ADMIN user in Server Components; redirects non-admins.
 */
export async function requireAdmin(): Promise<UserProfile> {
  const profile = await requireAuth('/admin');
  if (profile.role !== 'ADMIN') {
    redirect('/dashboard');
  }
  return profile;
}
