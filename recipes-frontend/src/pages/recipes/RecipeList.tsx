import { useState } from 'react';
import { Link } from 'react-router';
import useSWR from 'swr';
import useSWRMutation from 'swr/mutation';
import { toast } from 'sonner';
import RecipeCard from '../../components/recipes/RecipeCard';
import AsyncData from '../../components/AsyncData';
import PageHeader from '../../components/PageHeader';
import { Button, buttonVariants } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { cn } from '@/lib/utils';
import { Plus, Search } from 'lucide-react';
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
      <PageHeader
        title='Recepten'
        description='Al je recepten op één plek, klaar om in te plannen.'
      >
        <Link to='/recipes/add' className={cn(buttonVariants())}>
          <Plus /> Recept toevoegen
        </Link>
      </PageHeader>

      {/* form: zoeken kan ook met Enter */}
      <form
        className='mb-6 flex gap-2 sm:max-w-md'
        onSubmit={(e) => {
          e.preventDefault();
          setSearch(text);
        }}
      >
        <Input
          type='search'
          placeholder='Zoek op naam…'
          aria-label='Zoek recepten op naam'
          value={text}
          onChange={(e) => setText(e.target.value)}
        />
        <Button type='submit' variant='outline'>
          <Search /> Zoeken
        </Button>
      </form>

      <AsyncData
        loading={isLoading}
        error={error ?? deleteError}
        hasData={data !== undefined}
      >
        {filteredRecipes.length === 0 ? (
          <p
            data-testid='no_recipes_message'
            className='rounded-xl border border-dashed py-12 text-center text-muted-foreground'
          >
            Geen recepten gevonden.
          </p>
        ) : (
          <div className='grid gap-6 sm:grid-cols-2 lg:grid-cols-3'>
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
