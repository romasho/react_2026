import { expect, test } from '@playwright/test';

test('keeps the selected dark theme after reload on a light system', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'light' });
  await page.goto('/');
  const toggle = page.getByRole('switch', { name: 'Dark mode' });
  const body = page.locator('body');
  await expect(toggle).not.toBeChecked();
  await expect(body).toHaveCSS('color-scheme', 'light');
  const lightBackground = await body.evaluate(
    (element) => getComputedStyle(element).backgroundColor,
  );

  await toggle.click();
  await expect(toggle).toBeChecked();
  await expect(body).toHaveCSS('color-scheme', 'dark');
  await expect(body).not.toHaveCSS('background-color', lightBackground);
  const darkBackground = await body.evaluate(
    (element) => getComputedStyle(element).backgroundColor,
  );

  await page.reload();
  await expect(toggle).toBeChecked();
  await expect(body).toHaveCSS('color-scheme', 'dark');
  await expect(body).toHaveCSS('background-color', darkBackground);
});
