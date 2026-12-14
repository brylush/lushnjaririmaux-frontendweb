import * as z from 'zod';
import { FormProvider, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import useSWRMutation from 'swr/mutation';
import { toast } from 'sonner';
import { Link, useNavigate } from 'react-router';
import { save } from '../../api';
import Error from '../Error';
import LabelInput from '../LabelInput';
import { FieldGroup } from '@/components/ui/field';
import { Button, buttonVariants } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import type { Ingredient } from '../../types';

// grens volgt de ingredients-tabel (name varchar(255))
const formSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, 'Naam is verplicht')
    .max(255, 'Naam mag maximaal 255 tekens lang zijn'),
});

type IngredientFormValues = z.infer<typeof formSchema>;

interface IngredientFormProps {
  ingredient?: Ingredient;
}

const EMPTY_INGREDIENT: Partial<Ingredient> = { id: undefined, name: '' };

export default function IngredientForm({
  ingredient = EMPTY_INGREDIENT as Ingredient,
}: IngredientFormProps) {
  const navigate = useNavigate();

  const { trigger: saveIngredient, error: saveError } = useSWRMutation(
    'ingredients',
    save,
  );

  const ingredientValues = { name: ingredient.name };

  const form = useForm<IngredientFormValues>({
    mode: 'onBlur',
    resolver: zodResolver(formSchema),
    defaultValues: ingredientValues,
    // vult het formulier opnieuw in na de fetch bij bewerken
    values: ingredientValues,
  });

  const { isSubmitting } = form.formState;

  const onSubmit = async (values: IngredientFormValues) => {
    await saveIngredient(
      { id: ingredient.id, ...values },
      {
        // fout niet gooien: saveError toont ze boven het formulier (bv. 409 naam bestaat al)
        throwOnError: false,
        onSuccess: () => {
          toast.success(
            ingredient.id ? 'Ingrediënt opgeslagen' : 'Ingrediënt toegevoegd',
          );
          navigate('/ingredients');
        },
      },
    );
  };

  return (
    <>
      <Error error={saveError} />

      <FormProvider {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)}>
          <FieldGroup>
            <LabelInput label='Naam' name='name' />
          </FieldGroup>
          <div className='flex justify-end gap-2 pt-6'>
            <Button type='submit' disabled={isSubmitting}>
              {ingredient.id ? 'Ingrediënt opslaan' : 'Ingrediënt toevoegen'}
            </Button>
            <Link
              to='/ingredients'
              className={cn(buttonVariants({ variant: 'outline' }))}
            >
              Annuleren
            </Link>
          </div>
        </form>
      </FormProvider>
    </>
  );
}
