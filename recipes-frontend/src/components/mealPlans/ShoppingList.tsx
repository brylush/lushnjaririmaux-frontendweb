import { useState } from 'react';
import useSWR from 'swr';
import { ShoppingBasket } from 'lucide-react';
import AsyncData from '../AsyncData';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { cn } from '@/lib/utils';
import { getAll } from '../../api';
import type { ShoppingListItem } from '../../types';

// bv. 1.5 -> '1,5' (Belgische notatie), hoogstens 2 cijfers na de komma
const amountFormat = new Intl.NumberFormat('nl-BE', {
  maximumFractionDigits: 2,
});

export default function ShoppingList({ mealPlanId }: { mealPlanId: number }) {
  // de API telt alles op en rekent om naar het aantal personen
  const { data, isLoading, error } = useSWR<ShoppingListItem[]>(
    `meal-plans/${mealPlanId}/shopping-list`,
    getAll,
  );

  // lokale state: afvinken in de winkel hoeft niet naar de server
  const [checked, setChecked] = useState<number[]>([]);

  const toggle = (ingredientId: number) =>
    setChecked((current) =>
      current.includes(ingredientId)
        ? current.filter((id) => id !== ingredientId)
        : [...current, ingredientId],
    );

  return (
    <Card className='h-fit'>
      <CardHeader>
        <CardTitle className='flex items-center gap-2 text-lg'>
          <ShoppingBasket className='size-5 text-primary' />
          Boodschappenlijst
        </CardTitle>
      </CardHeader>
      <CardContent>
        <AsyncData loading={isLoading} error={error} hasData={!!data}>
          {data?.length === 0 ? (
            <p className='text-muted-foreground'>
              De geplande recepten hebben nog geen ingrediënten.
            </p>
          ) : (
            <ul className='divide-y' data-testid='shopping-list'>
              {data?.map(({ ingredientId, ingredientName, amount, unit }) => {
                const isChecked = checked.includes(ingredientId);
                return (
                  <li key={ingredientId}>
                    <label className='flex cursor-pointer items-center gap-3 py-2'>
                      <input
                        type='checkbox'
                        className='size-4 accent-primary'
                        checked={isChecked}
                        onChange={() => toggle(ingredientId)}
                      />
                      <span
                        className={cn(
                          'flex-1',
                          isChecked && 'text-muted-foreground line-through',
                        )}
                      >
                        {ingredientName}
                      </span>
                      <span
                        className={cn(
                          'font-medium tabular-nums',
                          isChecked && 'text-muted-foreground line-through',
                        )}
                      >
                        {amountFormat.format(amount)} {unit}
                      </span>
                    </label>
                  </li>
                );
              })}
            </ul>
          )}
        </AsyncData>
      </CardContent>
    </Card>
  );
}
