import Link from 'next/link';
import { Calendar, Package, UtensilsCrossed } from 'lucide-react';
import { requireAuth } from '@/lib/auth/session';
import { createSupabaseServerClient } from '@/lib/supabase/server';

export const dynamic = 'force-dynamic';

interface AccountOrderRow {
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

interface AccountReservationRow {
  id: string;
  date: string;
  guests: number;
  status: string;
}

const statusBadges: Record<string, string> = {
  PENDING: 'bg-yellow-100 text-yellow-800',
  COOKING: 'bg-blue-100 text-blue-800',
  COMPLETED: 'bg-green-100 text-green-700',
  CANCELLED: 'bg-red-100 text-red-700',
};

export default async function AccountPage() {
  const profile = await requireAuth('/account');
  const supabase = await createSupabaseServerClient();

  const [{ data: ordersData }, { data: reservationsData }] = await Promise.all([
    supabase
      .from('orders')
      .select(
        'id, status, type, total_amount, created_at, order_items(id, quantity, price_at_time, menu_items(name))',
      )
      .eq('user_id', profile.id)
      .order('created_at', { ascending: false }),
    supabase
      .from('reservations')
      .select('id, date, guests, status')
      .eq('user_id', profile.id)
      .order('date', { ascending: true }),
  ]);

  const orders = (ordersData as AccountOrderRow[] | null) ?? [];
  const reservations = (reservationsData as AccountReservationRow[] | null) ?? [];

  const firstName = profile.full_name.split(' ')[0] || 'Guest';
  const initial = firstName.charAt(0).toUpperCase();

  return (
    <div className="min-h-screen bg-[#F8F5F2] p-6 sm:p-12">
      <div className="max-w-4xl mx-auto">
        <div className="flex flex-wrap items-center justify-between gap-4 mb-10">
          <div className="flex items-center gap-5">
            <div className="w-16 h-16 bg-[#2C1A15] rounded-full flex items-center justify-center text-white text-2xl font-serif">
              {initial}
            </div>
            <div>
              <h1 className="text-3xl font-serif font-bold text-[#2C1A15]">
                Hello, {firstName}!
              </h1>
              <p className="text-gray-500 text-sm">{profile.email ?? profile.phone}</p>
            </div>
          </div>

          <div className="flex gap-3">
            <Link
              href="/menu"
              className="px-4 py-2 rounded-lg bg-[#2C1A15] text-white text-sm font-semibold hover:bg-[#3d261f] transition-colors"
            >
              Order Food
            </Link>
            <Link
              href="/reservations"
              className="px-4 py-2 rounded-lg border border-[#C68E56] text-[#C68E56] text-sm font-semibold hover:bg-[#C68E56] hover:text-white transition-colors"
            >
              Book Table
            </Link>
          </div>
        </div>

        <div className="grid md:grid-cols-3 gap-8">
          <div className="space-y-4">
            <div className="bg-white p-5 rounded-xl shadow-sm border border-[#C68E56]/20">
              <div className="flex items-center gap-3 text-[#C68E56] font-bold mb-3">
                <Calendar size={20} /> Upcoming Reservations
              </div>
              {reservations.length === 0 ? (
                <p className="text-xs text-gray-500">
                  No reservations yet.{' '}
                  <Link href="/reservations" className="underline text-[#C68E56]">
                    Book a table
                  </Link>
                </p>
              ) : (
                <ul className="space-y-3">
                  {reservations.map((res) => (
                    <li
                      key={res.id}
                      className="text-sm border-t border-gray-100 pt-2 flex justify-between items-center"
                    >
                      <div>
                        <p className="font-medium text-[#2C1A15]">
                          {new Date(res.date).toLocaleString()}
                        </p>
                        <p className="text-xs text-gray-500">{res.guests} guests</p>
                      </div>
                      <span
                        className={`text-[10px] font-bold px-2 py-0.5 rounded-full uppercase ${
                          statusBadges[res.status] ?? 'bg-gray-100 text-gray-600'
                        }`}
                      >
                        {res.status}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>

          <div className="md:col-span-2 space-y-5">
            <h2 className="text-xl font-bold text-[#2C1A15] flex items-center gap-2">
              <Package size={20} className="text-[#C68E56]" /> Order History
            </h2>

            {orders.length === 0 ? (
              <div className="bg-white p-8 rounded-2xl shadow-sm border border-gray-100 text-center">
                <UtensilsCrossed className="mx-auto mb-3 text-gray-300" size={32} />
                <p className="text-gray-600 font-medium mb-2">No orders placed yet.</p>
                <Link
                  href="/menu"
                  className="inline-block text-sm font-bold text-[#C68E56] hover:underline"
                >
                  Browse the menu →
                </Link>
              </div>
            ) : (
              orders.map((order) => (
                <div
                  key={order.id}
                  className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100"
                >
                  <div className="flex justify-between items-start mb-4">
                    <div>
                      <span
                        className={`text-xs font-bold px-3 py-1 rounded-full uppercase ${
                          statusBadges[order.status] ?? 'bg-gray-100 text-gray-700'
                        }`}
                      >
                        {order.status}
                      </span>
                      <h3 className="font-bold text-lg mt-2 text-[#2C1A15]">
                        Order #{order.id.slice(-6)}
                      </h3>
                      <p className="text-sm text-gray-400">
                        {new Date(order.created_at).toLocaleString()} · {order.type}
                      </p>
                    </div>
                    <span className="font-serif text-xl font-bold text-[#2C1A15]">
                      ₹{Number(order.total_amount).toFixed(2)}
                    </span>
                  </div>

                  <div className="border-t border-gray-100 pt-3 space-y-1.5">
                    {(order.order_items ?? []).map((item) => {
                      const menuObj = Array.isArray(item.menu_items)
                        ? item.menu_items[0]
                        : item.menu_items;
                      return (
                        <div
                          key={item.id}
                          className="flex justify-between text-sm text-gray-600"
                        >
                          <span>
                            {item.quantity}x {menuObj?.name ?? 'Menu Item'}
                          </span>
                          <span>₹{Number(item.price_at_time).toFixed(2)}</span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
