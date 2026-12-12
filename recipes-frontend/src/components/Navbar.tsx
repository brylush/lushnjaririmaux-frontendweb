import { useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router';
import { ChefHat, Menu, X } from 'lucide-react';
import {
  NavigationMenu,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
} from '@/components/ui/navigation-menu';

const links = [{ to: '/recipes', label: 'Recepten' }];

function NavMenu({ vertical = false }: { vertical?: boolean }) {
  const { pathname } = useLocation();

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
        <div className='hidden md:flex'>
          <NavMenu />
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
        </div>
      )}
    </header>
  );
}
