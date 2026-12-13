// zelfde vorm als RecipeResponseDto uit de API
export interface Recipe {
  id: number;
  name: string;
  description: string;
  servings: number;
}

// zelfde vorm als IngredientResponseDto uit de API
export interface Ingredient {
  id: number;
  name: string;
}
