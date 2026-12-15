import Link from 'next/link';
import { MapPin, Phone, Mail } from 'lucide-react';

export default function Footer() {
  return (
    <footer id="contact" className="bg-[#2C1A15] text-white py-16 px-6 md:px-12 mt-auto">
      <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-10 mb-10">
        <div className="space-y-4">
          <h4 className="font-serif text-3xl mb-4">
            Coyote <span className="text-[#C68E56]">Cafe</span>
          </h4>
          <p className="text-gray-300 text-sm leading-relaxed">
            Crafting moments, one cup at a time. Where artisan coffee meets culinary excellence.
          </p>
          <div className="flex space-x-4 pt-2 text-sm text-gray-300">
            <Link href="/menu" className="hover:text-[#C68E56] transition-colors">
              Menu
            </Link>
            <Link href="/reservations" className="hover:text-[#C68E56] transition-colors">
              Reservations
            </Link>
            <Link href="/account" className="hover:text-[#C68E56] transition-colors">
              Account
            </Link>
          </div>
        </div>

        <div>
          <h4 className="font-serif text-xl mb-6 border-b-2 border-[#C68E56] inline-block pb-2">
            Opening Hours
          </h4>
          <ul className="text-gray-300 text-sm space-y-3">
            <li className="flex justify-between">
              <span>Mon - Fri:</span> <span>7am - 10pm</span>
            </li>
            <li className="flex justify-between">
              <span>Saturday:</span> <span>8am - 11pm</span>
            </li>
            <li className="flex justify-between">
              <span>Sunday:</span> <span>8am - 11pm</span>
            </li>
          </ul>
        </div>

        <div>
          <h4 className="font-serif text-xl mb-6 border-b-2 border-[#C68E56] inline-block pb-2">
            Contact Us
          </h4>
          <div className="space-y-4 text-gray-300 text-sm">
            <p className="flex items-center gap-3">
              <MapPin size={16} className="text-[#C68E56]" /> 123 Artisan Lane, Downtown District
            </p>
            <p className="flex items-center gap-3">
              <Phone size={16} className="text-[#C68E56]" /> +91 98765 43210
            </p>
            <p className="flex items-center gap-3">
              <Mail size={16} className="text-[#C68E56]" /> hello@coyotecafe.in
            </p>
          </div>
        </div>
      </div>

      <div className="border-t border-white/15 pt-8 text-center text-gray-400 text-xs">
        &copy; {new Date().getFullYear()} Coyote Cafe. All Rights Reserved.
      </div>
    </footer>
  );
}
