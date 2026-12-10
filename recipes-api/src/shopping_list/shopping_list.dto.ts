import { Unit } from "./units";

export class Ingredient {
    ingredientId: number;
    ingredientName: string;
    amount: number;
    unit: Unit;
    recipeServings: number;
    plannedServings: number;
}

export class ShoppingListItemDto {
    ingredientId: number;
    ingredientName: string;
    amount: number;
    unit: Unit;
}

export class ShoppingListResponseDto {
  items: ShoppingListItemDto[];
}