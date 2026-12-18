import { test, expect } from '@playwright/test';
import { mockGetAllRecipes } from './fixtures/recipes.ts';

test.describe('Recipe list', () => {
  test.beforeEach(async ({ page }) => {
    await page.route('**/api/recipes', (route) =>
      route.fulfill({ json: mockGetAllRecipes }),
    );
  });

  test('shows all recipes sorted by name', async ({ page }) => {
    await page.goto('/recipes');

    const recipes = page.getByTestId('recipe');
    await expect(recipes).toHaveCount(3);
    await expect(recipes.first()).toContainText('Pannenkoeken');
    await expect(recipes.first()).toContainText('#zoet');
  });

  test('filters recipes on name', async ({ page }) => {
    await page.goto('/recipes');

    await page.getByPlaceholder('Zoek op naam…').fill('soep');
    await page.getByRole('button', { name: 'Zoeken' }).click();

    const recipes = page.getByTestId('recipe');
    await expect(recipes).toHaveCount(1);
    await expect(recipes.first()).toContainText('Tomatensoep');
  });

  test('shows a message when no recipe matches', async ({ page }) => {
    await page.goto('/recipes');

    await page.getByPlaceholder('Zoek op naam…').fill('xyz');
    await page.getByRole('button', { name: 'Zoeken' }).click();

    await expect(page.getByTestId('no_recipes_message')).toBeVisible();
  });

  test('shows an error when the API fails', async ({ page }) => {
    // de laatst geregistreerde route wint van die uit beforeEach
    await page.route('**/api/recipes', (route) =>
      route.fulfill({ status: 500, json: { message: 'Internal server error' } }),
    );
    await page.goto('/recipes');

    await expect(page.getByRole('alert')).toBeVisible();
    await expect(page.getByRole('alert')).toContainText('Internal server error');
  });

  test('shows a loader while loading', async ({ page }) => {
    await page.route('**/api/recipes', async (route) => {
      await new Promise((resolve) => setTimeout(resolve, 1000));
      await route.fulfill({ json: mockGetAllRecipes });
    });
    await page.goto('/recipes');

    await expect(page.getByTestId('loader')).toBeVisible();
    await expect(page.getByTestId('loader')).not.toBeVisible({ timeout: 3000 });
    await expect(page.getByTestId('recipe')).toHaveCount(3);
  });
});
