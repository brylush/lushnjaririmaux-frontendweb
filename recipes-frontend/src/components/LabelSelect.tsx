import type { ComponentPropsWithoutRef } from 'react';
import { Controller, useFormContext } from 'react-hook-form';
import { Field, FieldError, FieldLabel } from '@/components/ui/field';
import { cn } from '@/lib/utils';

interface Option {
  value: string | number;
  label: string;
}

interface LabelSelectProps extends ComponentPropsWithoutRef<'select'> {
  label: string;
  name: string;
  options: Option[];
  placeholder?: string;
  // ids en dagen zijn getallen in de API, eenheden strings
  numeric?: boolean;
}

// zelfde opmaak als de shadcn Input, zodat selects en inputs naast elkaar passen
export const selectClassName =
  'h-8 w-full min-w-0 rounded-lg border border-input bg-transparent px-2.5 py-1 text-base transition-colors outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 disabled:cursor-not-allowed disabled:opacity-50 aria-invalid:border-destructive aria-invalid:ring-3 aria-invalid:ring-destructive/20 md:text-sm dark:bg-input/30 [&>option]:bg-background';

export default function LabelSelect({
  label,
  name,
  options,
  placeholder,
  numeric = false,
  className,
  ...rest
}: LabelSelectProps) {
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
          <select
            {...field}
            {...rest}
            id={name}
            value={field.value ?? ''}
            aria-invalid={fieldState.invalid}
            disabled={isSubmitting}
            className={cn(selectClassName, className)}
            onChange={(e) =>
              field.onChange(
                numeric ? Number(e.target.value) || undefined : e.target.value,
              )
            }
          >
            {placeholder && (
              <option value='' disabled>
                {placeholder}
              </option>
            )}
            {options.map(({ value, label: optionLabel }) => (
              <option key={value} value={value}>
                {optionLabel}
              </option>
            ))}
          </select>
          {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
        </Field>
      )}
    />
  );
}
