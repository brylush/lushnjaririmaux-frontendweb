import { Link, useNavigate, useParams } from 'react-router';
import useSWR from 'swr';
import useSWRMutation from 'swr/mutation';
import { toast } from 'sonner';
import { ArrowLeft, Pencil, Trash2, Users } from 'lucide-react';
import AsyncData from '../../components/AsyncData';
import Error from '../../components/Error';
import PageHeader from '../../components/PageHeader';
import ShoppingList from '../../components/mealPlans/ShoppingList';
import { Card, CardContent } from '@/components/ui/card';
import { Button, buttonVariants } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { formatWeek, parseDate } from '@/lib/dates';
import { deleteById, getById } from '../../api';
import { DAYS, type MealPlan } from '../../types';

const dayFormat = new Intl.DateTimeFormat('nl-BE', {
  day: 'numeric',
  month: 'short',
});

export default function MealPlanDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const {
    data: mealPlan,
    isLoading,
    error,
  } = useSWR<MealPlan>(id ? `meal-plans/${id}` : null, getById);
  const { trigger: deleteMealPlan, error: deleteError } = useSWRMutation(
    'meal-plans',
    deleteById,
  );

  const handleDelete = async () => {
    if (!mealPlan) return;
    await deleteMealPlan(mealPlan.id, {
      throwOnError: false,
      onSuccess: () => {
        toast.success('Weekplanning verwijderd');
        navigate('/meal-plans');
      },
    });
  };

  return (
    <>
      <Link
        to='/meal-plans'
        className={cn(buttonVariants({ variant: 'ghost', size: 'sm' }), 'mb-4')}
      >
        <ArrowLeft /> Alle weken
      </Link>

      <Error error={deleteError} />

      <AsyncData loading={isLoading} error={error} hasData={!!mealPlan}>
        {mealPlan && (
          <>
            <PageHeader
              title={`Week van ${formatWeek(mealPlan.weekStart)}`}
              description='Wat staat er deze week op het menu?'
            >
              <Link
                to={`/meal-plans/edit/${mealPlan.id}`}
                className={cn(buttonVariants({ variant: 'outline' }))}
              >
                <Pencil /> Bewerken
              </Link>
              <Button variant='destructive' onClick={handleDelete}>
                <Trash2 /> Verwijderen
              </Button>
            </PageHeader>

            <div className='grid gap-6 lg:grid-cols-[3fr_2fr]'>
              <div className='grid gap-3 sm:grid-cols-2'>
                {DAYS.map((dayName, index) => {
                  const date = parseDate(mealPlan.weekStart);
                  date.setDate(date.getDate() + index);
                  const planned = mealPlan.recipes.filter(
                    ({ day }) => day === index + 1,
                  );

                  return (
                    <Card key={dayName} size='sm' data-testid='meal-plan-day'>
                      <CardContent className='space-y-2'>
                        <p className='flex items-baseline justify-between font-semibold'>
                          {dayName}
                          <span className='text-xs font-normal text-muted-foreground'>
                            {dayFormat.format(date)}
                          </span>
                        </p>
                        {planned.length === 0 ? (
                          <p className='text-sm text-muted-foreground italic'>
                            Niets gepland
                          </p>
                        ) : (
                          <ul className='space-y-1'>
                            {planned.map(({ recipe, servings }) => (
                              <li
                                key={recipe.id}
                                className='flex items-center justify-between gap-2 rounded-md bg-primary/10 px-2 py-1 text-sm'
                              >
                                <Link
                                  to={`/recipes/${recipe.id}`}
                                  className='font-medium hover:underline'
                                >
                                  {recipe.name}
                                </Link>
                                <span className='flex shrink-0 items-center gap-1 text-muted-foreground'>
                                  <Users className='size-3' aria-hidden />
                                  {servings}
                                </span>
                              </li>
                            ))}
                          </ul>
                        )}
                      </CardContent>
                    </Card>
                  );
                })}
              </div>

              <ShoppingList mealPlanId={mealPlan.id} />
            </div>
          </>
        )}
      </AsyncData>
    </>
  );
}
