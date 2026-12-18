import type { ComponentPropsWithoutRef } from 'react';
import { Controller, useFormContext } from 'react-hook-form';
import { Field, FieldError, FieldLabel } from '@/components/ui/field';
import { cn } from '@/lib/utils';

interface LabelTextareaProps extends ComponentPropsWithoutRef<'textarea'> {
  label: string;
  name: string;
  // bv. 'sr-only': het label bestaat voor schermlezers, maar is niet zichtbaar
  labelClassName?: string;
}

// zelfde opbouw als LabelInput, maar voor langere tekst (bv. een bereidingsstap)
export default function LabelTextarea({
  label,
  name,
  labelClassName,
  className,
  ...rest
}: LabelTextareaProps) {
  const {
    control,
    formState: { isSubmitting },
  } = useFormContext();

  return (
    <Controller
      control={control}
      name={name}
      render={({ field, fieldState }) => (
        <Field data-invalid={fieldState.invalid}>
          <FieldLabel htmlFor={name} className={labelClassName}>
            {label}
          </FieldLabel>
          <textarea
            {...field}
            {...rest}
            id={name}
            value={field.value ?? ''}
            aria-invalid={fieldState.invalid}
            disabled={isSubmitting}
            className={cn(
              'min-h-16 w-full min-w-0 rounded-lg border border-input bg-transparent px-2.5 py-2 text-base transition-colors outline-none placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 disabled:cursor-not-allowed disabled:opacity-50 aria-invalid:border-destructive aria-invalid:ring-3 aria-invalid:ring-destructive/20 md:text-sm dark:bg-input/30',
              className,
            )}
          />
          {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
        </Field>
      )}
    />
  );
}
