import MenuItemCard from '@/components/ui/MenuItemCard';
import Hero from '@/components/ui/Hero';
import { createSupabaseServerClient } from '@/lib/supabase/server';

export const dynamic = 'force-dynamic';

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
  try {
    const supabase = await createSupabaseServerClient();
    const { data, error } = await supabase
      .from('menu_categories')
      .select('id, name, menu_items(id, name, description, price, image_url, is_available)')
      .order('name', { ascending: true });

    if (error || !data) {
      if (error) console.error('Failed to fetch menu:', error.message);
      return [];
    }

    return data.map((category) => ({
      id: category.id,
      name: category.name,
      items: (category.menu_items ?? [])
        .map((item) => ({
          id: item.id,
          name: item.name,
          description: item.description,
          price: Number(item.price),
          imageUrl: item.image_url,
          isAvailable: item.is_available,
        }))
        .sort((a, b) => a.name.localeCompare(b.name)),
    }));
  } catch (error) {
    console.error('Unexpected menu fetch error:', error);
    return [];
  }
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
