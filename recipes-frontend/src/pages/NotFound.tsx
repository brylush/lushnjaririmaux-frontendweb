import { useLocation, useNavigate } from 'react-router';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';

export default function NotFound() {
  const { pathname } = useLocation();
  const navigate = useNavigate();

  const handleGoHome = () => {
    navigate('/', { replace: true });
  };

  return (
    <div>
      <h1 className='mb-4 text-2xl font-bold'>Pagina niet gevonden</h1>
      <Alert variant='destructive'>
        <AlertDescription>
          Er is niets op {pathname}.
          <Button variant='link' onClick={handleGoHome}>
            Terug naar de startpagina
          </Button>
        </AlertDescription>
      </Alert>
    </div>
  );
}
