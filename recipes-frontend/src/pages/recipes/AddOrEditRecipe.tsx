import { useParams } from 'react-router';
import useSWR from 'swr';
import { getAll, getById } from '../../api';
import RecipeForm from '../../components/recipes/RecipeForm';
import AsyncData from '../../components/AsyncData';
import PageHeader from '../../components/PageHeader';
import { Card, CardContent } from '@/components/ui/card';
import type { Ingredient, Recipe, Tag } from '../../types';

export default function AddOrEditRecipe() {
  const { id } = useParams<{ id: string }>();

  // geen id (route /recipes/add) = sleutel null = geen request
  const {
    data: recipe,
    error: recipeError,
    isLoading: recipeLoading,
  } = useSWR<Recipe>(id ? `recipes/${id}` : null, getById);

  // keuzelijsten voor het formulier
  const {
    data: ingredients = [],
    error: ingredientsError,
    isLoading: ingredientsLoading,
  } = useSWR<Ingredient[]>('ingredients', getAll);
  const {
    data: tags = [],
    error: tagsError,
    isLoading: tagsLoading,
  } = useSWR<Tag[]>('tags', getAll);

  return (
    <>
      <PageHeader
        title={id ? 'Recept bewerken' : 'Recept toevoegen'}
        description='Vul de gegevens, ingrediënten, stappen en tags van het recept in.'
      />
      <AsyncData
        loading={recipeLoading || ingredientsLoading || tagsLoading}
        error={recipeError ?? ingredientsError ?? tagsError}
      >
        <Card>
          <CardContent>
            <RecipeForm recipe={recipe} ingredients={ingredients} tags={tags} />
          </CardContent>
        </Card>
      </AsyncData>
    </>
  );
}
