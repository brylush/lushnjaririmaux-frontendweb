import { useState } from 'react';
import RecipeCard from '../../components/recipes/RecipeCard';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import RECIPE_DATA from '../../api/mock_data';

export default function RecipeList() {
  const [recipes, setRecipes] = useState(RECIPE_DATA);
  const [text, setText] = useState('');
  const [search, setSearch] = useState('');

  const handleDeleteRecipe = (id: number) => {
    setRecipes((recipes) => recipes.filter((r) => r.id !== id));
  };

  // afgeleide waarde, geen state: de React Compiler memoïseert dit al (geen useMemo nodig)
  const filteredRecipes = recipes
    .filter((r) => r.name.toLowerCase().includes(search.toLowerCase()))
    .toSorted((a, b) => a.name.localeCompare(b.name));

  return (
    <>
      <h1 className='mb-4 text-2xl font-bold'>Recepten</h1>
      <div className='mb-4 flex gap-2'>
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
    </>
  );
}
