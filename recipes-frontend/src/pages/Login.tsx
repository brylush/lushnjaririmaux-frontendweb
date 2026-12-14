import * as z from 'zod';
import { FormProvider, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Link, useLocation, useNavigate } from 'react-router';
import { useAuth } from '../contexts/auth';
import Error from '../components/Error';
import LabelInput from '../components/LabelInput';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { FieldGroup } from '@/components/ui/field';

const loginSchema = z.object({
  email: z.email('Ongeldig e-mailadres'),
  password: z.string().min(1, 'Wachtwoord is verplicht'),
});

type LoginFormValues = z.infer<typeof loginSchema>;

const EMPTY_LOGIN: LoginFormValues = { email: '', password: '' };

export default function Login() {
  const { error, loading, login } = useAuth();
  const navigate = useNavigate();
  const { search } = useLocation();

  const form = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: EMPTY_LOGIN,
  });

  const handleLogin = async ({ email, password }: LoginFormValues) => {
    const loggedIn = await login(email, password);
    if (loggedIn) {
      const redirect = new URLSearchParams(search).get('redirect');
      // '//evil.com' ziet de browser als een externe site: enkel interne paden toelaten
      const safePath =
        redirect?.startsWith('/') && !redirect.startsWith('//')
          ? redirect
          : '/';
      // replace: met 'terug' niet opnieuw op de loginpagina belanden
      navigate(safePath, { replace: true });
    }
  };

  return (
    <div className='flex justify-center pt-12'>
      <Card className='w-full max-w-sm'>
        <FormProvider {...form}>
          <form onSubmit={form.handleSubmit(handleLogin)}>
            <CardHeader>
              <CardTitle className='text-2xl'>Aanmelden</CardTitle>
            </CardHeader>

            <CardContent className='space-y-4 py-4'>
              <Error error={error} />
              <FieldGroup>
                <LabelInput
                  label='E-mail'
                  name='email'
                  placeholder='jouw@email.com'
                  type='text'
                />
                <LabelInput
                  label='Wachtwoord'
                  name='password'
                  placeholder='wachtwoord'
                  type='password'
                />
              </FieldGroup>
              <p className='text-sm text-muted-foreground'>
                Nog geen account?{' '}
                <Link to='/register' className='underline underline-offset-4'>
                  Registreer hier
                </Link>
              </p>
            </CardContent>

            <CardFooter className='flex justify-end gap-2'>
              <Button type='submit' disabled={loading}>
                Aanmelden
              </Button>
              <Button
                type='button'
                variant='outline'
                onClick={() => form.reset()}
              >
                Annuleren
              </Button>
            </CardFooter>
          </form>
        </FormProvider>
      </Card>
    </div>
  );
}
