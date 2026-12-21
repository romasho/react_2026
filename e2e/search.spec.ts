import { expect, test } from '@playwright/test';

test('search resets the page and preserves filtered results after reload', async ({ page }) => {
  const common = {
    status: 'Alive',
    gender: 'Male',
    species: 'Human',
    location: { name: 'Earth' },
  };
  const characters = [
    { ...common, id: 1, name: 'Rick Sanchez', image: '/rick.png' },
    { ...common, id: 2, name: 'Morty Smith', image: '/morty.png' },
  ];

  await page.route('https://rickandmortyapi.com/api/character?*', (route) => {
    const params = new URL(route.request().url()).searchParams;
    const query = (params.get('name') ?? '').toLowerCase();
    const results = characters.filter(({ name }) => name.toLowerCase().includes(query));
    return route.fulfill({ json: { info: { pages: 3 }, results } });
  });

  const input = page.getByRole('searchbox', { name: 'Character name' });
  const rick = page.getByRole('link', { name: 'Rick Sanchez', exact: true });
  const morty = page.getByRole('link', { name: 'Morty Smith', exact: true });

  async function expectMortyResults() {
    await expect(page).toHaveURL('/?page=1&search=Morty');
    await expect(input).toHaveValue('Morty');
    await expect(morty).toBeVisible();
    await expect(rick).toHaveCount(0);
  }

  await page.goto('/?page=2');
  await expect(page).toHaveURL('/?page=2');
  await expect(input).toHaveValue('');
  await expect(rick).toBeVisible();
  await expect(morty).toBeVisible();

  await input.fill('Morty');
  await page.getByRole('button', { name: 'Search', exact: true }).click();
  await expectMortyResults();

  await page.reload();
  await expectMortyResults();
});
