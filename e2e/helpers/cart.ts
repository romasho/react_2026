import { expect, type Locator, type Page } from '@playwright/test';

export async function openCart(page: Page): Promise<Locator> {
  await page
    .getByRole('banner')
    .getByRole('button', { name: /^Cart \d+$/u })
    .click();
  const drawer = page.getByRole('dialog', { name: 'Your cart' });
  await expect(drawer).toBeVisible();
  return drawer;
}

export async function expectCartSummary(
  drawer: Locator,
  quantity: number,
  total: string,
): Promise<void> {
  const summary = drawer.getByRole('region', { name: 'Cart summary' });
  await expect(summary.getByText(`Available items: ${quantity}`, { exact: true })).toBeVisible();
  await expect(summary.getByText(`Total: ${total}`, { exact: true })).toBeVisible();
}
