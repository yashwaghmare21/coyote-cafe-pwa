import AdminOrderCard, { type AdminOrder } from '@/components/admin/AdminOrderCard';
import { requireAdmin } from '@/lib/auth/session';
import { createSupabaseServerClient } from '@/lib/supabase/server';

export const dynamic = 'force-dynamic';

interface OrderRow {
  id: string;
  status: string;
  type: string;
  total_amount: number | string;
  created_at: string;
  order_items: {
    id: string;
    quantity: number;
    price_at_time: number | string;
    menu_items: { name: string } | { name: string }[] | null;
  }[];
}

export default async function AdminDashboard() {
  await requireAdmin();
  const supabase = await createSupabaseServerClient();

  const { data: rawOrders, error } = await supabase
    .from('orders')
    .select(
      'id, status, type, total_amount, created_at, order_items(id, quantity, price_at_time, menu_items(name))',
    )
    .order('created_at', { ascending: false });

  if (error) {
    console.error('Failed to load admin orders:', error.message);
  }

  const orders: AdminOrder[] = ((rawOrders as OrderRow[] | null) ?? []).map((order) => ({
    id: order.id,
    status: order.status,
    type: order.type,
    totalAmount: Number(order.total_amount),
    createdAt: order.created_at,
    items: (order.order_items ?? []).map((item) => {
      const menuItemObj = Array.isArray(item.menu_items)
        ? item.menu_items[0]
        : item.menu_items;
      return {
        id: item.id,
        quantity: item.quantity,
        priceAtTime: Number(item.price_at_time),
        menuItem: {
          name: menuItemObj?.name ?? 'Unknown Item',
        },
      };
    }),
  }));

  return (
    <div className="min-h-screen bg-gray-100 p-8">
      <div className="max-w-5xl mx-auto">
        <div className="flex justify-between items-center mb-8">
            <h1 className="text-3xl font-bold text-gray-800">👨‍🍳 Kitchen Display System (KDS)</h1>
            <span className="bg-white px-4 py-2 rounded-full shadow text-sm font-bold text-gray-500">
                Live Orders: {orders.length}
            </span>
        </div>
        
        <div className="grid gap-6 md:grid-cols-2"> 
          {orders.length === 0 && (
            <div className="col-span-2 text-center py-20 text-gray-400">
                <p className="text-xl">All caught up! No active orders.</p>
            </div>
          )}
          
          {orders.map((order) => (
            <AdminOrderCard key={order.id} order={order} />
          ))}
        </div>
      </div>
    </div>
  );
}
