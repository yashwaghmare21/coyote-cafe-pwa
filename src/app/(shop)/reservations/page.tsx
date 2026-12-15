'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { useRouter } from 'next/navigation';
import toast from 'react-hot-toast';

export default function ReservationsPage() {
  const router = useRouter();
  const [date, setDate] = useState('');
  const [time, setTime] = useState('19:00');
  const [guests, setGuests] = useState(2);
  const [loading, setLoading] = useState(false);

  const todayMin = new Date().toISOString().split('T')[0];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!date || !time) {
      toast.error('Please select both date and time.');
      return;
    }

    const combined = new Date(`${date}T${time}:00`);
    if (Number.isNaN(combined.getTime()) || combined.getTime() <= Date.now()) {
      toast.error('Please pick a future date and time.');
      return;
    }

    setLoading(true);
    try {
      const res = await fetch('/api/reservations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          date: combined.toISOString(),
          guests,
        }),
      });

      if (res.status === 401) {
        toast.error('Please sign in to book a table.');
        router.push('/login?callbackUrl=/reservations');
        return;
      }

      const payload = (await res.json().catch(() => ({}))) as { error?: string };

      if (!res.ok) {
        toast.error(payload.error || 'Could not complete reservation.');
        return;
      }

      toast.success('Table reserved successfully!', {
        style: { background: '#2C1A15', color: '#fff' },
        iconTheme: { primary: '#C68E56', secondary: '#fff' },
      });
      router.push('/account');
      router.refresh();
    } catch {
      toast.error('Network error while booking table.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative min-h-[calc(100vh-4rem)] bg-[url('https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?q=80&w=2070')] bg-cover bg-center flex items-center justify-center p-4">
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
              <label
                htmlFor="reservation-date"
                className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-1"
              >
                Date
              </label>
              <input
                id="reservation-date"
                required
                type="date"
                min={todayMin}
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full p-3 bg-gray-50 rounded-lg border focus:border-[#C68E56] focus:ring-1 focus:ring-[#C68E56] outline-none transition-all"
              />
            </div>
            <div>
              <label
                htmlFor="reservation-time"
                className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-1"
              >
                Time
              </label>
              <input
                id="reservation-time"
                required
                type="time"
                value={time}
                onChange={(e) => setTime(e.target.value)}
                className="w-full p-3 bg-gray-50 rounded-lg border focus:border-[#C68E56] focus:ring-1 focus:ring-[#C68E56] outline-none transition-all"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="reservation-guests"
              className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-1"
            >
              Guests
            </label>
            <select
              id="reservation-guests"
              value={guests}
              onChange={(e) => setGuests(Number(e.target.value))}
              className="w-full p-3 bg-gray-50 rounded-lg border focus:border-[#C68E56] outline-none"
            >
              {[1, 2, 3, 4, 5, 6, 7, 8, 10, 12].map((num) => (
                <option key={num} value={num}>
                  {num} {num === 1 ? 'Person' : 'People'}
                </option>
              ))}
            </select>
          </div>

          <button
            type="submit"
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
