import './globals.css';
import type { Metadata } from 'next';
import { Playfair_Display, Inter } from 'next/font/google';
import { Toaster } from 'react-hot-toast';

const playfair = Playfair_Display({ subsets: ['latin'], variable: '--font-playfair' });
const inter = Inter({ subsets: ['latin'], variable: '--font-inter' });

export const metadata: Metadata = {
  title: 'Coyote Café | Artisan Coffee & Gourmet Delights',
  description: 'Where artisan coffee meets culinary excellence. Experience handcrafted beverages and gourmet delights.',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={`${playfair.variable} ${inter.variable}`}>
      <body className="font-sans antialiased bg-background text-foreground">
        <Toaster position="top-center" />
        <main className="min-h-screen">
          {children}
        </main>
      </body>
    </html>
  );
}