import { useParams } from 'react-router';
import useSWR from 'swr';
import { getById } from '../../api';
import IngredientForm from '../../components/ingredients/IngredientForm';
import AsyncData from '../../components/AsyncData';
import PageHeader from '../../components/PageHeader';
import { Card, CardContent } from '@/components/ui/card';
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
      <PageHeader title={id ? 'Ingrediënt bewerken' : 'Ingrediënt toevoegen'} />
      <AsyncData loading={isLoading} error={error}>
        <Card className='max-w-xl'>
          <CardContent>
            <IngredientForm ingredient={ingredient} />
          </CardContent>
        </Card>
      </AsyncData>
    </>
  );
}
