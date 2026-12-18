import { test, expect } from '@playwright/test';

// tegen de echte back-end: toevoegen en daarna verwijderen, in die volgorde
test.describe.configure({ mode: 'serial' });

// unieke naam: de test kan meerdere keren draaien zonder botsingen
const name = `Testrecept ${Date.now()}`;

test('should validate the recipe form', async ({ page }) => {
  await page.goto('/recipes/add');
  await page.getByTestId('servings-input').fill('0');
  await page.getByRole('button', { name: 'Ingrediënt toevoegen' }).click();
  await page.getByRole('button', { name: 'Stap toevoegen' }).click();
  await page.getByRole('button', { name: 'Recept toevoegen' }).click();

  await expect(page.getByText('Naam is verplicht')).toBeVisible();
  await expect(page.getByText('Minstens 1 portie')).toBeVisible();
  await expect(
    page.getByRole('alert').filter({ hasText: 'Kies een ingrediënt' }),
  ).toBeVisible();
  await expect(page.getByText('Een stap mag niet leeg zijn')).toBeVisible();
});

test('should add a recipe with an ingredient', async ({ page }) => {
  await page.goto('/recipes/add');
  await expect(
    page.getByRole('heading', { name: 'Recept toevoegen' }),
  ).toBeVisible();

  await page.getByTestId('name-input').fill(name);
  await page.getByTestId('description-input').fill('Gemaakt door een test.');
  await page.getByTestId('servings-input').fill('2');

  await page.getByRole('button', { name: 'Ingrediënt toevoegen' }).click();
  const line = page.getByTestId('ingredient-line').first();
  // eerste echte ingrediënt (index 0 is de placeholder)
  await line.getByLabel('Ingrediënt', { exact: true }).selectOption({ index: 1 });
  await line.getByLabel('Hoeveelheid').fill('200');
  await line.getByLabel('Eenheid').selectOption('g');

  // twee stappen, daarna de tweede naar boven: de volgorde moet mee bewaard worden
  await page.getByRole('button', { name: 'Stap toevoegen' }).click();
  await page.getByLabel('Stap 1', { exact: true }).fill('Bak de ui.');
  await page.getByRole('button', { name: 'Stap toevoegen' }).click();
  await page.getByLabel('Stap 2', { exact: true }).fill('Snipper de ui.');
  await page.getByRole('button', { name: 'Stap 2 naar boven' }).click();

  await page.getByRole('button', { name: 'Recept toevoegen' }).click();

  // na het bewaren: de detailpagina van het nieuwe recept
  await page.waitForURL(/\/recipes\/\d+$/);
  await expect(page.getByRole('heading', { name })).toBeVisible();
  await expect(page.getByTestId('recipe-ingredients')).toContainText('200 g');

  const steps = page.getByTestId('recipe-steps').getByRole('listitem');
  await expect(steps).toHaveCount(2);
  await expect(steps.nth(0)).toContainText('Snipper de ui.');
  await expect(steps.nth(1)).toContainText('Bak de ui.');
});

// kleinste geldige PNG (1x1 pixel): de API controleert de echte inhoud van het bestand
const PNG = Buffer.from(
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==',
  'base64',
);

test('should upload a photo for the recipe', async ({ page }) => {
  await page.goto('/recipes');
  await page.getByPlaceholder('Zoek op naam…').fill(name);
  await page.getByRole('button', { name: 'Zoeken' }).click();
  await page.getByRole('link', { name, exact: true }).click();

  await page.getByTestId('image-input').setInputFiles({
    name: 'foto.png',
    mimeType: 'image/png',
    buffer: PNG,
  });

  await expect(page.getByText('Foto opgeslagen')).toBeVisible();
  // de foto komt via GET /api/recipes/:id/image uit RustFS
  await expect(page.getByRole('img', { name })).toBeVisible();
  await expect(
    page.getByRole('button', { name: 'Foto verwijderen' }),
  ).toBeVisible();
});

test('should delete the recipe', async ({ page }) => {
  await page.goto('/recipes');
  await page.getByPlaceholder('Zoek op naam…').fill(name);
  await page.getByRole('button', { name: 'Zoeken' }).click();
  await expect(page.getByTestId('recipe')).toHaveCount(1);

  await page.getByRole('button', { name: `Verwijder ${name}` }).click();

  await expect(page.getByTestId('no_recipes_message')).toBeVisible();
});
