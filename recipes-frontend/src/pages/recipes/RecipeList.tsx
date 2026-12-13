import { useState } from 'react';
import { Link } from 'react-router';
import useSWR from 'swr';
import useSWRMutation from 'swr/mutation';
import { toast } from 'sonner';
import RecipeCard from '../../components/recipes/RecipeCard';
import AsyncData from '../../components/AsyncData';
import { Button, buttonVariants } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { cn } from '@/lib/utils';
import { deleteById, getAll } from '../../api';
import type { Recipe } from '../../types';

export default function RecipeList() {
  const [text, setText] = useState('');
  const [search, setSearch] = useState('');

  const { data, isLoading, error, mutate } = useSWR<Recipe[]>(
    'recipes',
    getAll,
  );
  const { trigger: deleteRecipe, error: deleteError } = useSWRMutation(
    'recipes',
    deleteById,
  );

  const handleDeleteRecipe = async (id: number) => {
    await deleteRecipe(id);
    // SWR weet niet dat de lijst veranderd is: opnieuw ophalen
    await mutate();
    toast.success('Recept verwijderd');
  };

  // shortcut: zoeken gebeurt client-side, de API kent nog geen ?search=; verplaats naar de SWR-sleutel zodra de back-end het ondersteunt
  // toSorted i.p.v. sort: de array uit de SWR-cache niet muteren
  const filteredRecipes = (data ?? [])
    .filter((r) => r.name.toLowerCase().includes(search.toLowerCase()))
    .toSorted((a, b) => a.name.localeCompare(b.name));

  return (
    <>
      <h1 className='mb-4 text-2xl font-bold'>Recepten</h1>
      <div className='mb-4 flex flex-wrap justify-between gap-2'>
        <div className='flex gap-2 sm:w-1/2'>
          <Input
            type='search'
            placeholder='Zoek op naam…'
            value={text}
            onChange={(e) => setText(e.target.value)}
          />
          <Button variant='outline' onClick={() => setSearch(text)}>
            Zoeken
          </Button>
        </div>

        <Link to='/recipes/add' className={cn(buttonVariants())}>
          Recept toevoegen
        </Link>
      </div>

      <AsyncData
        loading={isLoading}
        error={error ?? deleteError}
        hasData={data !== undefined}
      >
        {filteredRecipes.length === 0 ? (
          <p data-testid='no_recipes_message' className='text-center'>
            Geen recepten gevonden.
          </p>
        ) : (
          <div className='grid gap-4 sm:grid-cols-2 lg:grid-cols-3'>
            {filteredRecipes.map((recipe) => (
              <RecipeCard
                key={recipe.id}
                {...recipe}
                onDelete={handleDeleteRecipe}
              />
            ))}
          </div>
        )}
      </AsyncData>
    </>
  );
}
