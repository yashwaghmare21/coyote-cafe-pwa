// src/hooks/useCart.ts
'use client';
import { create } from 'zustand';

export interface CartItem {
  id: string;
  name: string;
  price: number;
  quantity: number;
}

interface CartState {
  items: CartItem[];
  totalItems: number;
  totalAmount: number;
  addItem: (item: CartItem) => void;
  removeItem: (itemId: string) => void;
  clearCart: () => void;
  updateQuantity: (itemId: string, quantity: number) => void;
}

const calculateTotals = (items: CartItem[]) => {
  const totalItems = items.reduce((sum, item) => sum + item.quantity, 0);
  const totalAmount = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  return { totalItems, totalAmount: parseFloat(totalAmount.toFixed(2)) };
};

// Simpler version without 'persist' to fix hydration errors
export const useCart = create<CartState>((set, get) => ({
  items: [],
  totalItems: 0,
  totalAmount: 0.00,

  addItem: (newItem) => {
    console.log("Adding Item:", newItem); // <-- Debug Log
    const { items } = get();
    const existingItem = items.find((item) => item.id === newItem.id);
    let updatedItems;

    if (existingItem) {
      updatedItems = items.map((item) =>
        item.id === newItem.id ? { ...item, quantity: item.quantity + 1 } : item
      );
    } else {
      updatedItems = [...items, { ...newItem, quantity: 1 }];
    }

    set({ items: updatedItems, ...calculateTotals(updatedItems) });
  },

  removeItem: (itemId) => {
    const updatedItems = get().items.filter((item) => item.id !== itemId);
    set({ items: updatedItems, ...calculateTotals(updatedItems) });
  },

  updateQuantity: (itemId, quantity) => {
    const { items } = get();
    let updatedItems;
    if (quantity <= 0) {
      updatedItems = items.filter((item) => item.id !== itemId);
    } else {
      updatedItems = items.map((item) =>
        item.id === itemId ? { ...item, quantity } : item
      );
    }
    set({ items: updatedItems, ...calculateTotals(updatedItems) });
  },

  clearCart: () => set({ items: [], totalItems: 0, totalAmount: 0.00 }),
}));