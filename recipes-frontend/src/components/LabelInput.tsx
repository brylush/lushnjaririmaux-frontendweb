import type { ComponentPropsWithoutRef } from 'react';
import { Controller, useFormContext } from 'react-hook-form';
import { Field, FieldError, FieldLabel } from '@/components/ui/field';
import { Input } from '@/components/ui/input';

interface LabelInputProps extends ComponentPropsWithoutRef<'input'> {
  label: string;
  name: string;
}

export default function LabelInput({
  label,
  name,
  type,
  ...rest
}: LabelInputProps) {
  // control en isSubmitting komen uit de FormProvider rond het formulier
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
          <FieldLabel htmlFor={name}>{label}</FieldLabel>
          <Input
            {...field}
            {...rest}
            id={name}
            type={type}
            disabled={isSubmitting}
            onChange={(e) =>
              field.onChange(
                type === 'number' ? e.target.valueAsNumber : e.target.value,
              )
            }
          />
          {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
        </Field>
      )}
    />
  );
}
