import { test, expect } from '@playwright/test';

test.describe('as a normal user', () => {
  // opgeslagen sessie = jonas.peeters (rol user)
  test('does not see the users page', async ({ page }) => {
    await page.goto('/recipes');
    await expect(page.getByTestId('user-name')).toBeVisible();
    await expect(page.getByRole('link', { name: 'Gebruikers' })).toHaveCount(0);

    await page.goto('/users');
    await expect(page).toHaveURL('/recipes');
  });
});

test.describe('as an admin', () => {
  // lege sessie: aanmelden als sofie.willems (rol admin) uit de seed
  test.use({ storageState: { cookies: [], origins: [] } });

  test.beforeEach(async ({ page }) => {
    await page.goto('/login');
    await page
      .getByPlaceholder('jouw@email.com')
      .fill('sofie.willems@example.com');
    await page.getByPlaceholder('wachtwoord').fill('12345678');
    await page.getByRole('button', { name: 'Aanmelden' }).click();
    await page.waitForURL('/recipes');
  });

  test('sees all users and cannot delete themself', async ({ page }) => {
    await page.getByRole('link', { name: 'Gebruikers' }).click();
    await expect(page).toHaveURL('/users');

    const users = page.getByTestId('user');
    await expect(users.filter({ hasText: 'jonas.peeters@example.com' })).toBeVisible();

    const me = users.filter({ hasText: 'sofie.willems@example.com' });
    await expect(me).toContainText('jij');
    await expect(me.getByRole('button')).toHaveCount(0);
  });

  test('deletes a user after confirming', async ({ page }) => {
    // DELETE gemockt: de seedgebruiker blijft bestaan voor de andere testen
    let deleted = false;
    await page.route('**/api/users/3', (route) => {
      if (route.request().method() !== 'DELETE') {
        return route.continue();
      }
      deleted = true;
      return route.fulfill({ status: 204 });
    });

    await page.goto('/users');
    page.once('dialog', (dialog) => dialog.accept());
    await page.getByRole('button', { name: 'Verwijder Emma Claes' }).click();

    await expect(page.getByText('Gebruiker verwijderd')).toBeVisible();
    expect(deleted).toBe(true);
  });
});
