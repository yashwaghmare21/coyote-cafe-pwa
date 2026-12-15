import { NextResponse } from 'next/server';
import { createSupabaseServerClient } from '@/lib/supabase/server';
import { registerSchema } from '@/lib/validations';
import {
  consumeRateLimit,
  getClientIp,
  rateLimiters,
} from '@/lib/security/rate-limit';

export async function POST(request: Request) {
  const ip = getClientIp(request.headers);
  const limitCheck = await consumeRateLimit(rateLimiters.registerIp(), ip);
  if (!limitCheck.allowed) {
    return NextResponse.json(
      { error: 'Too many registration attempts. Please try again later.' },
      {
        status: 429,
        headers: { 'Retry-After': String(limitCheck.retryAfterSeconds) },
      },
    );
  }

  try {
    const body = await request.json();
    const validation = registerSchema.safeParse(body);

    if (!validation.success) {
      return NextResponse.json(
        { error: validation.error.flatten() },
        { status: 400 },
      );
    }

    const { email, password, fullName, phone } = validation.data;
    const supabase = await createSupabaseServerClient();

    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: {
          full_name: fullName,
          phone,
        },
      },
    });

    if (error) {
      // Generic response prevents email/phone account enumeration.
      return NextResponse.json(
        { error: 'Unable to complete registration with the provided details.' },
        { status: 400 },
      );
    }

    return NextResponse.json(
      {
        message: 'Registration initiated. Please check your email if verification is required.',
        userId: data.user?.id ?? null,
      },
      { status: 201 },
    );
  } catch {
    return NextResponse.json(
      { error: 'Invalid request body' },
      { status: 400 },
    );
  }
}
