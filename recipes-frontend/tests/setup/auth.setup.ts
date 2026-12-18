import { test as setup, expect } from '@playwright/test';
import path from 'node:path';
import process from 'node:process';

const authFile = path.join(process.cwd(), 'playwright/.auth/user.json');

// eenmaal aanmelden met een gebruiker uit de seed van de back-end en de sessie bewaren
setup('authenticate', async ({ page }) => {
  await page.goto('/login');
  await page.getByPlaceholder('jouw@email.com').fill('jonas.peeters@example.com');
  await page.getByPlaceholder('wachtwoord').fill('12345678');
  await page.getByRole('button', { name: 'Aanmelden' }).click();

  // '/' stuurt door naar /recipes
  await page.waitForURL('/recipes');
  await expect(page.getByTestId('user-name')).toBeVisible();

  await page.context().storageState({ path: authFile });
});
