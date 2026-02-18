import MenuItemCard from '@/components/ui/MenuItemCard';
import Hero from '@/components/ui/Hero';
import { prisma } from '@/lib/prisma';
import React from 'react';
import { Decimal } from '@prisma/client/runtime/library';

interface MenuItem {
  id: string;
  name: string;
  description: string;
  price: number;
  imageUrl: string;
  isAvailable: boolean;
}

interface MenuCategory {
  id: string;
  name: string;
  items: MenuItem[];
}

async function getMenuData(): Promise<MenuCategory[]> {
  const menu = await prisma.menuCategory.findMany({
    orderBy: { name: 'asc' },
    include: {
      items: {
        orderBy: { name: 'asc' },
      },
    },
  });
  
  return menu.map(category => ({
    ...category,
    items: category.items.map(item => ({
      ...item,
      price: (item.price as Decimal).toNumber(), 
    }))
  })) as MenuCategory[];
}

export default async function MenuPage() {
  const menuData = await getMenuData();

  return (
    <div className="bg-[#F8F5F2]">
      <Hero />

      <div id="menu" className="max-w-7xl mx-auto p-6 sm:p-12">
        <div className="text-center mb-16">
          <p className="text-[#C68E56] font-semibold uppercase tracking-widest mb-2">Discover</p>
          <h2 className="text-4xl md:text-5xl font-serif font-bold text-[#2C1A15]">Our Favorites</h2>
        </div>

        {menuData.length === 0 ? (
          <p className="text-center text-gray-500">Menu is currently empty.</p>
        ) : (
          menuData.map((category) => (
            <section key={category.id} className="mb-20">
              <h3 className="text-3xl font-serif font-bold text-[#2C1A15] border-b-2 border-[#C68E56] inline-block mb-10 pb-2">
                {category.name}
              </h3>
              
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-10">
                {category.items.map((item) => (
                  <MenuItemCard
                    key={item.id}
                    id={item.id}
                    name={item.name}
                    description={item.description}
                    price={item.price}
                    imageUrl={item.imageUrl}
                    isAvailable={item.isAvailable}
                  />
                ))}
              </div>
            </section>
          ))
        )}
      </div>
    </div>
  );
}