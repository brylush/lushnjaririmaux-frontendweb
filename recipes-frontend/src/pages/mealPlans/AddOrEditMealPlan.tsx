import { useParams } from 'react-router';
import useSWR from 'swr';
import { getAll, getById } from '../../api';
import MealPlanForm from '../../components/mealPlans/MealPlanForm';
import AsyncData from '../../components/AsyncData';
import PageHeader from '../../components/PageHeader';
import { Card, CardContent } from '@/components/ui/card';
import type { MealPlan, Recipe } from '../../types';

export default function AddOrEditMealPlan() {
  const { id } = useParams<{ id: string }>();

  // geen id (route /meal-plans/add) = sleutel null = geen request
  const {
    data: mealPlan,
    error: mealPlanError,
    isLoading: mealPlanLoading,
  } = useSWR<MealPlan>(id ? `meal-plans/${id}` : null, getById);
  const {
    data: recipes = [],
    error: recipesError,
    isLoading: recipesLoading,
  } = useSWR<Recipe[]>('recipes', getAll);

  return (
    <>
      <PageHeader title={id ? 'Weekplanning bewerken' : 'Week plannen'} />
      <AsyncData
        loading={mealPlanLoading || recipesLoading}
        error={mealPlanError ?? recipesError}
      >
        <Card>
          <CardContent>
            <MealPlanForm mealPlan={mealPlan} recipes={recipes} />
          </CardContent>
        </Card>
      </AsyncData>
    </>
  );
}
