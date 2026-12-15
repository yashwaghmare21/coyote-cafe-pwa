'use server';

import { headers } from 'next/headers';
import { redirect } from 'next/navigation';
import { createSupabaseServerClient } from '@/lib/supabase/server';
import { loginSchema } from '@/lib/validations';
import {
  consumeRateLimit,
  getClientIp,
  rateLimiters,
} from '@/lib/security/rate-limit';

function sanitizeRedirectPath(raw: FormDataEntryValue | null): string {
  if (typeof raw !== 'string') return '/dashboard';
  // Allow only relative same-origin paths (block //evil.com, /\evil.com, http://...)
  if (!raw.startsWith('/') || raw.startsWith('//') || raw.startsWith('/\\')) {
    return '/dashboard';
  }
  return raw;
}

export async function authenticate(
  _prevState: string | undefined,
  formData: FormData,
) {
  const parsed = loginSchema.safeParse({
    email: formData.get('email'),
    password: formData.get('password'),
  });

  if (!parsed.success) {
    return 'Please enter a valid email and password.';
  }

  const hdrs = await headers();
  const ip = getClientIp(hdrs);
  const emailKey = parsed.data.email.toLowerCase();

  const [ipCheck, emailCheck] = await Promise.all([
    consumeRateLimit(rateLimiters.loginIp(), ip),
    consumeRateLimit(rateLimiters.loginEmail(), emailKey),
  ]);

  if (!ipCheck.allowed || !emailCheck.allowed) {
    const retryAfter = Math.max(ipCheck.retryAfterSeconds, emailCheck.retryAfterSeconds);
    return `Too many login attempts. Please try again in ${retryAfter} seconds.`;
  }

  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase.auth.signInWithPassword({
    email: parsed.data.email,
    password: parsed.data.password,
  });

  if (error || !data.user) {
    return 'Invalid credentials.';
  }

  const { data: profile } = await supabase
    .from('users')
    .select('status')
    .eq('id', data.user.id)
    .maybeSingle();

  if (profile?.status === 'BLOCKED') {
    await supabase.auth.signOut();
    return 'Your account is blocked. Please contact support.';
  }

  await rateLimiters.loginEmail().delete(emailKey).catch(() => {});

  const target = sanitizeRedirectPath(formData.get('redirectTo'));
  redirect(target);
}
