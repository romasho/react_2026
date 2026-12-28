import { expect, test } from '@playwright/test';

test('shows a catalog error and stops loading after HTTP 500', async ({ page }) => {
  await page.route('**/products.json', (route) => route.fulfill({ status: 500 }));
  await page.goto('/');
  const catalog = page.getByRole('main');
  await expect(catalog.getByRole('alert')).toHaveText('Failed to load products (HTTP 500)');
  await expect(catalog.getByRole('status')).toBeHidden();
});
