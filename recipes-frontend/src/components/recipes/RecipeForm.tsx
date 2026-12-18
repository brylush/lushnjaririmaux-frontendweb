import * as z from 'zod';
import {
  Controller,
  FormProvider,
  useFieldArray,
  useForm,
} from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import useSWRMutation from 'swr/mutation';
import { toast } from 'sonner';
import { Link, useNavigate } from 'react-router';
import { ArrowDown, ArrowUp, Plus, Trash2 } from 'lucide-react';
import { save } from '../../api';
import Error from '../Error';
import LabelInput from '../LabelInput';
import LabelSelect from '../LabelSelect';
import LabelTextarea from '../LabelTextarea';
import {
  FieldGroup,
  FieldLegend,
  FieldSet,
  FieldDescription,
} from '@/components/ui/field';
import { Button, buttonVariants } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { UNITS, type Ingredient, type Recipe, type Tag } from '../../types';

// buiten de component: wordt niet bij elke render opnieuw aangemaakt
// grenzen volgen CreateRecipeRequestDto in de API
const formSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, 'Naam is verplicht')
    .max(255, 'Naam mag maximaal 255 tekens lang zijn'),
  description: z.string().trim().min(1, 'Beschrijving is verplicht'),
  servings: z
    .number({ error: 'Aantal porties is verplicht en moet een getal zijn' })
    .int('Aantal porties moet een geheel getal zijn')
    .min(1, 'Minstens 1 portie'),
  ingredients: z
    .array(
      z.object({
        ingredientId: z.number({ error: 'Kies een ingrediënt' }).int().min(1),
        amount: z
          .number({ error: 'Hoeveelheid is verplicht' })
          .int('Hoeveelheid moet een geheel getal zijn')
          .min(1, 'Minstens 1')
          .max(1_000_000, 'Maximaal 1.000.000'),
        unit: z.enum(UNITS, { error: 'Kies een eenheid' }),
      }),
    )
    // de API weigert hetzelfde ingrediënt twee keer in één recept
    .refine(
      (items) =>
        new Set(items.map(({ ingredientId }) => ingredientId)).size ===
        items.length,
      'Elk ingrediënt mag maar één keer in het recept staan',
    ),
  // useFieldArray werkt met objecten: elke stap is { text }, de API krijgt een string[]
  steps: z.array(
    z.object({
      text: z
        .string()
        .trim()
        .min(1, 'Een stap mag niet leeg zijn')
        .max(1000, 'Een stap mag maximaal 1000 tekens lang zijn'),
    }),
  ),
  tagIds: z.array(z.number()),
});

type RecipeFormValues = z.infer<typeof formSchema>;

interface RecipeFormProps {
  recipe?: Recipe;
  ingredients: Ingredient[];
  tags: Tag[];
}

// leeg recept voor "toevoegen"; buiten de component zodat het niet bij elke render een nieuw object is
const EMPTY_RECIPE: Partial<Recipe> = {
  id: undefined,
  name: '',
  description: '',
  servings: 1,
  tags: [],
  ingredients: [],
  instructions: [],
};

const UNIT_OPTIONS = UNITS.map((unit) => ({ value: unit, label: unit }));

const EMPTY_LINE = {
  ingredientId: undefined as unknown as number,
  amount: undefined as unknown as number,
  unit: 'g' as const,
};

export default function RecipeForm({
  recipe = EMPTY_RECIPE as Recipe,
  ingredients,
  tags,
}: RecipeFormProps) {
  const navigate = useNavigate();

  const { trigger: saveRecipe, error: saveError } = useSWRMutation(
    'recipes',
    save<Recipe>,
  );

  // de API geeft volledige objecten terug, maar verwacht enkel id's
  const recipeValues: RecipeFormValues = {
    name: recipe.name,
    description: recipe.description,
    servings: recipe.servings,
    ingredients: (recipe.ingredients ?? []).map(({ id, amount, unit }) => ({
      ingredientId: id,
      amount,
      unit,
    })),
    steps: (recipe.instructions ?? []).map((text) => ({ text })),
    tagIds: recipe.tags.map(({ id }) => id),
  };

  const form = useForm<RecipeFormValues>({
    // niet onBlur: een foutmelding die bij het verlaten van een veld verschijnt, verschuift de knop
    // en dan mist de klik op "opslaan"; na de eerste poging valideert RHF bij elke wijziging
    mode: 'onSubmit',
    resolver: zodResolver(formSchema),
    // defaultValues: enkel bij de eerste render
    defaultValues: recipeValues,
    // values: vult het formulier opnieuw in als het recept van buiten verandert (bv. na de fetch)
    values: recipeValues,
  });

  // dynamische lijst van ingrediëntregels
  const { fields, append, remove } = useFieldArray({
    control: form.control,
    name: 'ingredients',
  });

  const {
    fields: steps,
    append: appendStep,
    remove: removeStep,
    move: moveStep,
  } = useFieldArray({ control: form.control, name: 'steps' });

  const { isSubmitting, errors } = form.formState;
  const ingredientsError =
    errors.ingredients?.message ?? errors.ingredients?.root?.message;

  const ingredientOptions = ingredients.map(({ id, name }) => ({
    value: id,
    label: name,
  }));

  const onSubmit = async ({ steps: stepValues, ...values }: RecipeFormValues) => {
    await saveRecipe(
      // met id = PUT, zonder id = POST (zie save in api/index.ts)
      {
        id: recipe.id,
        ...values,
        instructions: stepValues.map(({ text }) => text),
      },
      {
        // fout niet gooien: saveError toont ze boven het formulier
        throwOnError: false,
        onSuccess: (saved) => {
          toast.success(recipe.id ? 'Recept opgeslagen' : 'Recept toegevoegd');
          navigate(`/recipes/${saved.id}`);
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
          <FieldGroup>
            <LabelInput label='Naam' name='name' data-testid='name-input' />
            <LabelInput
              label='Beschrijving'
              name='description'
              data-testid='description-input'
            />
            <LabelInput
              label='Aantal porties'
              name='servings'
              type='number'
              min={1}
              data-testid='servings-input'
            />
          </FieldGroup>

          <FieldSet>
            <FieldLegend>Ingrediënten</FieldLegend>
            <FieldDescription>
              Hoeveelheden voor het volledige recept (alle porties).
            </FieldDescription>

            <div className='space-y-3'>
              {fields.map((field, index) => (
                <div
                  key={field.id}
                  data-testid='ingredient-line'
                  className='grid grid-cols-[1fr_auto] items-start gap-3 rounded-lg border bg-muted/30 p-3 sm:grid-cols-[2fr_1fr_1fr_auto]'
                >
                  <div className='col-span-2 sm:col-span-1'>
                    <LabelSelect
                      label='Ingrediënt'
                      name={`ingredients.${index}.ingredientId`}
                      options={ingredientOptions}
                      placeholder='Kies een ingrediënt'
                      numeric
                    />
                  </div>
                  <LabelInput
                    label='Hoeveelheid'
                    name={`ingredients.${index}.amount`}
                    type='number'
                    min={1}
                  />
                  <LabelSelect
                    label='Eenheid'
                    name={`ingredients.${index}.unit`}
                    options={UNIT_OPTIONS}
                  />
                  <Button
                    type='button'
                    variant='ghost'
                    size='icon'
                    className='mt-6 sm:mt-6'
                    onClick={() => remove(index)}
                    aria-label={`Verwijder ingrediëntregel ${index + 1}`}
                  >
                    <Trash2 />
                  </Button>
                </div>
              ))}
            </div>

            {ingredientsError && (
              <p role='alert' className='text-sm text-destructive'>
                {ingredientsError}
              </p>
            )}

            <div>
              <Button
                type='button'
                variant='outline'
                onClick={() => append(EMPTY_LINE)}
              >
                <Plus /> Ingrediënt toevoegen
              </Button>
            </div>
          </FieldSet>

          <FieldSet>
            <FieldLegend>Stappen</FieldLegend>
            <FieldDescription>
              Hoe maak je het? Schrijf elke stap apart, in de juiste volgorde.
            </FieldDescription>

            <ol className='space-y-3'>
              {steps.map((step, index) => (
                <li
                  key={step.id}
                  data-testid='step-line'
                  className='flex items-start gap-3 rounded-lg border bg-muted/30 p-3'
                >
                  <span className='mt-1 flex size-7 shrink-0 items-center justify-center rounded-full bg-primary text-sm font-semibold text-primary-foreground'>
                    {index + 1}
                  </span>
                  <div className='flex-1'>
                    <LabelTextarea
                      label={`Stap ${index + 1}`}
                      labelClassName='sr-only'
                      name={`steps.${index}.text`}
                      rows={2}
                      placeholder='bv. Snipper de ui en bak hem glazig.'
                    />
                  </div>
                  <div className='flex flex-col gap-1 sm:flex-row'>
                    <Button
                      type='button'
                      variant='ghost'
                      size='icon'
                      disabled={index === 0}
                      onClick={() => moveStep(index, index - 1)}
                      aria-label={`Stap ${index + 1} naar boven`}
                    >
                      <ArrowUp />
                    </Button>
                    <Button
                      type='button'
                      variant='ghost'
                      size='icon'
                      disabled={index === steps.length - 1}
                      onClick={() => moveStep(index, index + 1)}
                      aria-label={`Stap ${index + 1} naar beneden`}
                    >
                      <ArrowDown />
                    </Button>
                    <Button
                      type='button'
                      variant='ghost'
                      size='icon'
                      onClick={() => removeStep(index)}
                      aria-label={`Verwijder stap ${index + 1}`}
                    >
                      <Trash2 />
                    </Button>
                  </div>
                </li>
              ))}
            </ol>

            <div>
              <Button
                type='button'
                variant='outline'
                onClick={() => appendStep({ text: '' })}
              >
                <Plus /> Stap toevoegen
              </Button>
            </div>
          </FieldSet>

          <FieldSet>
            <FieldLegend>Tags</FieldLegend>
            {tags.length === 0 ? (
              <FieldDescription>
                Nog geen tags. Maak ze aan via de pagina{' '}
                <Link to='/tags' className='underline'>
                  Tags
                </Link>
                .
              </FieldDescription>
            ) : (
              <Controller
                control={form.control}
                name='tagIds'
                render={({ field }) => (
                  <div className='flex flex-wrap gap-2'>
                    {tags.map(({ id, name }) => {
                      const checked = field.value.includes(id);
                      return (
                        <label
                          key={id}
                          className={cn(
                            'cursor-pointer rounded-full border px-3 py-1 text-sm transition-colors select-none has-focus-visible:ring-3 has-focus-visible:ring-ring/50',
                            checked
                              ? 'border-primary bg-primary text-primary-foreground'
                              : 'hover:bg-muted',
                          )}
                        >
                          <input
                            type='checkbox'
                            className='sr-only'
                            checked={checked}
                            onChange={() =>
                              field.onChange(
                                checked
                                  ? field.value.filter((tagId) => tagId !== id)
                                  : [...field.value, id],
                              )
                            }
                          />
                          #{name}
                        </label>
                      );
                    })}
                  </div>
                )}
              />
            )}
          </FieldSet>

          <div className='flex justify-end gap-2'>
            <Link
              to={recipe.id ? `/recipes/${recipe.id}` : '/recipes'}
              className={cn(buttonVariants({ variant: 'outline' }))}
            >
              Annuleren
            </Link>
            <Button type='submit' disabled={isSubmitting}>
              {recipe.id ? 'Recept opslaan' : 'Recept toevoegen'}
            </Button>
          </div>
        </form>
      </FormProvider>
    </>
  );
}
