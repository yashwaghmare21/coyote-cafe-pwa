import type { MetadataRoute } from 'next';

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'Coyote Café | Artisan Coffee & Gourmet Delights',
    short_name: 'Coyote Café',
    description:
      'Where artisan coffee meets culinary excellence. Order handcrafted beverages, gourmet dishes, and book your table.',
    start_url: '/menu',
    display: 'standalone',
    background_color: '#F8F5F2',
    theme_color: '#2C1A15',
    icons: [
      {
        src: '/favicon.ico',
        sizes: 'any',
        type: 'image/x-icon',
      },
    ],
  };
}
