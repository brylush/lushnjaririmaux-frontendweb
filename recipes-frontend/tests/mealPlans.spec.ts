import { test, expect } from '@playwright/test';
import { mockMealPlan, mockShoppingList } from './fixtures/mealPlans.ts';

test.describe('Meal plan detail', () => {
  test.beforeEach(async ({ page }) => {
    await page.route('**/api/meal-plans/1', (route) =>
      route.fulfill({ json: mockMealPlan }),
    );
    await page.route('**/api/meal-plans/1/shopping-list', (route) =>
      route.fulfill({ json: mockShoppingList }),
    );
  });

  test('shows the planned recipes per day', async ({ page }) => {
    await page.goto('/meal-plans/1');

    await expect(page.getByRole('heading', { level: 1 })).toContainText(
      '14',
    );
    const days = page.getByTestId('meal-plan-day');
    await expect(days).toHaveCount(7);
    await expect(days.nth(0)).toContainText('Spaghetti bolognese');
    await expect(days.nth(1)).toContainText('Niets gepland');
    await expect(days.nth(2)).toContainText('Pannenkoeken');
  });

  test('shows the shopping list with converted amounts', async ({ page }) => {
    await page.goto('/meal-plans/1');

    const list = page.getByTestId('shopping-list');
    await expect(list.getByRole('listitem')).toHaveCount(3);
    await expect(list).toContainText('0,25 kg');
    await expect(list).toContainText('1,5 l');
  });

  test('can tick off an item', async ({ page }) => {
    await page.goto('/meal-plans/1');

    const checkbox = page.getByRole('checkbox', { name: /Melk/ });
    await checkbox.check();
    await expect(checkbox).toBeChecked();
  });
});

test.describe('Meal plan form', () => {
  test('requires a monday and at least one recipe', async ({ page }) => {
    await page.goto('/meal-plans/add');

    await page.getByTestId('week-start-input').fill('2026-12-15');
    await page.getByRole('button', { name: 'Weekplanning toevoegen' }).click();

    await expect(page.getByText('Een week begint op maandag')).toBeVisible();
    await expect(page.getByText('Plan minstens één recept')).toBeVisible();
  });
});
