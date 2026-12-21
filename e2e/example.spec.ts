import { test, expect } from '@playwright/test';

test('navigation and browser history preserve the header', async ({ page }) => {
  await page.route('https://rickandmortyapi.com/**', (route) =>
    route.fulfill({ json: { info: { pages: 0 }, results: [] } }),
  );
  await page.goto('/');
  const home = page.getByRole('heading', { name: 'Characters' });
  const about = page.getByRole('heading', { name: 'About' });
  await expect(home).toBeVisible();
  const header = page.getByRole('banner');
  await header.evaluate((element) => {
    if (element instanceof HTMLElement) element.dataset.testMarker = 'original';
  });
  await page.getByRole('link', { name: 'About' }).click();
  await expect(page).toHaveURL('/about');
  await expect(about).toBeVisible();
  await expect(header).toHaveAttribute('data-test-marker', 'original');
  await page.goBack();
  await expect(home).toBeVisible();
  await page.goForward();
  await expect(about).toBeVisible();
  await page.getByRole('link', { name: 'Home' }).click();
  await expect(page).toHaveURL('/');
  await expect(home).toBeVisible();
  await expect(header).toHaveAttribute('data-test-marker', 'original');
});

test('About opens directly', async ({ page }) => {
  await page.goto('/about');
  await expect(page.getByRole('heading', { name: 'About' })).toBeVisible();
  await expect(page.getByRole('link', { name: 'Home' })).toBeVisible();
});
