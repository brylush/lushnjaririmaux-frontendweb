import { ValidationError } from '@nestjs/common';

// geneste fouten krijgen een pad als sleutel, bv. { 'ingredients.0.amount': [...] }
export function formatValidationErrors(
  errors: ValidationError[],
  prefix = '',
): Record<string, string[]> {
  return errors.reduce<Record<string, string[]>>(
    (acc, { property, constraints, children = [] }) => ({
      ...acc,
      ...(constraints && { [prefix + property]: Object.values(constraints) }),
      ...formatValidationErrors(children, `${prefix}${property}.`),
    }),
    {},
  );
}
