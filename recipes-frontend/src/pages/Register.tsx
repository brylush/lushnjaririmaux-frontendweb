import * as z from 'zod';
import { FormProvider, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Link, useNavigate } from 'react-router';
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

// grenzen volgen RegisterUserRequestDto in de API
const registerSchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(2, 'Naam moet minstens 2 tekens lang zijn')
      .max(255, 'Naam mag maximaal 255 tekens lang zijn'),
    email: z.email('Ongeldig e-mailadres'),
    password: z
      .string()
      .min(8, 'Wachtwoord moet minstens 8 tekens lang zijn')
      .max(128, 'Wachtwoord mag maximaal 128 tekens lang zijn'),
    confirmPassword: z.string(),
  })
  // path: de fout verschijnt onder het veld confirmPassword
  .refine(({ password, confirmPassword }) => password === confirmPassword, {
    message: 'Wachtwoorden komen niet overeen',
    path: ['confirmPassword'],
  });

type RegisterFormValues = z.infer<typeof registerSchema>;

const EMPTY_REGISTER: RegisterFormValues = {
  name: '',
  email: '',
  password: '',
  confirmPassword: '',
};

export default function Register() {
  const { error, loading, register } = useAuth();
  const navigate = useNavigate();

  const form = useForm<RegisterFormValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: EMPTY_REGISTER,
  });

  // confirmPassword gaat niet naar de API
  const handleRegister = async ({
    name,
    email,
    password,
  }: RegisterFormValues) => {
    const registered = await register({ name, email, password });
    if (registered) {
      navigate('/', { replace: true });
    }
  };

  return (
    <div className='flex justify-center pt-12'>
      <Card className='w-full max-w-sm'>
        <FormProvider {...form}>
          <form onSubmit={form.handleSubmit(handleRegister)}>
            <CardHeader>
              <CardTitle className='text-2xl'>Registreren</CardTitle>
            </CardHeader>

            <CardContent className='space-y-4 py-4'>
              <Error error={error} />
              <FieldGroup>
                <LabelInput label='Naam' name='name' placeholder='Jouw naam' />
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
                <LabelInput
                  label='Bevestig wachtwoord'
                  name='confirmPassword'
                  placeholder='wachtwoord'
                  type='password'
                />
              </FieldGroup>
              <p className='text-sm text-muted-foreground'>
                Al een account?{' '}
                <Link to='/login' className='underline underline-offset-4'>
                  Meld je aan
                </Link>
              </p>
            </CardContent>

            <CardFooter className='flex justify-end gap-2'>
              <Button type='submit' disabled={loading}>
                Registreren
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
