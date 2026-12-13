import { Outlet, ScrollRestoration } from 'react-router';
import Navbar from './Navbar';
import { Toaster } from './ui/sonner';

export default function Layout() {
  return (
    <div className='min-h-screen bg-background text-foreground'>
      <Navbar />
      <main className='container mx-auto max-w-5xl px-4 py-6'>
        <Outlet />
      </main>
      <Toaster />
      <ScrollRestoration />
    </div>
  );
}
