import { Link } from 'react-router';
import useSWR from 'swr';
import useSWRMutation from 'swr/mutation';
import { toast } from 'sonner';
import IngredientItem from '../../components/ingredients/IngredientItem';
import AsyncData from '../../components/AsyncData';
import Error from '../../components/Error';
import { Card, CardContent } from '@/components/ui/card';
import { buttonVariants } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { Plus } from 'lucide-react';
import PageHeader from '../../components/PageHeader';
import { deleteById, getAll } from '../../api';
import type { Ingredient } from '../../types';

export default function IngredientList() {
  // de API sorteert al op naam
  const { data, isLoading, error, mutate } = useSWR<Ingredient[]>(
    'ingredients',
    getAll,
  );
  const { trigger: deleteIngredient, error: deleteError } = useSWRMutation(
    'ingredients',
    deleteById,
  );

  const handleDeleteIngredient = async (id: number) => {
    // throwOnError false: de 409 ("nog in een recept") tonen we boven de lijst
    await deleteIngredient(id, {
      throwOnError: false,
      onSuccess: async () => {
        await mutate();
        toast.success('Ingrediënt verwijderd');
      },
    });
  };

  return (
    <>
      <PageHeader
        title='Ingrediënten'
        description='De ingrediënten die je in je recepten kan gebruiken.'
      >
        <Link to='/ingredients/add' className={cn(buttonVariants())}>
          <Plus /> Ingrediënt toevoegen
        </Link>
      </PageHeader>

      {/* verwijderfout boven de lijst, zodat de lijst zichtbaar blijft */}
      <Error error={deleteError} />

      <AsyncData loading={isLoading} error={error} hasData={data !== undefined}>
        {data?.length === 0 ? (
          <p
            data-testid='no_ingredients_message'
            className='rounded-xl border border-dashed py-12 text-center text-muted-foreground'
          >
            Geen ingrediënten gevonden.
          </p>
        ) : (
          <Card>
            <CardContent>
              <ul className='divide-y'>
                {data?.map((ingredient) => (
                  <IngredientItem
                    key={ingredient.id}
                    {...ingredient}
                    onDelete={handleDeleteIngredient}
                  />
                ))}
              </ul>
            </CardContent>
          </Card>
        )}
      </AsyncData>
    </>
  );
}
