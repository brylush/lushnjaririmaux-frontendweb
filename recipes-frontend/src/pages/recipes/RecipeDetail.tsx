import { Link, useParams } from 'react-router';
import useSWR from 'swr';
import { ArrowLeft, Pencil, Users } from 'lucide-react';
import RecipeSteps from '../../components/recipes/RecipeSteps';
import AsyncData from '../../components/AsyncData';
import RecipeImage from '../../components/recipes/RecipeImage';
import ImageUpload from '../../components/recipes/ImageUpload';
import TagBadge from '../../components/tags/TagBadge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { buttonVariants } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { getById } from '../../api';
import type { Recipe } from '../../types';

export default function RecipeDetail() {
  const { id } = useParams<{ id: string }>();
  // sleutel null = geen request
  const {
    data: recipe,
    isLoading,
    error,
  } = useSWR<Recipe>(id ? `recipes/${id}` : null, getById);

  return (
    <>
      <Link
        to='/recipes'
        className={cn(buttonVariants({ variant: 'ghost', size: 'sm' }), 'mb-4')}
      >
        <ArrowLeft /> Alle recepten
      </Link>

      <AsyncData loading={isLoading} error={error} hasData={!!recipe}>
        {recipe && (
          <div className='grid gap-6 md:grid-cols-[3fr_2fr]'>
            <div className='space-y-4'>
              <RecipeImage
                name={recipe.name}
                imageUrl={recipe.imageUrl}
                className='aspect-[16/10] w-full rounded-xl'
              />
              <ImageUpload
                recipeId={recipe.id}
                hasImage={recipe.imageUrl !== null}
              />
              <RecipeSteps steps={recipe.instructions ?? []} />
            </div>

            <div className='space-y-4'>
              <div className='flex items-start justify-between gap-2'>
                <h1 className='font-heading text-3xl font-bold tracking-tight'>
                  {recipe.name}
                </h1>
                <Link
                  to={`/recipes/edit/${recipe.id}`}
                  className={cn(buttonVariants({ variant: 'outline' }))}
                >
                  <Pencil /> Bewerken
                </Link>
              </div>
              {recipe.tags.length > 0 && (
                <div className='flex flex-wrap gap-1'>
                  {recipe.tags.map((tag) => (
                    <TagBadge key={tag.id} name={tag.name} />
                  ))}
                </div>
              )}
              <p className='text-muted-foreground'>{recipe.description}</p>
              <p className='flex items-center gap-2 font-medium'>
                <Users className='size-4' aria-hidden /> {recipe.servings}{' '}
                porties
              </p>

              <Card>
                <CardHeader>
                  <CardTitle>Ingrediënten</CardTitle>
                </CardHeader>
                <CardContent>
                  {recipe.ingredients?.length ? (
                    <ul className='divide-y' data-testid='recipe-ingredients'>
                      {recipe.ingredients.map(({ id, name, amount, unit }) => (
                        <li key={id} className='flex justify-between py-2'>
                          <span>{name}</span>
                          <span className='font-medium tabular-nums'>
                            {amount} {unit}
                          </span>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className='text-muted-foreground'>
                      Nog geen ingrediënten.
                    </p>
                  )}
                </CardContent>
              </Card>
            </div>
          </div>
        )}
      </AsyncData>
    </>
  );
}
