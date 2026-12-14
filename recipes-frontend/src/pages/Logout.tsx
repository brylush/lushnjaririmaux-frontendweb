import { useEffect } from 'react';
import { useAuth } from '../contexts/auth';

export default function Logout() {
  const { isAuthed, logout } = useAuth();

  // uitloggen is een side effect: niet tijdens het renderen
  useEffect(() => {
    logout();
  }, [logout]);

  if (isAuthed) {
    return <h1 className='text-2xl font-bold'>Bezig met afmelden...</h1>;
  }

  return <h1 className='text-2xl font-bold'>Je bent afgemeld</h1>;
}
