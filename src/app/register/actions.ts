'use server';

import { headers } from 'next/headers';
import { z } from 'zod';
import { createSupabaseServerClient } from '@/lib/supabase/server';
import { phoneSchema, strongPasswordSchema } from '@/lib/validations';
import {
  consumeRateLimit,
  getClientIp,
  rateLimiters,
} from '@/lib/security/rate-limit';

const otpSchema = z.object({
  phone: phoneSchema,
});

const verifySchema = z.object({
  phone: phoneSchema,
  otp: z.string().regex(/^\d{6}$/, 'OTP must be 6 digits'),
});

const profileSchema = z.object({
  name: z.string().trim().min(2, 'Name must be at least 2 characters').max(100),
  email: z.string().trim().email('Invalid email address').max(254),
  password: strongPasswordSchema,
});

function formatPhone(phone: string): string {
  return phone.startsWith('+') ? phone : `+91${phone}`;
}

export async function sendOtp(phone: string) {
  try {
    const parsed = otpSchema.safeParse({ phone: phone.trim() });
    if (!parsed.success) {
      return { error: 'Invalid phone number' };
    }

    const formattedPhone = formatPhone(parsed.data.phone);
    const ip = getClientIp(await headers());

    const [ipCheck, phoneCheck] = await Promise.all([
      consumeRateLimit(rateLimiters.otpSendIp(), ip),
      consumeRateLimit(rateLimiters.otpSendPhone(), formattedPhone),
    ]);

    if (!ipCheck.allowed || !phoneCheck.allowed) {
      const retryAfter = Math.max(ipCheck.retryAfterSeconds, phoneCheck.retryAfterSeconds);
      return { error: `Too many OTP requests. Try again in ${retryAfter}s.` };
    }

    const supabase = await createSupabaseServerClient();
    const { error } = await supabase.auth.signInWithOtp({
      phone: formattedPhone,
    });

    if (error) {
      console.error('Supabase Send OTP Error:', error.message);
      if (error.message.toLowerCase().includes('unsupported phone provider')) {
        return {
          error:
            'Phone authentication is disabled in Supabase. Enable Phone provider in Supabase Dashboard or register with email.',
        };
      }
      return { error: 'Failed to send verification code.' };
    }

    return { success: true };
  } catch (error: unknown) {
    console.error('Unexpected error in sendOtp:', error);
    return { error: 'Failed to send verification code.' };
  }
}

export async function verifyOtp(phone: string, token: string) {
  const parsed = verifySchema.safeParse({ phone: phone.trim(), otp: token.trim() });
  if (!parsed.success) {
    return { error: 'Invalid verification code format' };
  }

  const formattedPhone = formatPhone(parsed.data.phone);
  const ip = getClientIp(await headers());
  const verifyCheck = await consumeRateLimit(
    rateLimiters.otpVerify(),
    `${ip}:${formattedPhone}`,
  );

  if (!verifyCheck.allowed) {
    return {
      error: `Too many verification attempts. Try again in ${verifyCheck.retryAfterSeconds}s.`,
    };
  }

  const supabase = await createSupabaseServerClient();
  const { error } = await supabase.auth.verifyOtp({
    phone: formattedPhone,
    token: parsed.data.otp,
    type: 'sms',
  });

  if (error) {
    console.error('Supabase Verify OTP Error:', error.message);
    return { error: 'Invalid or expired verification code.' };
  }

  await rateLimiters.otpVerify().delete(`${ip}:${formattedPhone}`).catch(() => {});
  return { success: true };
}

export async function createProfile(data: {
  name: string;
  email: string;
  password: string;
}) {
  const parsed = profileSchema.safeParse(data);
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message || 'Invalid profile details' };
  }

  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();

  if (userError || !user) {
    return { error: 'User not authenticated' };
  }

  // Bind email + password to Supabase Auth user so /login works with email/password too.
  const { error: authUpdateError } = await supabase.auth.updateUser({
    email: parsed.data.email,
    password: parsed.data.password,
    data: { full_name: parsed.data.name },
  });

  if (authUpdateError) {
    console.error('Supabase Auth Update Error:', authUpdateError.message);
    return { error: 'Failed to set account credentials.' };
  }

  // Never set role/status from application code here; DB defaults and RLS enforce CUSTOMER/ACTIVE.
  const { error } = await supabase.from('users').upsert({
    id: user.id,
    full_name: parsed.data.name,
    email: parsed.data.email,
    phone: user.phone,
  });

  if (error) {
    console.error('Supabase Profile Create Error:', error.message);
    return { error: 'Failed to create profile' };
  }

  return { success: true };
}
