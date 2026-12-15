import { NextResponse } from 'next/server';
import { createSupabaseServerClient } from '@/lib/supabase/server';
import {
  consumeRateLimit,
  getClientIp,
  rateLimiters,
} from '@/lib/security/rate-limit';

export async function GET(request: Request) {
  const ip = getClientIp(request.headers);
  const limitCheck = await consumeRateLimit(rateLimiters.menuIp(), ip);
  if (!limitCheck.allowed) {
    return NextResponse.json(
      { error: 'Too many requests' },
      {
        status: 429,
        headers: { 'Retry-After': String(limitCheck.retryAfterSeconds) },
      },
    );
  }

  try {
    const supabase = await createSupabaseServerClient();
    const { data: menu, error } = await supabase
      .from('menu_categories')
      .select('id, name, created_at, menu_items(id, name, description, price, image_url, is_available)')
      .order('name', { ascending: true });

    if (error) {
      console.error('Error fetching menu:', error.message);
      return NextResponse.json({ error: 'Failed to load menu data' }, { status: 500 });
    }

    const normalized = (menu ?? []).map((cat) => ({
      id: cat.id,
      name: cat.name,
      createdAt: cat.created_at,
      items: (cat.menu_items ?? [])
        .map((item) => ({
          id: item.id,
          name: item.name,
          description: item.description,
          price: Number(item.price),
          imageUrl: item.image_url,
          isAvailable: item.is_available,
        }))
        .sort((a, b) => a.name.localeCompare(b.name)),
    }));

    return NextResponse.json(normalized, {
      headers: {
        'Cache-Control': 'public, s-maxage=60, stale-while-revalidate=300',
      },
    });
  } catch (error) {
    console.error('Error fetching menu:', error);
    return NextResponse.json({ error: 'Failed to load menu data' }, { status: 500 });
  }
}
