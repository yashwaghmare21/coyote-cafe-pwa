import Link from 'next/link';

export default function NotFound() {
  return (
    <div className="min-h-screen bg-[#F8F5F2] flex items-center justify-center p-6">
      <div className="bg-white p-10 rounded-2xl shadow-lg max-w-md w-full text-center space-y-4">
        <p className="text-xs font-bold uppercase tracking-widest text-[#C68E56]">404</p>
        <h1 className="text-3xl font-serif font-bold text-[#2C1A15]">Page Not Found</h1>
        <p className="text-sm text-gray-500">
          The page you are looking for does not exist or has been moved.
        </p>
        <div className="pt-2 flex justify-center gap-3">
          <Link
            href="/menu"
            className="px-5 py-2.5 rounded-lg bg-[#2C1A15] text-white text-sm font-semibold hover:bg-[#3d261f]"
          >
            Explore Menu
          </Link>
          <Link
            href="/login"
            className="px-5 py-2.5 rounded-lg border border-gray-300 text-sm font-semibold text-[#2C1A15] hover:bg-gray-50"
          >
            Sign In
          </Link>
        </div>
      </div>
    </div>
  );
}
