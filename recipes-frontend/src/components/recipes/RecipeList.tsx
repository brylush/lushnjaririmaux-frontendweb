import RecipeCard from './RecipeCard';
import type { Recipe } from '../../types';

interface RecipeListProps {
  recipes: Recipe[];
}

export default function RecipeList({ recipes }: RecipeListProps) {
  return (
    <div className='grid gap-4 sm:grid-cols-2 lg:grid-cols-3'>
      {recipes.map((recipe) => (
        <RecipeCard
          key={recipe.id}
          name={recipe.name}
          description={recipe.description}
          servings={recipe.servings}
        />
      ))}
    </div>
  );
}
