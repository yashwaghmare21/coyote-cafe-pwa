// src/app/page.tsx
import { redirect } from 'next/navigation';

export default function Home() {
  // Redirects the base URL (/) to the Login page
  redirect('/login');
}