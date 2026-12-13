import { useParams } from 'react-router';
import useSWR from 'swr';
import { getById } from '../../api';
import RecipeForm from '../../components/recipes/RecipeForm';
import AsyncData from '../../components/AsyncData';
import type { Recipe } from '../../types';

export default function AddOrEditRecipe() {
  const { id } = useParams<{ id: string }>();

  // geen id (route /recipes/add) = sleutel null = geen request
  const {
    data: recipe,
    error,
    isLoading,
  } = useSWR<Recipe>(id ? `recipes/${id}` : null, getById);

  return (
    <>
      <h1 className='mb-4 text-2xl font-bold'>
        {id ? 'Recept bewerken' : 'Recept toevoegen'}
      </h1>
      <AsyncData loading={isLoading} error={error}>
        <RecipeForm recipe={recipe} />
      </AsyncData>
    </>
  );
}
