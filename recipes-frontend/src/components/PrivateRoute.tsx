import { Navigate, Outlet, useLocation } from 'react-router';
import { useAuth } from '../contexts/auth';
import Loader from './Loader';

export default function PrivateRoute() {
  const { ready, isAuthed } = useAuth();
  const { pathname } = useLocation();

  if (!ready) {
    return <Loader />;
  }

  if (isAuthed) {
    return <Outlet />;
  }

  // na het aanmelden terug naar de pagina die de gebruiker wou zien
  return <Navigate replace to={`/login?redirect=${pathname}`} />;
}
