// src/app/api/orders/route.ts
import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { items, totalAmount } = body;

    // 1. Create the Order and OrderItems in one transaction
    const order = await prisma.order.create({
      data: {
        totalAmount: totalAmount,
        status: 'PENDING',
        type: 'DINE_IN',
        // For this demo, we are assigning a dummy user ID since we skipped full login enforcement on frontend
        // In a real app, this comes from the session
        userId: (await prisma.user.findFirst())?.id || 'guest', 
        items: {
          create: items.map((item: any) => ({
            menuItemId: item.id,
            quantity: item.quantity,
            priceAtTime: item.price
          }))
        }
      }
    });

    return NextResponse.json({ success: true, orderId: order.id });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: "Failed to place order" }, { status: 500 });
  }
}