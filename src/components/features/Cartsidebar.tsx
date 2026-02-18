// src/components/features/CartSidebar.tsx
'use client';
import React, { useState } from 'react';
import { X, ShoppingCart, Minus, Plus, Loader2 } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useCart } from '../../hooks/useCart';
import { useRouter } from 'next/navigation';

// --- Cart Item Row Component ---
const CartItemRow: React.FC<{ item: any }> = ({ item }) => {
  const { updateQuantity, removeItem } = useCart();

  return (
    <div className="flex items-center justify-between p-3 border-b">
      <div>
        <h4 className="font-semibold text-gray-800">{item.name}</h4>
        <p className="text-sm text-gray-500">₹{item.price.toFixed(2)} x {item.quantity}</p>
      </div>
      <div className="flex items-center space-x-2">
        <button onClick={() => updateQuantity(item.id, item.quantity - 1)} className="p-1 border rounded hover:bg-gray-100"><Minus size={14}/></button>
        <span className="w-4 text-center">{item.quantity}</span>
        <button onClick={() => updateQuantity(item.id, item.quantity + 1)} className="p-1 border rounded hover:bg-gray-100"><Plus size={14}/></button>
      </div>
    </div>
  );
};

// --- Main Sidebar ---
export const CartSidebar: React.FC<{ isOpen: boolean; onClose: () => void }> = ({ isOpen, onClose }) => {
  const { items, totalAmount, totalItems, clearCart } = useCart();
  const [isCheckingOut, setIsCheckingOut] = useState(false);
  const router = useRouter();

  const handleCheckout = async () => {
    setIsCheckingOut(true);
    try {
      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ items, totalAmount }),
      });
      
      if (res.ok) {
        clearCart();
        onClose();
        alert("Order Placed Successfully! 🍔");
        router.refresh(); // Refresh to show updates if any
      } else {
        alert("Failed to place order.");
      }
    } catch (error) {
      alert("Network error.");
    } finally {
      setIsCheckingOut(false);
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-50 bg-black/50" onClick={onClose}>
          <motion.div initial={{ x: '100%' }} animate={{ x: 0 }} exit={{ x: '100%' }} className="fixed right-0 top-0 bottom-0 w-full max-w-sm bg-white shadow-2xl flex flex-col" onClick={e => e.stopPropagation()}>
            
            <div className="p-4 border-b flex justify-between items-center">
              <h2 className="text-xl font-bold flex items-center"><ShoppingCart className="mr-2"/> Order ({totalItems})</h2>
              <button onClick={onClose}><X/></button>
            </div>

            <div className="flex-grow overflow-y-auto">
              {items.map(item => <CartItemRow key={item.id} item={item} />)}
            </div>

            <div className="p-4 border-t bg-gray-50">
              <div className="flex justify-between text-lg font-bold mb-4">
                <span>Total:</span><span>₹{totalAmount.toFixed(2)}</span>
              </div>
              <button 
                onClick={handleCheckout}
                disabled={isCheckingOut || items.length === 0}
                className="w-full bg-green-600 text-white py-3 rounded-lg font-bold hover:bg-green-700 disabled:opacity-50 flex justify-center"
              >
                {isCheckingOut ? <Loader2 className="animate-spin" /> : "Place Order"}
              </button>
            </div>

          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};