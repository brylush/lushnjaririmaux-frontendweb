import { Outlet, ScrollRestoration } from 'react-router';
import Navbar from './Navbar';
import { Toaster } from './ui/sonner';

export default function Layout() {
  return (
    <div className='flex min-h-screen flex-col bg-background text-foreground'>
      <Navbar />
      <main className='container mx-auto w-full max-w-6xl flex-1 px-4 py-8'>
        <Outlet />
      </main>
      <footer className='border-t py-6 text-center text-sm text-muted-foreground'>
        Mijn Recepten · plan je week, kook en shop slim
      </footer>
      <Toaster />
      <ScrollRestoration />
    </div>
  );
}
