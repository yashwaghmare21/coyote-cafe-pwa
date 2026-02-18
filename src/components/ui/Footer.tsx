import { Facebook, Twitter, Instagram, MapPin, Phone, Mail } from 'lucide-react';

export default function Footer() {
  return (
    <footer id="contact" className="bg-[#2C1A15] text-white py-16 px-6 md:px-12 mt-auto">
      <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-10 mb-10">
        
        {/* Brand Column */}
        <div className="space-y-4">
          <h4 className="font-serif text-3xl mb-6">Coyote <span className="text-[#C68E56]">Cafe</span></h4>
          <p className="text-gray-400 text-sm leading-relaxed">
            Crafting moments, one cup at a time. Bringing authentic flavors to your neighborhood since 2023.
          </p>
          <div className="flex space-x-4 pt-2">
            <a href="#" className="p-2 bg-white/10 rounded-full hover:bg-[#b88450] transition-colors"><Facebook size={18}/></a>
            <a href="#" className="p-2 bg-white/10 rounded-full hover:bg-[#C68E56] transition-colors"><Instagram size={18}/></a>
            <a href="#" className="p-2 bg-white/10 rounded-full hover:bg-[#C68E56] transition-colors"><Twitter size={18}/></a>
          </div>
        </div>

        {/* Hours Column */}
        <div>
          <h4 className="font-serif text-xl mb-6 border-b-2 border-[#C68E56] inline-block pb-2">Opening Hours</h4>
          <ul className="text-gray-400 text-sm space-y-3">
            <li className="flex justify-between"><span>Mon - Fri:</span> <span>7am - 8pm</span></li>
            <li className="flex justify-between"><span>Saturday:</span> <span>8am - 9pm</span></li>
            <li className="flex justify-between"><span>Sunday:</span> <span>8am - 6pm</span></li>
          </ul>
        </div>

        {/* Contact Column */}
        <div>
          <h4 className="font-serif text-xl mb-6 border-b-2 border-[#C68E56] inline-block pb-2">Contact Us</h4>
          <div className="space-y-4 text-gray-400 text-sm">
            <p className="flex items-center gap-3"><MapPin size={16} className="text-[#C68E56]"/> 123 Coffee Street, Cityville</p>
            <p className="flex items-center gap-3"><Phone size={16} className="text-[#C68E56]"/> (555) 123-4567</p>
            <p className="flex items-center gap-3"><Mail size={16} className="text-[#C68E56]"/> hello@beanandbrew.com</p>
          </div>
        </div>
      </div>

      <div className="border-t border-gray-800 pt-8 text-center text-gray-500 text-xs">
        &copy; 2025 Bean & Brew Cafe. All Rights Reserved.
      </div>
    </footer>
  );
}