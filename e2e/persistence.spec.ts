import { expect, test } from '@playwright/test';
import { expectCartSummary, openCart } from './helpers/cart';
import { addToCart, getProductCard } from './helpers/catalog';

const journal = 'Moss Dot Journal';

test('keeps the journal in the cart while visiting another product', async ({ page }) => {
  await page.goto('/');
  await addToCart(page, journal);
  await page.getByRole('link', { name: 'Clay Sketchbook' }).click();
  await expect(page).toHaveURL('/products/2');
  await expect(page.getByRole('heading', { name: 'Clay Sketchbook' })).toBeVisible();

  const drawer = await openCart(page);
  await expect(drawer.getByRole('listitem', { name: journal })).toBeVisible();
  await expectCartSummary(drawer, 1, '$14.50');
  await drawer.getByRole('button', { name: 'Close cart' }).click();
  await page.getByRole('link', { name: 'Back to catalog' }).click();
  await expect(page).toHaveURL('/');
  await expect(
    getProductCard(page, journal).getByRole('textbox', { name: 'Quantity' }),
  ).toHaveValue('1');
});

test('restores the saved quantity and total after reload', async ({ page }) => {
  await page.goto('/');
  await addToCart(page, journal);
  const input = getProductCard(page, journal).getByRole('textbox', { name: 'Quantity' });
  await input.fill('3');
  await input.press('Enter');
  const counter = page.getByRole('button', { name: 'Cart 3', exact: true });
  await expect(counter).toBeVisible();
  await page.reload();
  await expect(counter).toBeVisible();
  const drawer = await openCart(page);
  const row = drawer.getByRole('listitem', { name: journal });
  await expect(row.getByRole('textbox', { name: 'Quantity' })).toHaveValue('3');
  await expectCartSummary(drawer, 3, '$43.50');
});
