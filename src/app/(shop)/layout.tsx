import AppHeader from '@/components/features/AppHeader';
import Footer from '@/components/ui/Footer';

export default function ShopLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen flex flex-col bg-[#F8F5F2]">
      <AppHeader />
      <div className="flex-1">{children}</div>
      <Footer />
    </div>
  );
}
