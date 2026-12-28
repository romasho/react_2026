import { expect, test } from '@playwright/test';
import { expectCartSummary, openCart } from './helpers/cart';
import { addToCart, getProductCard } from './helpers/catalog';

const title = 'Moss Dot Journal';

test('adds a journal to an empty cart and shows its total', async ({ page }) => {
  await page.goto('/');
  const cartButton = page.getByRole('banner').getByRole('button', { name: /^Cart /u });
  await expect(cartButton).toHaveAccessibleName('Cart 0');

  await addToCart(page, title);
  await expect(cartButton).toHaveAccessibleName('Cart 1');
  const drawer = await openCart(page);
  await expect(drawer.getByRole('listitem', { name: title, exact: true })).toBeVisible();
  await expectCartSummary(drawer, 1, '$14.50');
});

test('recalculates the total after button clicks and manual quantity entry', async ({ page }) => {
  await page.goto('/');
  await addToCart(page, title);
  const drawer = await openCart(page);
  const row = drawer.getByRole('listitem', { name: title });
  const input = row.getByRole('textbox', { name: 'Quantity' });
  await expect(input).toHaveValue('1');
  await expectCartSummary(drawer, 1, '$14.50');

  await row.getByRole('button', { name: 'Increase quantity' }).click();
  await expect(input).toHaveValue('2');
  await expectCartSummary(drawer, 2, '$29.00');

  await input.fill('5');
  await input.press('Enter');
  await expect(input).toHaveValue('5');
  await expectCartSummary(drawer, 5, '$72.50');

  await row.getByRole('button', { name: 'Decrease quantity' }).click();
  await expect(input).toHaveValue('4');
  await expectCartSummary(drawer, 4, '$58.00');
});

test('removing the last product resets the cart and catalog card', async ({ page }) => {
  await page.goto('/');
  await addToCart(page, title);
  const drawer = await openCart(page);
  await drawer.getByRole('button', { name: `Remove ${title}` }).click();
  await expect(drawer.getByText('Your cart is empty.', { exact: true })).toBeVisible();
  await expect(drawer.getByRole('region', { name: 'Cart summary' })).toHaveCount(0);
  await drawer.getByRole('button', { name: 'Close cart' }).click();
  await expect(drawer).toBeHidden();
  await expect(page.getByRole('button', { name: 'Cart 0', exact: true })).toBeVisible();
  await expect(
    getProductCard(page, title).getByRole('button', { name: 'Add to cart' }),
  ).toBeVisible();
});
