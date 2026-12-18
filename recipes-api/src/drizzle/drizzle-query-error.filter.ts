import {
  ArgumentsHost,
  Catch,
  ConflictException,
  ExceptionFilter,
  NotFoundException,
} from '@nestjs/common';
import { DrizzleQueryError } from 'drizzle-orm/errors';

// vertaalt MySQL-fouten naar duidelijke HTTP-fouten (cursus H5)
@Catch(DrizzleQueryError)
export class DrizzleQueryErrorFilter implements ExceptionFilter {
  catch(error: DrizzleQueryError, _host: ArgumentsHost) {
    const cause = error.cause as { code?: string; message: string } | undefined;

    if (!cause?.code) {
      throw new Error(error.message || 'Unknown database error');
    }

    const { code, message } = cause;

    switch (code) {
      case 'ER_DUP_ENTRY':
        if (message.includes('idx_ingredient_name_unique')) {
          throw new ConflictException(
            'An ingredient with this name already exists',
          );
        }
        if (message.includes('idx_tag_name_unique')) {
          throw new ConflictException('A tag with this name already exists');
        }
        if (message.includes('idx_user_email_unique')) {
          throw new ConflictException('A user with this email already exists');
        }
        throw new ConflictException('This item already exists');

      case 'ER_NO_REFERENCED_ROW_2':
        if (message.includes('recipe_ingredients_ingredient_id')) {
          throw new NotFoundException('No ingredient with this id exists');
        }
        if (message.includes('recipe_tags_tag_id')) {
          throw new NotFoundException('No tag with this id exists');
        }
        if (message.includes('meal_plan_recipes_recipe_id')) {
          throw new NotFoundException('No recipe with this id exists');
        }
        throw error;

      // niet in de cursus: verwijderen terwijl een ander record er nog naar verwijst
      case 'ER_ROW_IS_REFERENCED_2':
        if (message.includes('recipe_ingredients_ingredient_id')) {
          throw new ConflictException(
            'This ingredient is still used in a recipe',
          );
        }
        throw new ConflictException('This item is still in use');

      default:
        throw error;
    }
  }
}
