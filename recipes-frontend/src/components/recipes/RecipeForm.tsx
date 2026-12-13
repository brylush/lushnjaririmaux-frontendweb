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
import { Button } from '@/components/ui/button';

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

export default function RecipeForm() {
  const { trigger: saveRecipe, error: saveError } = useSWRMutation(
    'recipes',
    save,
  );

  const form = useForm<RecipeFormValues>({
    mode: 'onBlur',
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: '',
      description: '',
      servings: 1,
    },
  });

  const { isValid } = form.formState;

  const onSubmit = async (values: RecipeFormValues) => {
    if (!isValid) return;
    await saveRecipe(
      { ...values },
      {
        // fout niet gooien: saveError toont ze boven het formulier
        throwOnError: false,
        onSuccess: () => {
          toast.success('Recept toegevoegd');
          form.reset();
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
          <Button type='submit'>Recept toevoegen</Button>
        </div>
      </form>
    </>
  );
}
