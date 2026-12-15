import { NextResponse } from 'next/server';
import { getAuthenticatedProfile } from '@/lib/auth/session';
import { createSupabaseServerClient } from '@/lib/supabase/server';
import { createOrderSchema } from '@/lib/validations';
import {
  consumeRateLimit,
  getClientIp,
  rateLimiters,
} from '@/lib/security/rate-limit';

function aggregateOrderItems(items: { id: string; quantity: number }[]): Map<string, number> | null {
  const qtyByItem = new Map<string, number>();
  for (const item of items) {
    const nextQty = (qtyByItem.get(item.id) ?? 0) + item.quantity;
    if (nextQty > 50) {
      return null;
    }
    qtyByItem.set(item.id, nextQty);
  }
  return qtyByItem;
}

export async function POST(request: Request) {
  const profile = await getAuthenticatedProfile();
  if (!profile) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const ip = getClientIp(request.headers);
  const limitCheck = await consumeRateLimit(
    rateLimiters.ordersUser(),
    `${profile.id}:${ip}`,
  );
  if (!limitCheck.allowed) {
    return NextResponse.json(
      { error: 'Too many order requests. Please wait before placing another order.' },
      {
        status: 429,
        headers: { 'Retry-After': String(limitCheck.retryAfterSeconds) },
      },
    );
  }

  try {
    const body = await request.json();
    const parsed = createOrderSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: 'Invalid order payload' },
        { status: 400 },
      );
    }

    const qtyByItem = aggregateOrderItems(parsed.data.items);
    if (!qtyByItem) {
      return NextResponse.json(
        { error: 'Quantity per item cannot exceed 50' },
        { status: 400 },
      );
    }

    const aggregatedItems = [...qtyByItem.entries()].map(([id, quantity]) => ({
      id,
      quantity,
    }));

    const supabase = await createSupabaseServerClient();

    // Prefer single-transaction Postgres RPC when migration 20261215010000 is applied.
    const { data: rpcOrderId, error: rpcError } = await supabase.rpc(
      'create_order_with_items',
      {
        p_type: parsed.data.type,
        p_items: aggregatedItems,
      },
    );

    if (!rpcError && rpcOrderId) {
      return NextResponse.json({ success: true, orderId: rpcOrderId }, { status: 201 });
    }

    if (rpcError && rpcError.code !== 'PGRST202') {
      const isValidationErr =
        rpcError.code === 'P0001' || rpcError.message.toLowerCase().includes('unavailable');
      return NextResponse.json(
        { error: isValidationErr ? rpcError.message : 'Failed to place order' },
        { status: isValidationErr ? 400 : 500 },
      );
    }

    // Fallback when atomic RPC is not yet deployed in Supabase.
    const itemIds = aggregatedItems.map((i) => i.id);
    const { data: menuItems, error: menuError } = await supabase
      .from('menu_items')
      .select('id, price, is_available')
      .in('id', itemIds);

    if (menuError) {
      console.error('Menu lookup failed:', menuError.message);
      return NextResponse.json({ error: 'Failed to place order' }, { status: 500 });
    }

    const menuMap = new Map((menuItems ?? []).map((m) => [m.id, m]));
    let computedTotal = 0;
    const orderItemsData: {
      menu_item_id: string;
      quantity: number;
      price_at_time: number;
    }[] = [];

    for (const reqItem of aggregatedItems) {
      const dbItem = menuMap.get(reqItem.id);
      if (!dbItem || !dbItem.is_available) {
        return NextResponse.json(
          { error: 'One or more menu items are unavailable' },
          { status: 400 },
        );
      }
      const unitPrice = Number(dbItem.price);
      computedTotal += unitPrice * reqItem.quantity;
      orderItemsData.push({
        menu_item_id: dbItem.id,
        quantity: reqItem.quantity,
        price_at_time: unitPrice,
      });
    }

    const { data: order, error: orderError } = await supabase
      .from('orders')
      .insert({
        user_id: profile.id,
        status: 'PENDING',
        type: parsed.data.type,
        total_amount: Number(computedTotal.toFixed(2)),
      })
      .select('id')
      .single();

    if (orderError || !order) {
      console.error('Order creation failed:', orderError?.message);
      return NextResponse.json({ error: 'Failed to place order' }, { status: 500 });
    }

    const { error: itemsError } = await supabase.from('order_items').insert(
      orderItemsData.map((item) => ({
        order_id: order.id,
        ...item,
      })),
    );

    if (itemsError) {
      console.error('Order items insertion failed:', itemsError.message);
      return NextResponse.json({ error: 'Failed to place order' }, { status: 500 });
    }

    return NextResponse.json({ success: true, orderId: order.id }, { status: 201 });
  } catch {
    return NextResponse.json({ error: 'Invalid request body' }, { status: 400 });
  }
}
