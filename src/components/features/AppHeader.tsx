// src/components/features/AppHeader.tsx
'use client';

import Link from 'next/link';
import { ShoppingCart } from 'lucide-react';
// Correct Path: Uses the real hook from src/hooks/useCart.ts
import { useCart } from '../../hooks/useCart'; 
import { useState } from 'react';
import { CartSidebar } from './Cartsidebar'; // Sibling component

export default function AppHeader() {
  const { totalItems } = useCart();
  const [isCartOpen, setIsCartOpen] = useState(false);
  
  return (
    <>
      <header className="sticky top-0 z-40 bg-white shadow-md">
        <div className="max-w-7xl mx-auto px-4 py-3 flex items-center justify-between">
          
          {/* Logo and Home Link */}
          <Link href="/menu" className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-full bg-yellow-500 flex items-center justify-center text-white font-bold">C</div>
            <span className="text-xl font-semibold text-gray-800">Coyote Café</span>
          </Link>
          
          {/* Navigation Links (Simple Menu and Account) */}
          <nav className="hidden md:flex space-x-6 text-gray-800/80">
            <Link href="/menu" className="hover:text-blue-700 transition-colors">Menu</Link>
            <Link href="/reservations" className="hover:text-blue-700 transition-colors">Book Table</Link>
            <Link href="/account" className="hover:text-blue-700 transition-colors">Account</Link>
          </nav>

          {/* Cart Button (Click opens the sidebar) */}
          <button 
            onClick={() => setIsCartOpen(true)}
            className="relative p-2 rounded-full bg-gray-100 hover:bg-gray-200 transition-colors"
            aria-label={`View shopping cart with ${totalItems} items`}
          >
            <ShoppingCart size={24} className="text-gray-800" />
            {totalItems > 0 && (
              <span 
                className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full px-2 py-0.5"
                aria-live="polite"
              >
                {totalItems}
              </span>
            )}
          </button>
        </div>
      </header>

      {/* The Sidebar Component (Displays cart contents) */}
      <CartSidebar isOpen={isCartOpen} onClose={() => setIsCartOpen(false)} />
    </>
  );
}