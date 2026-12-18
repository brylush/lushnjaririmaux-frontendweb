import * as z from 'zod';
import { FormProvider, useFieldArray, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import useSWRMutation from 'swr/mutation';
import { toast } from 'sonner';
import { Link, useNavigate } from 'react-router';
import { Plus, Trash2 } from 'lucide-react';
import { save } from '../../api';
import Error from '../Error';
import LabelInput from '../LabelInput';
import LabelSelect from '../LabelSelect';
import {
  FieldDescription,
  FieldGroup,
  FieldLegend,
  FieldSet,
} from '@/components/ui/field';
import { Button, buttonVariants } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { isMonday, nextMonday } from '@/lib/dates';
import { DAYS, type MealPlan, type Recipe } from '../../types';

// grenzen volgen CreateMealPlanRequestDto in de API
const formSchema = z.object({
  weekStart: z
    .string()
    .min(1, 'Startdatum is verplicht')
    .refine(isMonday, 'Een week begint op maandag'),
  recipes: z
    .array(
      z.object({
        day: z.number({ error: 'Kies een dag' }).int().min(1).max(7),
        recipeId: z.number({ error: 'Kies een recept' }).int().min(1),
        servings: z
          .number({ error: 'Aantal personen is verplicht' })
          .int('Geheel getal')
          .min(1, 'Minstens 1')
          .max(100, 'Maximaal 100'),
      }),
    )
    .min(1, 'Plan minstens één recept')
    // zelfde regel als ArrayUnique in de API
    .refine(
      (items) =>
        new Set(items.map(({ day, recipeId }) => `${day}-${recipeId}`)).size ===
        items.length,
      'Een recept kan maar één keer per dag gepland worden',
    ),
});

type MealPlanFormValues = z.infer<typeof formSchema>;

interface MealPlanFormProps {
  mealPlan?: MealPlan;
  recipes: Recipe[];
}

const DAY_OPTIONS = DAYS.map((label, index) => ({ value: index + 1, label }));

export default function MealPlanForm({ mealPlan, recipes }: MealPlanFormProps) {
  const navigate = useNavigate();

  const { trigger: saveMealPlan, error: saveError } = useSWRMutation(
    'meal-plans',
    save<MealPlan>,
  );

  const mealPlanValues: MealPlanFormValues = mealPlan
    ? {
        weekStart: mealPlan.weekStart,
        recipes: mealPlan.recipes.map(({ day, servings, recipe }) => ({
          day,
          servings,
          recipeId: recipe.id,
        })),
      }
    : { weekStart: nextMonday(), recipes: [] };

  const form = useForm<MealPlanFormValues>({
    // niet onBlur: een foutmelding die bij het verlaten van een veld verschijnt, verschuift de knop
    // en dan mist de klik op "opslaan"; na de eerste poging valideert RHF bij elke wijziging
    mode: 'onSubmit',
    resolver: zodResolver(formSchema),
    defaultValues: mealPlanValues,
    values: mealPlanValues,
  });

  const { fields, append, remove } = useFieldArray({
    control: form.control,
    name: 'recipes',
  });

  const { isSubmitting, errors } = form.formState;
  const recipesError = errors.recipes?.message ?? errors.recipes?.root?.message;

  const recipeOptions = recipes.map(({ id, name }) => ({
    value: id,
    label: name,
  }));

  // nieuwe regel: volgende dag na de laatste, standaard 2 personen
  const addLine = () => {
    const lastDay = fields.length
      ? form.getValues(`recipes.${fields.length - 1}.day`)
      : 0;
    append({
      day: Math.min(lastDay + 1, 7),
      recipeId: undefined as unknown as number,
      servings: 2,
    });
  };

  const onSubmit = async (values: MealPlanFormValues) => {
    await saveMealPlan(
      { id: mealPlan?.id, ...values },
      {
        throwOnError: false,
        onSuccess: (saved) => {
          toast.success(
            mealPlan ? 'Weekplanning opgeslagen' : 'Weekplanning toegevoegd',
          );
          navigate(`/meal-plans/${saved.id}`);
        },
      },
    );
  };

  return (
    <>
      <Error error={saveError} />

      <FormProvider {...form}>
        {/* noValidate: geen browser-popups (bv. door min={1}), zod toont de foutmeldingen */}
        <form
          noValidate
          onSubmit={form.handleSubmit(onSubmit)}
          className='space-y-8'
        >
          <FieldGroup className='max-w-xs'>
            <LabelInput
              label='Week van (maandag)'
              name='weekStart'
              type='date'
              data-testid='week-start-input'
            />
          </FieldGroup>

          <FieldSet>
            <FieldLegend>Geplande recepten</FieldLegend>
            <FieldDescription>
              Kies per dag een recept en voor hoeveel personen je kookt. De
              boodschappenlijst rekent de hoeveelheden om.
            </FieldDescription>

            <div className='space-y-3'>
              {fields.map((field, index) => (
                <div
                  key={field.id}
                  data-testid='meal-plan-line'
                  className='grid grid-cols-[1fr_auto] items-start gap-3 rounded-lg border bg-muted/30 p-3 sm:grid-cols-[1fr_2fr_1fr_auto]'
                >
                  <div className='col-span-2 sm:col-span-1'>
                    <LabelSelect
                      label='Dag'
                      name={`recipes.${index}.day`}
                      options={DAY_OPTIONS}
                      numeric
                    />
                  </div>
                  <div className='col-span-2 sm:col-span-1'>
                    <LabelSelect
                      label='Recept'
                      name={`recipes.${index}.recipeId`}
                      options={recipeOptions}
                      placeholder='Kies een recept'
                      numeric
                    />
                  </div>
                  <LabelInput
                    label='Personen'
                    name={`recipes.${index}.servings`}
                    type='number'
                    min={1}
                    max={100}
                  />
                  <Button
                    type='button'
                    variant='ghost'
                    size='icon'
                    className='mt-6'
                    onClick={() => remove(index)}
                    aria-label={`Verwijder regel ${index + 1}`}
                  >
                    <Trash2 />
                  </Button>
                </div>
              ))}
            </div>

            {recipesError && (
              <p role='alert' className='text-sm text-destructive'>
                {recipesError}
              </p>
            )}

            <div>
              <Button type='button' variant='outline' onClick={addLine}>
                <Plus /> Recept inplannen
              </Button>
            </div>
          </FieldSet>

          <div className='flex justify-end gap-2'>
            <Link
              to={mealPlan ? `/meal-plans/${mealPlan.id}` : '/meal-plans'}
              className={cn(buttonVariants({ variant: 'outline' }))}
            >
              Annuleren
            </Link>
            <Button type='submit' disabled={isSubmitting}>
              {mealPlan ? 'Weekplanning opslaan' : 'Weekplanning toevoegen'}
            </Button>
          </div>
        </form>
      </FormProvider>
    </>
  );
}
