import { prisma } from '@/lib/prisma';
import AdminOrderCard from '@/components/admin/AdminOrderCard';

export const dynamic = 'force-dynamic';

export default async function AdminDashboard() {
  const rawOrders = await prisma.order.findMany({
    orderBy: { createdAt: 'desc' },
    include: {
      items: {
        include: { menuItem: true }
      },
      user: true
    }
  });

  // FIX: We need to convert ALL decimals to numbers, including nested ones
  const orders = rawOrders.map((order) => ({
    ...order,
    totalAmount: order.totalAmount.toNumber(),
    items: order.items.map((item) => ({
      ...item,
      priceAtTime: item.priceAtTime.toNumber(),
      // THIS WAS MISSING: Convert the menu item price inside the item
      menuItem: {
        ...item.menuItem,
        price: item.menuItem.price.toNumber() 
      }
    })),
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