import * as z from 'zod';
import { Controller, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import useSWRMutation from 'swr/mutation';
import { toast } from 'sonner';
import { save } from '../../api';
import Error from '../Error';
import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
} from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { Button, buttonVariants } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { Link, useNavigate } from 'react-router';
import type { Recipe } from '../../types';

// buiten de component: wordt niet bij elke render opnieuw aangemaakt
// grenzen volgen de recipes-tabel (name varchar(255), servings unsigned int)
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
});

type RecipeFormValues = z.infer<typeof formSchema>;

interface RecipeFormProps {
  recipe?: Recipe;
}

// leeg recept voor "toevoegen"; buiten de component zodat het niet bij elke render een nieuw object is
const EMPTY_RECIPE: Partial<Recipe> = {
  id: undefined,
  name: '',
  description: '',
  servings: 1,
};

export default function RecipeForm({
  recipe = EMPTY_RECIPE as Recipe,
}: RecipeFormProps) {
  const navigate = useNavigate();

  const { trigger: saveRecipe, error: saveError } = useSWRMutation(
    'recipes',
    save,
  );

  const recipeValues = {
    name: recipe.name,
    description: recipe.description,
    servings: recipe.servings,
  };

  const form = useForm<RecipeFormValues>({
    mode: 'onBlur',
    resolver: zodResolver(formSchema),
    // defaultValues: enkel bij de eerste render
    defaultValues: recipeValues,
    // values: vult het formulier opnieuw in als het recept van buiten verandert (bv. na de fetch)
    values: recipeValues,
  });

  const { isValid } = form.formState;

  const onSubmit = async (values: RecipeFormValues) => {
    if (!isValid) return;
    await saveRecipe(
      // met id = PUT, zonder id = POST (zie save in api/index.ts)
      { id: recipe.id, ...values },
      {
        // fout niet gooien: saveError toont ze boven het formulier
        throwOnError: false,
        onSuccess: () => {
          toast.success(recipe.id ? 'Recept opgeslagen' : 'Recept toegevoegd');
          navigate('/recipes');
        },
      },
    );
  };

  return (
    <>
      <Error error={saveError} />

      <form onSubmit={form.handleSubmit(onSubmit)}>
        <FieldGroup>
          <Controller
            control={form.control}
            name='name'
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <FieldLabel htmlFor={field.name}>Naam</FieldLabel>
                <Input {...field} id={field.name} />
                {fieldState.invalid && (
                  <FieldError errors={[fieldState.error]} />
                )}
              </Field>
            )}
          />

          <Controller
            control={form.control}
            name='description'
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <FieldLabel htmlFor={field.name}>Beschrijving</FieldLabel>
                <Input {...field} id={field.name} />
                {fieldState.invalid && (
                  <FieldError errors={[fieldState.error]} />
                )}
              </Field>
            )}
          />

          <Controller
            control={form.control}
            name='servings'
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <FieldLabel htmlFor={field.name}>Aantal porties</FieldLabel>
                <Input
                  {...field}
                  id={field.name}
                  type='number'
                  min={1}
                  onChange={(e) => field.onChange(e.target.valueAsNumber)}
                />
                {fieldState.invalid && (
                  <FieldError errors={[fieldState.error]} />
                )}
              </Field>
            )}
          />
        </FieldGroup>
        <div className='flex justify-end gap-2 pt-6'>
          <Button type='submit'>
            {recipe.id ? 'Recept opslaan' : 'Recept toevoegen'}
          </Button>
          <Link
            to='/recipes'
            className={cn(buttonVariants({ variant: 'outline' }))}
          >
            Annuleren
          </Link>
        </div>
      </form>
    </>
  );
}
