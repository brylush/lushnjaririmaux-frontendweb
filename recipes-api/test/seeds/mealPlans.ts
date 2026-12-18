import { DatabaseProvider } from '../../src/drizzle/drizzle.provider';
import { mealPlanRecipes, mealPlans } from '../../src/drizzle/schema';

// planning 1 van de gewone gebruiker, planning 2 van de admin
export const MEAL_PLANS_SEED = [
  { id: 1, userId: 1, weekStart: '2026-12-14' },
  { id: 2, userId: 2, weekStart: '2026-12-21' },
];

export const MEAL_PLAN_RECIPES_SEED = [
  { mealPlanId: 1, recipeId: 1, day: 1, servings: 2 },
  { mealPlanId: 1, recipeId: 2, day: 3, servings: 4 },
  { mealPlanId: 2, recipeId: 2, day: 5, servings: 2 },
];

export async function seedMealPlans(drizzle: DatabaseProvider) {
  await drizzle.insert(mealPlans).values(MEAL_PLANS_SEED);
  await drizzle.insert(mealPlanRecipes).values(MEAL_PLAN_RECIPES_SEED);
}

export async function clearMealPlans(drizzle: DatabaseProvider) {
  await drizzle.delete(mealPlanRecipes);
  await drizzle.delete(mealPlans);
}
