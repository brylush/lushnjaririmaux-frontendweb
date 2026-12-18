import { formatValidationErrors } from './format-validation-errors';

describe('formatValidationErrors', () => {
  it('should group messages per field', () => {
    expect(
      formatValidationErrors([
        { property: 'name', constraints: { isString: 'a', isNotEmpty: 'b' } },
        { property: 'servings', constraints: { min: 'c' } },
      ]),
    ).toEqual({ name: ['a', 'b'], servings: ['c'] });
  });

  it('should use the full path for nested fields', () => {
    expect(
      formatValidationErrors([
        {
          property: 'ingredients',
          children: [
            {
              property: '0',
              children: [{ property: 'amount', constraints: { min: 'd' } }],
            },
          ],
        },
      ]),
    ).toEqual({ 'ingredients.0.amount': ['d'] });
  });
});
