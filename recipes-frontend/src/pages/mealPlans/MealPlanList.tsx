import { Link } from 'react-router';
import useSWR from 'swr';
import { CalendarDays, Plus } from 'lucide-react';
import AsyncData from '../../components/AsyncData';
import PageHeader from '../../components/PageHeader';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { buttonVariants } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { formatWeek } from '@/lib/dates';
import { getAll } from '../../api';
import { DAYS, type MealPlan } from '../../types';

export default function MealPlanList() {
  const { data, isLoading, error } = useSWR<MealPlan[]>('meal-plans', getAll);

  // nieuwste week eerst; 'YYYY-MM-DD' sorteert als tekst correct
  const mealPlans = (data ?? []).toSorted((a, b) =>
    b.weekStart.localeCompare(a.weekStart),
  );

  return (
    <>
      <PageHeader
        title='Weekplanning'
        description='Plan je maaltijden per week en krijg meteen je boodschappenlijst.'
      >
        <Link to='/meal-plans/add' className={cn(buttonVariants())}>
          <Plus /> Week plannen
        </Link>
      </PageHeader>

      <AsyncData loading={isLoading} error={error} hasData={data !== undefined}>
        {mealPlans.length === 0 ? (
          <p
            data-testid='no_meal_plans_message'
            className='rounded-xl border border-dashed py-12 text-center text-muted-foreground'
          >
            Nog geen weekplanningen. Plan je eerste week!
          </p>
        ) : (
          <div className='grid gap-6 sm:grid-cols-2 lg:grid-cols-3'>
            {mealPlans.map(({ id, weekStart, recipes }) => (
              <Link
                key={id}
                to={`/meal-plans/${id}`}
                data-testid='meal-plan'
                className='rounded-xl focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none'
              >
                <Card className='h-full transition-shadow hover:shadow-lg'>
                  <CardHeader>
                    <CardTitle className='flex items-center gap-2 text-lg'>
                      <CalendarDays className='size-5 text-primary' />
                      {formatWeek(weekStart)}
                    </CardTitle>
                  </CardHeader>
                  <CardContent className='space-y-3'>
                    <p className='text-sm text-muted-foreground'>
                      {recipes.length}{' '}
                      {recipes.length === 1 ? 'gerecht' : 'gerechten'} gepland
                    </p>
                    {/* bolletje per dag: gevuld als er die dag iets gepland is */}
                    <div className='flex gap-1' aria-hidden>
                      {DAYS.map((dayName, index) => (
                        <span
                          key={dayName}
                          title={dayName}
                          className={cn(
                            'flex size-7 items-center justify-center rounded-full text-xs font-medium',
                            recipes.some(({ day }) => day === index + 1)
                              ? 'bg-primary text-primary-foreground'
                              : 'bg-muted text-muted-foreground',
                          )}
                        >
                          {dayName[0]}
                        </span>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>
        )}
      </AsyncData>
    </>
  );
}
