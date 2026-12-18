import * as z from 'zod';
import { FormProvider, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import LabelInput from '../LabelInput';
import { Button } from '@/components/ui/button';

// grens volgt CreateTagRequestDto (maxLength 50)
const tagSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, 'Naam is verplicht')
    .max(50, 'Naam mag maximaal 50 tekens lang zijn'),
});

export type TagFormValues = z.infer<typeof tagSchema>;

interface TagFormProps {
  initialName?: string;
  submitLabel: string;
  // true = gelukt: dan wordt het formulier leeggemaakt
  onSave: (values: TagFormValues) => Promise<boolean>;
  onCancel?: () => void;
}

// dom formulier: wat er met de tag gebeurt, beslist de pagina via onSave
export default function TagForm({
  initialName = '',
  submitLabel,
  onSave,
  onCancel,
}: TagFormProps) {
  const form = useForm<TagFormValues>({
    resolver: zodResolver(tagSchema),
    defaultValues: { name: initialName },
  });

  const onSubmit = async (values: TagFormValues) => {
    if (await onSave(values)) {
      form.reset({ name: '' });
    }
  };

  return (
    <FormProvider {...form}>
      <form
        onSubmit={form.handleSubmit(onSubmit)}
        className='flex flex-wrap items-start gap-2'
      >
        <div className='min-w-48 flex-1'>
          <LabelInput
            label='Naam van de tag'
            name='name'
            placeholder='bv. vegetarisch'
            data-testid='tag-input'
          />
        </div>
        <div className='flex gap-2 sm:mt-6'>
          <Button type='submit' disabled={form.formState.isSubmitting}>
            {submitLabel}
          </Button>
          {onCancel && (
            <Button type='button' variant='outline' onClick={onCancel}>
              Annuleren
            </Button>
          )}
        </div>
      </form>
    </FormProvider>
  );
}
