'use client';

import { useEffect } from 'react';
import Link from 'next/link';

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error('Unhandled application error:', error.message);
  }, [error]);

  return (
    <div className="min-h-screen bg-[#F8F5F2] flex items-center justify-center p-6">
      <div className="bg-white p-8 rounded-2xl shadow-lg max-w-md w-full text-center space-y-4">
        <h2 className="text-2xl font-serif font-bold text-[#2C1A15]">Something went wrong</h2>
        <p className="text-sm text-gray-500">
          An unexpected error occurred while loading this page.
        </p>
        <div className="flex justify-center gap-3 pt-2">
          <button
            type="button"
            onClick={() => reset()}
            className="px-5 py-2.5 rounded-lg bg-[#C68E56] text-white text-sm font-semibold hover:bg-[#b57d46]"
          >
            Try again
          </button>
          <Link
            href="/menu"
            className="px-5 py-2.5 rounded-lg border border-gray-300 text-sm font-semibold text-[#2C1A15] hover:bg-gray-50"
          >
            Back to Menu
          </Link>
        </div>
      </div>
    </div>
  );
}
