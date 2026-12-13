import { useParams } from 'react-router';
import useSWR from 'swr';
import { getById } from '../../api';
import IngredientForm from '../../components/ingredients/IngredientForm';
import AsyncData from '../../components/AsyncData';
import type { Ingredient } from '../../types';

export default function AddOrEditIngredient() {
  const { id } = useParams<{ id: string }>();

  // geen id (route /ingredients/add) = sleutel null = geen request
  const {
    data: ingredient,
    error,
    isLoading,
  } = useSWR<Ingredient>(id ? `ingredients/${id}` : null, getById);

  return (
    <>
      <h1 className='mb-4 text-2xl font-bold'>
        {id ? 'Ingrediënt bewerken' : 'Ingrediënt toevoegen'}
      </h1>
      <AsyncData loading={isLoading} error={error}>
        <IngredientForm ingredient={ingredient} />
      </AsyncData>
    </>
  );
}
