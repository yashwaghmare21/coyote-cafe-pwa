import { NextResponse } from 'next/server';
import { getAuthenticatedProfile } from '@/lib/auth/session';
import { createSupabaseServerClient } from '@/lib/supabase/server';

export async function POST(request: Request) {
  const seedSecret = process.env.SEED_SECRET;
  if (
    process.env.NODE_ENV !== 'development' ||
    !seedSecret ||
    request.headers.get('x-seed-secret') !== seedSecret
  ) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }

  const profile = await getAuthenticatedProfile();
  if (!profile || profile.role !== 'ADMIN') {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const supabase = await createSupabaseServerClient();

    const { data: categories, error: catError } = await supabase
      .from('menu_categories')
      .insert([{ name: 'Burgers' }, { name: 'Drinks' }, { name: 'Sides' }])
      .select('id, name');

    if (catError || !categories) {
      return NextResponse.json({ error: 'Seeding failed' }, { status: 500 });
    }

    const byName = new Map(categories.map((c) => [c.name, c.id]));

    const { error: itemError } = await supabase.from('menu_items').insert([
      {
        name: 'Coyote Classic Burger',
        description: 'Juicy beef patty with cheddar and house sauce.',
        price: 299,
        image_url: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=800',
        category_id: byName.get('Burgers'),
      },
      {
        name: 'Spicy Chicken',
        description: 'Crispy chicken breast with spicy mayo.',
        price: 349,
        image_url: 'https://images.unsplash.com/photo-1615557960916-5f4791effe9d?w=800',
        category_id: byName.get('Burgers'),
      },
      {
        name: 'Iced Latte',
        description: 'Espresso with cold milk and ice.',
        price: 199,
        image_url: 'https://images.unsplash.com/photo-1461023058943-07fcbe16d735?w=800',
        category_id: byName.get('Drinks'),
      },
      {
        name: 'Golden Fries',
        description: 'Crispy salted fries.',
        price: 149,
        image_url: 'https://images.unsplash.com/photo-1630384060421-cb20d0e0649d?w=800',
        category_id: byName.get('Sides'),
      },
    ]);

    if (itemError) {
      return NextResponse.json({ error: 'Seeding failed' }, { status: 500 });
    }

    return NextResponse.json({ message: 'Database seeded!' });
  } catch {
    return NextResponse.json({ error: 'Seeding failed' }, { status: 500 });
  }
}
