import { ApiProperty } from '@nestjs/swagger';
import type { Unit } from './units';

// invoer van buildShoppingList: één ingrediënt van één gepland recept
export class Ingredient {
  ingredientId: number;
  ingredientName: string;
  amount: number;
  unit: Unit;
  recipeServings: number;
  plannedServings: number;
}

export class ShoppingListItemDto {
  @ApiProperty({ example: 1 })
  ingredientId: number;

  @ApiProperty({ example: 'Spaghetti' })
  ingredientName: string;

  @ApiProperty({ example: 1.2, description: 'Total for the whole week' })
  amount: number;

  @ApiProperty({ enum: ['g', 'kg', 'ml', 'l', 'stuk'], example: 'kg' })
  unit: Unit;
}

export class ShoppingListResponseDto {
  @ApiProperty({ type: () => [ShoppingListItemDto] })
  items: ShoppingListItemDto[];
}
