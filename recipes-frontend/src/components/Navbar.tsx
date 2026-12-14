import { useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router';
import { ChefHat, Menu, Moon, Sun, X } from 'lucide-react';
import {
  NavigationMenu,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
} from '@/components/ui/navigation-menu';
import { Button, buttonVariants } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { useTheme } from '../contexts/theme';
import { useAuth } from '../contexts/auth';

const links = [
  { to: '/recipes', label: 'Recepten' },
  { to: '/ingredients', label: 'Ingrediënten' },
];

function ThemeToggle() {
  const { isDark, toggleTheme } = useTheme();

  return (
    <Button
      variant='ghost'
      size='icon'
      onClick={toggleTheme}
      aria-label='Wissel tussen licht en donker thema'
    >
      {isDark ? <Moon /> : <Sun />}
    </Button>
  );
}

function AuthButtons() {
  const { isAuthed } = useAuth();

  return isAuthed ? (
    <Link
      to='/logout'
      className={cn(buttonVariants({ variant: 'outline', size: 'sm' }))}
    >
      Afmelden
    </Link>
  ) : (
    <>
      <Link to='/login' className={cn(buttonVariants({ size: 'sm' }))}>
        Aanmelden
      </Link>
      <Link
        to='/register'
        className={cn(buttonVariants({ variant: 'outline', size: 'sm' }))}
      >
        Registreren
      </Link>
    </>
  );
}

function NavMenu({ vertical = false }: { vertical?: boolean }) {
  const { pathname } = useLocation();
  const { isAuthed } = useAuth();

  // de pagina's achter PrivateRoute: links tonen heeft pas zin na aanmelden
  if (!isAuthed) {
    return null;
  }

  return (
    <NavigationMenu>
      <NavigationMenuList className={vertical ? 'flex-col items-start' : ''}>
        {links.map(({ to, label }) => (
          <NavigationMenuItem key={to}>
            <NavigationMenuLink
              render={<NavLink to={to} />}
              active={pathname === to || pathname.startsWith(to + '/')}
            >
              {label}
            </NavigationMenuLink>
          </NavigationMenuItem>
        ))}
      </NavigationMenuList>
    </NavigationMenu>
  );
}

export default function Navbar() {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <header className='sticky top-0 z-10 border-b bg-background'>
      <div className='container mx-auto flex max-w-5xl items-center justify-between px-4 py-3'>
        <Link to='/recipes' className='flex items-center gap-2 font-bold'>
          <ChefHat />
          Mijn Recepten
        </Link>
        <div className='ml-auto hidden items-center gap-2 md:flex'>
          <NavMenu />
          <AuthButtons />
          <ThemeToggle />
        </div>
        <button
          className='md:hidden'
          aria-label='Menu openen of sluiten'
          onClick={() => setIsOpen(!isOpen)}
        >
          {isOpen ? <X /> : <Menu />}
        </button>
      </div>
      {isOpen && (
        <div className='border-t px-4 py-2 md:hidden'>
          <NavMenu vertical />
          <div className='flex items-center gap-2 border-t pt-2'>
            <AuthButtons />
            <ThemeToggle />
          </div>
        </div>
      )}
    </header>
  );
}
