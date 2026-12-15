'use client';

import Link from 'next/link';
import { Menu, ShoppingCart, X } from 'lucide-react';
import { useState } from 'react';
import { useCart } from '@/hooks/useCart';
import { CartSidebar } from './CartSidebar';

export default function AppHeader() {
  const { totalItems } = useCart();
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isMobileNavOpen, setIsMobileNavOpen] = useState(false);

  return (
    <>
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur shadow-sm border-b border-[#EFE8DF]">
        <div className="max-w-7xl mx-auto px-4 py-3 flex items-center justify-between">
          <Link href="/menu" className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-full bg-[#C68E56] flex items-center justify-center text-white font-bold font-serif">
              C
            </div>
            <span className="text-xl font-serif font-semibold text-[#2C1A15]">
              Coyote Café
            </span>
          </Link>

          <nav className="hidden md:flex items-center space-x-6 text-sm font-medium text-[#2C1A15]/80">
            <Link href="/dashboard" className="hover:text-[#C68E56] transition-colors">
              Home
            </Link>
            <Link href="/menu" className="hover:text-[#C68E56] transition-colors">
              Menu
            </Link>
            <Link href="/reservations" className="hover:text-[#C68E56] transition-colors">
              Book Table
            </Link>
            <Link href="/account" className="hover:text-[#C68E56] transition-colors">
              Account
            </Link>
          </nav>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setIsCartOpen(true)}
              className="relative p-2 rounded-full bg-[#F8F5F2] hover:bg-[#EFE8DF] transition-colors"
              aria-label={`View shopping cart with ${totalItems} items`}
            >
              <ShoppingCart size={22} className="text-[#2C1A15]" />
              {totalItems > 0 && (
                <span
                  className="absolute -top-1 -right-1 bg-[#C25E34] text-white text-xs font-bold rounded-full px-1.5 py-0.5 min-w-[20px] text-center"
                  aria-live="polite"
                >
                  {totalItems}
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={() => setIsMobileNavOpen((open) => !open)}
              className="md:hidden p-2 rounded-lg hover:bg-gray-100 text-[#2C1A15]"
              aria-label="Toggle navigation menu"
            >
              {isMobileNavOpen ? <X size={22} /> : <Menu size={22} />}
            </button>
          </div>
        </div>

        {isMobileNavOpen && (
          <nav className="md:hidden border-t border-[#EFE8DF] bg-white px-4 py-3 flex flex-col gap-2 text-sm font-medium text-[#2C1A15]">
            <Link href="/dashboard" className="py-1.5" onClick={() => setIsMobileNavOpen(false)}>
              Home
            </Link>
            <Link href="/menu" className="py-1.5" onClick={() => setIsMobileNavOpen(false)}>
              Menu
            </Link>
            <Link href="/reservations" className="py-1.5" onClick={() => setIsMobileNavOpen(false)}>
              Book Table
            </Link>
            <Link href="/account" className="py-1.5" onClick={() => setIsMobileNavOpen(false)}>
              Account
            </Link>
          </nav>
        )}
      </header>

      <CartSidebar isOpen={isCartOpen} onClose={() => setIsCartOpen(false)} />
    </>
  );
}
