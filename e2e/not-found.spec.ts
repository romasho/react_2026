import { expect, test } from '@playwright/test';

test('an unknown path shows a 404 and links back home', async ({ page }) => {
  await page.route('https://rickandmortyapi.com/api/character**', (route) =>
    route.fulfill({ json: { info: { pages: 0 }, results: [] } }),
  );

  await page.goto('/unknown/path');
  await expect(page.getByRole('heading', { name: '404 — Page not found' })).toBeVisible();

  await page.getByRole('link', { name: 'Back to home' }).click();
  await expect(page).toHaveURL('/');
  await expect(page.getByRole('heading', { name: 'Characters' })).toBeVisible();
});
