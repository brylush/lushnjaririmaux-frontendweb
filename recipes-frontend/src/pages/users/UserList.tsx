import useSWR from 'swr';
import useSWRMutation from 'swr/mutation';
import { toast } from 'sonner';
import { Trash2 } from 'lucide-react';
import AsyncData from '../../components/AsyncData';
import Error from '../../components/Error';
import PageHeader from '../../components/PageHeader';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { deleteById, getAll } from '../../api';
import { useAuth } from '../../contexts/auth';
import type { User } from '../../types';

// enkel voor admins (PrivateRoute met role in main.tsx); GET /api/users mag ook enkel een admin
export default function UserList() {
  const { user: me } = useAuth();
  const { data, isLoading, error, mutate } = useSWR<User[]>('users', getAll);
  const { trigger: deleteUser, error: deleteError } = useSWRMutation(
    'users',
    deleteById,
  );

  const handleDelete = async ({ id, name }: User) => {
    // de weekplanningen van de gebruiker verdwijnen mee (cascade in de databank)
    if (!window.confirm(`${name} en al zijn/haar weekplanningen verwijderen?`)) {
      return;
    }
    await deleteUser(id, {
      throwOnError: false,
      onSuccess: async () => {
        await mutate();
        toast.success('Gebruiker verwijderd');
      },
    });
  };

  return (
    <>
      <PageHeader
        title='Gebruikers'
        description='Alle accounts van de app. Enkel zichtbaar voor beheerders.'
      />

      <div className='space-y-4'>
        <Error error={deleteError} />
        <AsyncData
          loading={isLoading}
          error={error}
          hasData={data !== undefined}
        >
          <Card>
            <CardContent>
              <ul className='divide-y'>
                {data?.map((user) => (
                  <li
                    key={user.id}
                    data-testid='user'
                    className='flex items-center justify-between gap-2 py-3'
                  >
                    <div className='min-w-0'>
                      <p className='font-medium'>
                        {user.name}
                        {user.id === me?.id && (
                          <span className='ml-2 rounded-full bg-primary/10 px-2 py-0.5 text-xs text-primary'>
                            jij
                          </span>
                        )}
                      </p>
                      <p className='truncate text-sm text-muted-foreground'>
                        {user.email}
                      </p>
                    </div>
                    {/* jezelf verwijderen kan niet hier: dan zou je meteen afgemeld zijn */}
                    {user.id !== me?.id && (
                      <Button
                        variant='ghost'
                        size='icon'
                        aria-label={`Verwijder ${user.name}`}
                        onClick={() => handleDelete(user)}
                      >
                        <Trash2 />
                      </Button>
                    )}
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>
        </AsyncData>
      </div>
    </>
  );
}
