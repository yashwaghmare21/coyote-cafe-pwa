'use client';

import React, { useState } from 'react';
import { X, ShoppingCart, Minus, Plus, Loader2, Trash2 } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useCart, type CartItem } from '@/hooks/useCart';
import { useRouter } from 'next/navigation';
import toast from 'react-hot-toast';

const CartItemRow: React.FC<{ item: CartItem }> = ({ item }) => {
  const { updateQuantity, removeItem } = useCart();

  return (
    <div className="flex items-center justify-between p-4 border-b border-gray-100">
      <div className="pr-3">
        <h4 className="font-semibold text-gray-800">{item.name}</h4>
        <p className="text-sm text-gray-500">
          ₹{item.price.toFixed(2)} x {item.quantity}
        </p>
      </div>
      <div className="flex items-center space-x-2">
        <button
          type="button"
          onClick={() => updateQuantity(item.id, item.quantity - 1)}
          aria-label={`Decrease ${item.name} quantity`}
          className="p-1 border rounded hover:bg-gray-100"
        >
          <Minus size={14} />
        </button>
        <span className="w-5 text-center text-sm font-medium">{item.quantity}</span>
        <button
          type="button"
          onClick={() => updateQuantity(item.id, item.quantity + 1)}
          aria-label={`Increase ${item.name} quantity`}
          className="p-1 border rounded hover:bg-gray-100"
        >
          <Plus size={14} />
        </button>
        <button
          type="button"
          onClick={() => removeItem(item.id)}
          aria-label={`Remove ${item.name}`}
          className="p-1 text-red-500 hover:bg-red-50 rounded"
        >
          <Trash2 size={14} />
        </button>
      </div>
    </div>
  );
};

export const CartSidebar: React.FC<{ isOpen: boolean; onClose: () => void }> = ({
  isOpen,
  onClose,
}) => {
  const { items, totalAmount, totalItems, clearCart } = useCart();
  const [orderType, setOrderType] = useState<'DINE_IN' | 'TAKEAWAY'>('DINE_IN');
  const [isCheckingOut, setIsCheckingOut] = useState(false);
  const router = useRouter();

  const handleCheckout = async () => {
    setIsCheckingOut(true);
    try {
      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type: orderType,
          items: items.map((item) => ({
            id: item.id,
            quantity: item.quantity,
          })),
        }),
      });

      if (res.status === 401) {
        toast.error('Please sign in to place an order.');
        onClose();
        router.push('/login?callbackUrl=/menu');
        return;
      }

      const payload = (await res.json().catch(() => ({}))) as { error?: string };

      if (res.ok) {
        clearCart();
        onClose();
        toast.success('Order placed successfully!');
        router.push('/account');
        router.refresh();
      } else {
        toast.error(payload.error || 'Failed to place order.');
      }
    } catch {
      toast.error('Network error while placing order.');
    } finally {
      setIsCheckingOut(false);
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 bg-black/50"
          onClick={onClose}
        >
          <motion.div
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            className="fixed right-0 top-0 bottom-0 w-full max-w-sm bg-white shadow-2xl flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="p-4 border-b flex justify-between items-center">
              <h2 className="text-xl font-bold flex items-center text-[#2C1A15]">
                <ShoppingCart className="mr-2" size={20} /> Order ({totalItems})
              </h2>
              <button type="button" onClick={onClose} aria-label="Close cart">
                <X />
              </button>
            </div>

            <div className="flex-grow overflow-y-auto">
              {items.length === 0 ? (
                <div className="p-8 text-center text-gray-500 text-sm">
                  Your cart is empty. Add items from the menu to get started.
                </div>
              ) : (
                items.map((item) => <CartItemRow key={item.id} item={item} />)
              )}
            </div>

            <div className="p-4 border-t bg-gray-50 space-y-4">
              <div className="grid grid-cols-2 gap-2">
                {(['DINE_IN', 'TAKEAWAY'] as const).map((mode) => (
                  <button
                    key={mode}
                    type="button"
                    onClick={() => setOrderType(mode)}
                    className={`py-2 text-xs font-bold uppercase tracking-wider rounded-lg border transition-colors ${
                      orderType === mode
                        ? 'bg-[#2C1A15] text-white border-[#2C1A15]'
                        : 'bg-white text-gray-600 border-gray-200 hover:bg-gray-100'
                    }`}
                  >
                    {mode === 'DINE_IN' ? 'Dine In' : 'Takeaway'}
                  </button>
                ))}
              </div>

              <div className="flex justify-between text-lg font-bold text-[#2C1A15]">
                <span>Total:</span>
                <span>₹{totalAmount.toFixed(2)}</span>
              </div>
              <button
                type="button"
                onClick={handleCheckout}
                disabled={isCheckingOut || items.length === 0}
                className="w-full bg-[#C68E56] text-white py-3 rounded-lg font-bold hover:bg-[#b57d46] disabled:opacity-50 flex justify-center items-center"
              >
                {isCheckingOut ? <Loader2 className="animate-spin" /> : 'Place Order'}
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
