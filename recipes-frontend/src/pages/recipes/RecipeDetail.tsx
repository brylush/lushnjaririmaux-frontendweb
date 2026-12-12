import { useParams } from 'react-router';
import RECIPE_DATA from '../../api/mock_data';

export default function RecipeDetail() {
  const { id } = useParams<{ id: string }>();
  const recipe = RECIPE_DATA.find((r) => r.id === Number(id));

  if (!recipe) {
    return (
      <div>
        <h1 className='mb-4 text-2xl font-bold'>Recept niet gevonden</h1>
        <p>Er bestaat geen recept met id {id}.</p>
      </div>
    );
  }

  return (
    <div>
      <h1 className='mb-4 text-2xl font-bold'>{recipe.name}</h1>
      <p className='text-muted-foreground'>{recipe.description}</p>
      <p className='mt-2'>{recipe.servings} porties</p>
    </div>
  );
}
