import { expect, test } from '@playwright/test';

test('opening and closing character details preserves the page and search', async ({ page }) => {
  const endpoint = 'https://rickandmortyapi.com/api/character';
  const character = {
    id: 1,
    name: 'Rick Sanchez',
    image: '/rick.png',
    status: 'Alive',
    gender: 'Male',
    species: 'Human',
    location: { name: 'Citadel of Ricks' },
  };

  await page.route(`${endpoint}?page=2&name=rick`, (route) =>
    route.fulfill({ json: { info: { pages: 3 }, results: [character] } }),
  );
  await page.route(`${endpoint}/1`, (route) =>
    route.fulfill({
      json: {
        ...character,
        type: '',
        origin: { name: 'Earth (C-137)' },
        episode: ['https://rickandmortyapi.com/api/episode/1'],
        created: '2017-11-04T18:48:46.250Z',
      },
    }),
  );

  const listUrl = '/?page=2&search=rick';
  const card = page.getByRole('link', { name: character.name, exact: true });
  const details = page.getByRole('complementary');

  await page.goto(listUrl);
  await card.click();
  await expect(page).toHaveURL('/1?page=2&search=rick');
  await expect(details.getByRole('heading', { name: character.name })).toBeVisible();
  await expect(details.getByText('Origin: Earth (C-137)')).toBeVisible();
  await expect(details.getByText('Episodes: 1', { exact: true })).toBeVisible();
  await expect(card).toBeVisible();

  await details.getByRole('link', { name: 'Close details' }).click();
  await expect(page).toHaveURL(listUrl);
  await expect(details).toHaveCount(0);
  await expect(card).toBeVisible();
});
