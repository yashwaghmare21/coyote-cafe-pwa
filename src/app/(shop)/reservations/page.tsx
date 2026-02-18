// src/app/(shop)/reservations/page.tsx
'use client';
import { useState } from 'react';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';

export default function ReservationsPage() {
  const [loading, setLoading] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    
    // Simulate a network request
    setTimeout(() => {
      setLoading(false);
      toast.success('Table reserved successfully! 🥂', {
        style: { background: '#2C1A15', color: '#fff' },
        iconTheme: { primary: '#C68E56', secondary: '#fff' },
      });
    }, 1500);
  };

  return (
    <div className="min-h-screen bg-[url('https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?q=80&w=2070')] bg-cover bg-center flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" />
      
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="relative z-10 bg-white p-8 md:p-12 rounded-3xl shadow-2xl max-w-lg w-full"
      >
        <div className="text-center mb-8">
          <h2 className="text-3xl font-serif font-bold text-[#2C1A15] mb-2">Book a Table</h2>
          <p className="text-gray-500">Reserve your spot for an unforgettable experience.</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-1">Date</label>
              <input required type="date" className="w-full p-3 bg-gray-50 rounded-lg border focus:border-[#C68E56] focus:ring-1 focus:ring-[#C68E56] outline-none transition-all" />
            </div>
            <div>
              <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-1">Time</label>
              <input required type="time" className="w-full p-3 bg-gray-50 rounded-lg border focus:border-[#C68E56] focus:ring-1 focus:ring-[#C68E56] outline-none transition-all" />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-1">Guests</label>
            <select className="w-full p-3 bg-gray-50 rounded-lg border focus:border-[#C68E56] outline-none">
              {[1, 2, 3, 4, 5, 6, "7+"].map(num => <option key={num} value={num}>{num} People</option>)}
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-1">Special Requests</label>
            <textarea rows={3} placeholder="Birthday, anniversary, allergies..." className="w-full p-3 bg-gray-50 rounded-lg border focus:border-[#C68E56] outline-none resize-none" />
          </div>

          <button 
            disabled={loading}
            className="w-full bg-[#C68E56] text-white py-4 rounded-xl font-bold uppercase tracking-widest hover:bg-[#b57d46] transition-colors disabled:opacity-70"
          >
            {loading ? 'Booking...' : 'Confirm Reservation'}
          </button>
        </form>
      </motion.div>
    </div>
  );
}