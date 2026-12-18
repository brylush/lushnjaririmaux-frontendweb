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
import { ADMIN_ROLE, useAuth } from '../contexts/auth';

const links = [
  { to: '/recipes', label: 'Recepten' },
  { to: '/meal-plans', label: 'Weekplanning' },
  { to: '/ingredients', label: 'Ingrediënten' },
  { to: '/tags', label: 'Tags' },
  { to: '/users', label: 'Gebruikers', role: ADMIN_ROLE },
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
  const { isAuthed, user } = useAuth();

  return isAuthed ? (
    <>
      {user && (
        <span
          className='flex items-center gap-2 text-sm text-muted-foreground'
          data-testid='user-name'
        >
          <span className='flex size-7 items-center justify-center rounded-full bg-primary text-xs font-semibold text-primary-foreground'>
            {user.name[0]?.toUpperCase()}
          </span>
          <span className='md:hidden lg:inline'>{user.name}</span>
        </span>
      )}
      <Link
        to='/logout'
        className={cn(buttonVariants({ variant: 'outline', size: 'sm' }))}
      >
        Afmelden
      </Link>
    </>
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
  const { isAuthed, roles } = useAuth();

  // de pagina's achter PrivateRoute: links tonen heeft pas zin na aanmelden
  if (!isAuthed) {
    return null;
  }

  return (
    <NavigationMenu>
      <NavigationMenuList className={vertical ? 'flex-col items-start' : ''}>
        {links
          .filter(({ role }) => !role || roles.includes(role))
          .map(({ to, label }) => (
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
    <header className='sticky top-0 z-10 border-b bg-background/80 backdrop-blur'>
      <div className='container mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3'>
        <Link
          to='/recipes'
          className='flex items-center gap-2 font-heading text-lg font-bold'
        >
          <span className='flex size-8 items-center justify-center rounded-lg bg-primary text-primary-foreground'>
            <ChefHat className='size-5' />
          </span>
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
          <div className='mt-2 flex flex-wrap items-center gap-2 border-t pt-2'>
            <AuthButtons />
            <ThemeToggle />
          </div>
        </div>
      )}
    </header>
  );
}
