import { Navigate, Outlet, useLocation } from 'react-router';
import { useAuth } from '../contexts/auth';
import Loader from './Loader';

// role: enkel gebruikers met die rol mogen de pagina zien (bv. 'admin')
export default function PrivateRoute({ role }: { role?: string }) {
  const { ready, isAuthed, roles } = useAuth();
  const { pathname } = useLocation();

  if (!ready) {
    return <Loader />;
  }

  if (!isAuthed) {
    // na het aanmelden terug naar de pagina die de gebruiker wou zien
    return <Navigate replace to={`/login?redirect=${pathname}`} />;
  }

  if (role && !roles.includes(role)) {
    return <Navigate replace to='/recipes' />;
  }

  return <Outlet />;
}
