// src/app/api/menu/route.ts
import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET() {
  try {
    const menu = await prisma.menuCategory.findMany({
      orderBy: { name: 'asc' },
      include: {
        items: {
          orderBy: { name: 'asc' },
        },
      },
    });

    // Return the categorized menu data
    return NextResponse.json(menu);
  } catch (error) {
    // Log the full error in the server console for debugging
    console.error('Error fetching menu:', error);
    return NextResponse.json({ error: "Failed to load menu data" }, { status: 500 });
  }
}