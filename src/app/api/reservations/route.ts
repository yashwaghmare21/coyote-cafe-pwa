import { NextResponse } from 'next/server';
import { getAuthenticatedProfile } from '@/lib/auth/session';
import { createSupabaseServerClient } from '@/lib/supabase/server';
import { createReservationSchema } from '@/lib/validations';
import {
  consumeRateLimit,
  getClientIp,
  rateLimiters,
} from '@/lib/security/rate-limit';

export async function GET() {
  const profile = await getAuthenticatedProfile();
  if (!profile) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase
    .from('reservations')
    .select('id, date, guests, status, created_at')
    .eq('user_id', profile.id)
    .order('date', { ascending: true });

  if (error) {
    console.error('Failed to fetch reservations:', error.message);
    return NextResponse.json({ error: 'Failed to load reservations' }, { status: 500 });
  }

  return NextResponse.json(data ?? []);
}

export async function POST(request: Request) {
  const profile = await getAuthenticatedProfile();
  if (!profile) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const ip = getClientIp(request.headers);
  const limitCheck = await consumeRateLimit(
    rateLimiters.reservationsUser(),
    `${profile.id}:${ip}`,
  );
  if (!limitCheck.allowed) {
    return NextResponse.json(
      { error: 'Too many reservation requests. Please try again later.' },
      {
        status: 429,
        headers: { 'Retry-After': String(limitCheck.retryAfterSeconds) },
      },
    );
  }

  try {
    const body = await request.json();
    const parsed = createReservationSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || 'Invalid reservation details' },
        { status: 400 },
      );
    }

    const supabase = await createSupabaseServerClient();
    const { data, error } = await supabase
      .from('reservations')
      .insert({
        user_id: profile.id,
        date: parsed.data.date,
        guests: parsed.data.guests,
        status: 'PENDING',
      })
      .select('id, date, guests, status')
      .single();

    if (error || !data) {
      console.error('Reservation insert failed:', error?.message);
      return NextResponse.json({ error: 'Failed to create reservation' }, { status: 500 });
    }

    return NextResponse.json({ success: true, reservation: data }, { status: 201 });
  } catch {
    return NextResponse.json({ error: 'Invalid request body' }, { status: 400 });
  }
}
