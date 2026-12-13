import { useParams } from 'react-router';
import useSWR from 'swr';
import AsyncData from '../../components/AsyncData';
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
    <AsyncData loading={isLoading} error={error}>
      {recipe && (
        <div>
          <h1 className='mb-4 text-2xl font-bold'>{recipe.name}</h1>
          <p className='text-muted-foreground'>{recipe.description}</p>
          <p className='mt-2'>{recipe.servings} porties</p>
        </div>
      )}
    </AsyncData>
  );
}
