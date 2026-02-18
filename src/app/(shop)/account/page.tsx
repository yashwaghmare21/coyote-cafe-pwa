// src/app/(shop)/account/page.tsx
import React from 'react';
import { User, Package, MapPin, CreditCard } from 'lucide-react';

export default function AccountPage() {
  return (
    <div className="min-h-screen bg-[#F8F5F2] p-6 sm:p-12">
      <div className="max-w-4xl mx-auto">
        
        {/* Header */}
        <div className="flex items-center gap-6 mb-12">
          <div className="w-20 h-20 bg-[#2C1A15] rounded-full flex items-center justify-center text-white text-3xl font-serif">
            Y
          </div>
          <div>
            <h1 className="text-3xl font-serif font-bold text-[#2C1A15]">Hello, Yash!</h1>
            <p className="text-gray-500">Member since Nov 2025</p>
          </div>
        </div>

        <div className="grid md:grid-cols-3 gap-8">
          {/* Sidebar Menu */}
          <div className="space-y-4">
            <div className="bg-white p-4 rounded-xl shadow-sm flex items-center gap-3 text-[#C68E56] font-bold border border-[#C68E56]/20 cursor-pointer">
              <Package size={20} /> Orders
            </div>
            <div className="bg-white p-4 rounded-xl shadow-sm flex items-center gap-3 text-gray-600 hover:bg-gray-50 cursor-pointer transition-colors">
              <User size={20} /> Profile Details
            </div>
            <div className="bg-white p-4 rounded-xl shadow-sm flex items-center gap-3 text-gray-600 hover:bg-gray-50 cursor-pointer transition-colors">
              <MapPin size={20} /> Addresses
            </div>
            <div className="bg-white p-4 rounded-xl shadow-sm flex items-center gap-3 text-gray-600 hover:bg-gray-50 cursor-pointer transition-colors">
              <CreditCard size={20} /> Payment Methods
            </div>
          </div>

          {/* Main Content Area (Orders List) */}
          <div className="md:col-span-2 space-y-6">
            <h2 className="text-xl font-bold text-[#2C1A15] mb-4">Recent Orders</h2>

            {/* Mock Order Card */}
            <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
              <div className="flex justify-between items-start mb-4">
                <div>
                  <span className="bg-green-100 text-green-700 text-xs font-bold px-3 py-1 rounded-full uppercase">Delivered</span>
                  <h3 className="font-bold text-lg mt-2">Order #29384</h3>
                  <p className="text-sm text-gray-400">Today at 10:30 AM</p>
                </div>
                <span className="font-serif text-xl font-bold text-[#2C1A15]">₹448.00</span>
              </div>
              <div className="border-t border-gray-100 pt-4">
                <div className="flex gap-4 overflow-x-auto pb-2">
                   {/* Little visual representations of items */}
                   <div className="w-12 h-12 bg-gray-100 rounded-lg flex-shrink-0"></div>
                   <div className="w-12 h-12 bg-gray-100 rounded-lg flex-shrink-0"></div>
                </div>
              </div>
            </div>

            {/* Mock Order Card 2 */}
            <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 opacity-70">
              <div className="flex justify-between items-start mb-4">
                 <div>
                  <span className="bg-gray-100 text-gray-600 text-xs font-bold px-3 py-1 rounded-full uppercase">Completed</span>
                  <h3 className="font-bold text-lg mt-2">Order #29102</h3>
                  <p className="text-sm text-gray-400">Yesterday</p>
                </div>
                <span className="font-serif text-xl font-bold text-[#2C1A15]">₹299.00</span>
              </div>
            </div>

          </div>
        </div>
      </div>
    </div>
  );
}