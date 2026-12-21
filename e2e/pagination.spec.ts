import { test, expect } from '@playwright/test';
test('direct link, paging, reload and history keep the search', async ({ page }) => {
  await page.route('https://rickandmortyapi.com/**', (route) => {
    const params = new URL(route.request().url()).searchParams;
    return route.fulfill({
      json: {
        info: { pages: 42 },
        results: [
          {
            id: 1,
            name: params.get('name') + ' ' + params.get('page'),
            image: '/rick.png',
            status: 'Alive',
            gender: 'Male',
            species: 'Human',
            location: { name: 'Earth' },
          },
        ],
      },
    });
  });
  await page.goto('/?page=2&search=rick');
  await expect(page.getByText('rick 2')).toBeVisible();
  await page.getByRole('link', { name: 'Next page' }).click();
  await expect(page).toHaveURL('/?page=3&search=rick');
  await page.reload();
  await expect(page.getByText('rick 3')).toBeVisible();
  await page.goBack();
  await expect(page.getByText('rick 2')).toBeVisible();
  await page.goForward();
  await expect(page.getByText('rick 3')).toBeVisible();
});
