import { test, expect } from '@playwright/test';

test('app loads', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('link', { name: 'Mijn Recepten' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Recepten' })).toBeVisible();
});

test('shows a not found page for an unknown route', async ({ page }) => {
  await page.goto('/bestaat-niet');
  await expect(
    page.getByRole('heading', { name: 'Pagina niet gevonden' }),
  ).toBeVisible();
});

test.describe('without being signed in', () => {
  // lege sessie: deze tests gebruiken de opgeslagen login niet
  test.use({ storageState: { cookies: [], origins: [] } });

  test('redirects to the login page', async ({ page }) => {
    await page.goto('/meal-plans');
    await expect(page).toHaveURL('/login?redirect=/meal-plans');
  });

  test('shows an error with a wrong password', async ({ page }) => {
    await page.goto('/login');
    await page
      .getByPlaceholder('jouw@email.com')
      .fill('jonas.peeters@example.com');
    await page.getByPlaceholder('wachtwoord').fill('foutwachtwoord');
    await page.getByRole('button', { name: 'Aanmelden' }).click();

    await expect(page.getByRole('alert')).toBeVisible();
    await expect(page).toHaveURL('/login');
  });

  test('validates the register form', async ({ page }) => {
    await page.goto('/register');
    await page.getByPlaceholder('Jouw naam').fill('Test');
    await page.getByPlaceholder('jouw@email.com').fill('geen-email');
    await page.getByLabel('Wachtwoord', { exact: true }).fill('12345678');
    await page.getByLabel('Bevestig wachtwoord').fill('87654321');
    await page.getByRole('button', { name: 'Registreren' }).click();

    await expect(page.getByText('Ongeldig e-mailadres')).toBeVisible();
    await expect(page.getByText('Wachtwoorden komen niet overeen')).toBeVisible();
  });
});
