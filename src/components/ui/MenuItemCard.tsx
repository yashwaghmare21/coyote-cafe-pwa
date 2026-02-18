'use client';

import React from 'react';
import { motion } from 'framer-motion';
import Image from 'next/image';
import { useCart } from '../../hooks/useCart'; 
import toast from 'react-hot-toast'; 

interface MenuItemCardProps {
  id: string;
  name: string;
  description: string;
  price: number;
  imageUrl: string;
  isAvailable: boolean;
}

const MenuItemCard: React.FC<MenuItemCardProps> = (item) => {
  const { addItem } = useCart();
  const formattedPrice = `₹${item.price.toFixed(2)}`;

  const handleAddToCart = () => {
    // 1. Add to internal cart state
    addItem({ 
      id: item.id, 
      name: item.name, 
      price: item.price, 
      quantity: 1 
    });
    
    // 2. Trigger the "Industrial" style popup
    toast.success(`${item.name} added! 🛒`, {
      style: {
        background: '#2C1A15', // Coyote Café Dark Brown
        color: '#fff',
        fontWeight: 'bold',
      },
      iconTheme: {
        primary: '#C68E56', // Coyote Café Gold/Accent
        secondary: '#fff',
      },
      duration: 2000, // Disappears after 2 seconds
    });
  };

  return (
    <motion.article
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      whileHover={{ y: -10 }} // Card floats up when hovered
      className="bg-white rounded-[15px] overflow-hidden shadow-lg transition-all duration-300 text-left group h-full flex flex-col"
    >
      {/* Image Area */}
      <div className="relative h-[250px] w-full overflow-hidden">
        <Image
          src={item.imageUrl || 'https://via.placeholder.com/400'}
          alt={item.name}
          fill
          className="object-cover transition-transform duration-500 group-hover:scale-110"
        />
        {!item.isAvailable && (
          <div className="absolute inset-0 bg-black/60 flex items-center justify-center text-white font-bold tracking-widest">
            SOLD OUT
          </div>
        )}
      </div>

      {/* Content Area */}
      <div className="p-6 flex flex-col flex-grow">
        <div className="flex justify-between items-start mb-3">
          <h3 className="text-xl font-serif font-bold text-[#2C1A15]">{item.name}</h3>
          <span className="text-[#C68E56] font-bold text-lg">{formattedPrice}</span>
        </div>
        
        <p className="text-[#7A6C65] text-sm mb-6 line-clamp-2 flex-grow">{item.description}</p>
        
        {/* UPGRADE: Changed to motion.button for click animation */}
        <motion.button
          whileTap={{ scale: 0.95 }} // Button shrinks slightly when clicked (Tactile feedback)
          onClick={handleAddToCart}
          disabled={!item.isAvailable}
          className={`w-full py-3 rounded-full font-bold uppercase text-xs tracking-widest transition-colors
            ${item.isAvailable 
              ? 'border-2 border-[#C68E56] text-[#C68E56] hover:bg-[#C68E56] hover:text-white' 
              : 'bg-gray-200 text-gray-400 cursor-not-allowed border-2 border-transparent'}`
          }
        >
          {item.isAvailable ? 'Add to Order' : 'Unavailable'}
        </motion.button>
      </div>
    </motion.article>
  );
};

export default MenuItemCard;