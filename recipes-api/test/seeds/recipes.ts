import { DatabaseProvider } from '../../src/drizzle/drizzle.provider';
import {
  ingredients,
  recipeIngredients,
  recipes,
  recipeTags,
  tags,
} from '../../src/drizzle/schema';

export const INGREDIENTS_SEED = [
  { id: 1, name: 'Spaghetti' },
  { id: 2, name: 'Gehakt' },
  { id: 3, name: 'Ui' },
  { id: 4, name: 'Melk' },
];

export const TAGS_SEED = [
  { id: 1, name: 'pasta' },
  { id: 2, name: 'snel' },
];

export const RECIPES_SEED = [
  {
    id: 1,
    name: 'Spaghetti bolognese',
    description: 'Pasta met gehakt.',
    servings: 4,
    instructions: ['Kook de pasta.', 'Bak het gehakt.'],
    imageKey: null,
  },
  {
    id: 2,
    name: 'Uiensoep',
    description: 'Soep met veel ui.',
    servings: 2,
    instructions: [],
    imageKey: 'recipes/soep.jpg',
  },
];

export const RECIPE_INGREDIENTS_SEED = [
  { recipeId: 1, ingredientId: 1, amount: 400, unit: 'g' },
  { recipeId: 1, ingredientId: 2, amount: 500, unit: 'g' },
  { recipeId: 1, ingredientId: 3, amount: 1, unit: 'stuk' },
  { recipeId: 2, ingredientId: 3, amount: 3, unit: 'stuk' },
  { recipeId: 2, ingredientId: 4, amount: 1, unit: 'l' },
];

export const RECIPE_TAGS_SEED = [
  { recipeId: 1, tagId: 1 },
  { recipeId: 2, tagId: 2 },
];

export async function seedRecipes(drizzle: DatabaseProvider) {
  await drizzle.insert(ingredients).values(INGREDIENTS_SEED);
  await drizzle.insert(tags).values(TAGS_SEED);
  await drizzle.insert(recipes).values(RECIPES_SEED);
  await drizzle.insert(recipeIngredients).values(RECIPE_INGREDIENTS_SEED);
  await drizzle.insert(recipeTags).values(RECIPE_TAGS_SEED);
}

// tussentabellen eerst: recipe_ingredients blokkeert het verwijderen van ingrediënten
export async function clearRecipes(drizzle: DatabaseProvider) {
  await drizzle.delete(recipeTags);
  await drizzle.delete(recipeIngredients);
  await drizzle.delete(recipes);
  await drizzle.delete(tags);
  await drizzle.delete(ingredients);
}
