import RecipeList from './components/recipes/RecipeList';
import { Separator } from '@/components/ui/separator';
import RECIPE_DATA from './api/mock_data';

export default function App() {
  return (
    <div className='mx-auto max-w-5xl p-4'>
      <h1 className='mb-4 text-center text-2xl font-bold'>Mijn Recepten</h1>
      <Separator className='mb-4' />
      <RecipeList recipes={RECIPE_DATA} />
    </div>
  );
}
