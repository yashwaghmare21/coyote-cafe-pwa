// src/app/api/seed/route.ts
import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET() {
  try {
    await prisma.menuItem.deleteMany();
    await prisma.menuCategory.deleteMany();

    const burgers = await prisma.menuCategory.create({ data: { name: 'Burgers' } });
    const drinks = await prisma.menuCategory.create({ data: { name: 'Drinks' } });
    const sides = await prisma.menuCategory.create({ data: { name: 'Sides' } });

    await prisma.menuItem.createMany({
      data: [
        {
          name: 'Coyote Classic Burger',
          description: 'Juicy beef patty with cheddar and house sauce.',
          price: 299,
          imageUrl: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=800',
          categoryId: burgers.id,
        },
        {
          name: 'Spicy Chicken',
          description: 'Crispy chicken breast with spicy mayo.',
          price: 349,
          imageUrl: 'https://images.unsplash.com/photo-1615557960916-5f4791effe9d?w=800',
          categoryId: burgers.id,
        },
        {
          name: 'Iced Latte',
          description: 'Espresso with cold milk and ice.',
          price: 199,
          imageUrl: 'https://images.unsplash.com/photo-1461023058943-07fcbe16d735?w=800',
          categoryId: drinks.id,
        },
        {
          name: 'Golden Fries',
          description: 'Crispy salted fries.',
          price: 149,
          // UPDATED LINK HERE:
          imageUrl: 'https://images.unsplash.com/photo-1630384060421-cb20d0e0649d?w=800',
          categoryId: sides.id,
        },
      ],
    });

    return NextResponse.json({ message: "Database seeded with NEW images! 🍟" });
  } catch (error) {
    return NextResponse.json({ error: "Seeding failed" }, { status: 500 });
  }
}