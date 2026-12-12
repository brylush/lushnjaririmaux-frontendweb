import type { Recipe } from '../../types';

type RecipeCardProps = Omit<Recipe, 'id'>;

export default function RecipeCard({
  name,
  description,
  servings,
}: RecipeCardProps) {
  return (
    <article className='rounded-lg border p-4 shadow-sm'>
      <h2 className='text-lg font-semibold'>{name}</h2>
      <p className='text-sm text-muted-foreground'>{description}</p>
      <p className='mt-2 text-sm'>{servings} porties</p>
    </article>
  );
}
