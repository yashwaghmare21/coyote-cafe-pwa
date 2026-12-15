'use client';

import { createBrowserClient } from '@supabase/ssr';

/**
 * Creates a browser Supabase client that syncs auth state with SSR cookies.
 */
export function createSupabaseBrowserClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!url || !anonKey) {
    throw new Error('Missing Supabase environment variables');
  }

  return createBrowserClient(url, anonKey);
}
