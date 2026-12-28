import type { Locator, Page } from '@playwright/test';

export function getProductCard(page: Page, title: string): Locator {
  return page
    .getByRole('main')
    .getByRole('listitem')
    .filter({
      has: page.getByRole('heading', { name: title, exact: true }),
    });
}

export async function addToCart(page: Page, title: string): Promise<void> {
  await getProductCard(page, title).getByRole('button', { name: 'Add to cart' }).click();
}
