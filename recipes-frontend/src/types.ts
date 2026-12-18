// zelfde vormen als de response-DTO's uit de API

export interface User {
  id: number;
  name: string;
  email: string;
}

export interface Tag {
  id: number;
  name: string;
}

export interface Ingredient {
  id: number;
  name: string;
}

// enkel eenheden die de boodschappenlijst kan omrekenen (zie units.ts in de API)
export const UNITS = ['g', 'kg', 'ml', 'l', 'stuk'] as const;
export type Unit = (typeof UNITS)[number];

export interface RecipeIngredient extends Ingredient {
  amount: number;
  unit: Unit;
}

export interface Recipe {
  id: number;
  name: string;
  description: string;
  servings: number;
  imageUrl: string | null;
  tags: Tag[];
  // enkel bij GET /recipes/:id
  ingredients?: RecipeIngredient[];
  instructions?: string[];
}

// index 0 = maandag, zoals day 1 in de API
export const DAYS = [
  'Maandag',
  'Dinsdag',
  'Woensdag',
  'Donderdag',
  'Vrijdag',
  'Zaterdag',
  'Zondag',
] as const;

export interface MealPlanRecipe {
  day: number;
  servings: number;
  recipe: Pick<Recipe, 'id' | 'name' | 'servings'>;
}

export interface MealPlan {
  id: number;
  userId: number;
  weekStart: string;
  recipes: MealPlanRecipe[];
}

export interface ShoppingListItem {
  ingredientId: number;
  ingredientName: string;
  amount: number;
  unit: Unit;
}
