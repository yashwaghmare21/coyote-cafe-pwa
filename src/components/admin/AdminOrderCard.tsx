'use client';

import { updateOrderStatus } from '@/app/actions'; 
import toast from 'react-hot-toast';

// Define colors for different statuses
const statusColors = {
  PENDING: 'bg-yellow-100 text-yellow-800 border-yellow-500',
  COOKING: 'bg-blue-100 text-blue-800 border-blue-500',
  COMPLETED: 'bg-green-100 text-green-800 border-green-500',
  CANCELLED: 'bg-red-100 text-red-800 border-red-500',
};

export default function AdminOrderCard({ order }: { order: any }) {
  
  const handleStatusChange = async (newStatus: string) => {
    const result = await updateOrderStatus(order.id, newStatus);
    if (result.success) {
      toast.success(`Order marked as ${newStatus}`);
    } else {
      toast.error('Failed to update order');
    }
  };

  const colorClass = statusColors[order.status as keyof typeof statusColors] || 'bg-gray-100 border-gray-500';

  return (
    <div className={`bg-white p-6 rounded-xl shadow-md border-l-4 ${colorClass} transition-all`}>
      <div className="flex justify-between items-start mb-4">
        <div>
          <span className={`px-3 py-1 text-sm font-bold rounded-full uppercase ${colorClass.split(' ')[0]} ${colorClass.split(' ')[1]}`}>
            {order.status}
          </span>
          <h3 className="mt-2 font-semibold text-gray-700">Order #{order.id.slice(-4)}</h3>
          {/* We add suppressHydrationWarning to the <p> tag specifically */}
     <p className="text-sm text-gray-500" suppressHydrationWarning>
        {new Date(order.createdAt).toLocaleString()}
        </p>
        </div>
        <div className="text-right">
          {/* FIX: We removed the .toNumber() here because we did it in the parent file */}
          <p className="text-2xl font-bold text-gray-800">
            ₹{order.totalAmount.toFixed(2)}
          </p>
          <p className="text-sm text-gray-500 uppercase">{order.type}</p>
        </div>
      </div>

      <div className="border-t border-b py-4 space-y-2 mb-4">
        {order.items.map((item: any) => (
          <div key={item.id} className="flex justify-between text-gray-700 font-medium">
            <span>{item.quantity}x {item.menuItem.name}</span>
            {/* FIX: Removed .toNumber() here too */}
            <span>₹{item.priceAtTime}</span>
          </div>
        ))}
      </div>
      // ... inside AdminOrderCard ...

        <div>
          <span className={`px-3 py-1 text-sm font-bold rounded-full uppercase ${colorClass.split(' ')[0]} ${colorClass.split(' ')[1]}`}>
            {order.status}
          </span>
          <h3 className="mt-2 font-semibold text-gray-700">Order #{order.id.slice(-4)}</h3>
          
          {/* FIX IS HERE: Add suppressHydrationWarning */}
          <p className="text-sm text-gray-500" suppressHydrationWarning>
            {new Date(order.createdAt).toLocaleString()}
          </p>
          
        </div>
// ... rest of code

      <div className="flex gap-3 mt-4">
        {order.status === 'PENDING' && (
          <button 
            onClick={() => handleStatusChange('COOKING')}
            className="flex-1 bg-blue-600 text-white py-2 rounded-lg hover:bg-blue-700 font-bold shadow-sm"
          >
            Start Cooking 👨‍🍳
          </button>
        )}
        
        {order.status === 'COOKING' && (
          <button 
            onClick={() => handleStatusChange('COMPLETED')}
            className="flex-1 bg-green-600 text-white py-2 rounded-lg hover:bg-green-700 font-bold shadow-sm"
          >
            Mark Ready ✅
          </button>
        )}

        {order.status !== 'COMPLETED' && order.status !== 'CANCELLED' && (
           <button 
             onClick={() => handleStatusChange('CANCELLED')}
             className="px-4 py-2 text-red-500 font-bold hover:bg-red-50 rounded-lg"
           >
             Cancel
           </button>
        )}
      </div>
    </div>
  );
}