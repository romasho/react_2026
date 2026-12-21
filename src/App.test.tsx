import { render, screen, act } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createMemoryHistory, createRouter, RouterProvider } from '@tanstack/react-router';
import { routeTree } from './routeTree.gen';
import { validateSearch } from './characters';

function response(page: string, name = 'Rick') {
  return Response.json({
    info: { pages: 42 },
    results: [
      {
        id: 1,
        name: name + ' ' + page,
        image: '/rick.png',
        status: 'Alive',
        species: 'Human',
        gender: 'Male',
        location: { name: 'Earth' },
      },
    ],
  });
}
function setup(
  path = '/',
  fetcher = vi.fn((url: URL) =>
    Promise.resolve(
      response(url.searchParams.get('page') ?? '', url.searchParams.get('name') ?? 'Rick'),
    ),
  ),
) {
  vi.stubGlobal('scrollTo', vi.fn());
  vi.stubGlobal('fetch', fetcher);
  const history = createMemoryHistory({ initialEntries: [path] });
  const router = createRouter({ routeTree, history });
  render(<RouterProvider router={router} />);
  return { router, history, fetcher, user: userEvent.setup() };
}
afterEach(() => {
  vi.unstubAllGlobals();
});

it.each([0, -1, 'abc', 1.5])('defaults invalid page %s to one', (page) => {
  expect(validateSearch({ page }).page).toBe(1);
});
it('loads the URL, preserves search and resets page for a new name', async () => {
  const { user, history, fetcher } = setup('/?page=2&search=rick');
  await screen.findByText('rick 2');
  expect(screen.getByText('Earth')).toBeVisible();
  expect(fetcher.mock.calls[0]?.[0].search).toBe('?page=2&name=rick');
  await user.click(screen.getByRole('link', { name: 'Next page' }));
  await screen.findByText('rick 3');
  expect(history.location.href).toBe('/?page=3&search=rick');
  expect(screen.getByRole('link', { name: 'Page 3' })).toHaveAttribute('aria-current', 'page');
  await user.click(screen.getByRole('link', { name: 'Page 42' }));
  await screen.findByText('rick 42');
  expect(screen.getByRole('button', { name: 'Next page' })).toBeDisabled();
  act(() => history.back());
  await screen.findByText('rick 3');
  act(() => history.forward());
  await screen.findByText('rick 42');
  const input = screen.getByRole('searchbox');
  await user.clear(input);
  await user.type(input, 'Morty{Enter}');
  await screen.findByText('Morty 1');
  expect(history.location.href).toBe('/?page=1&search=Morty');
  expect(screen.getByRole('button', { name: 'Previous page' })).toBeDisabled();
});
it('offers recovery for an empty page', async () => {
  setup('/?page=99999', vi.fn().mockResolvedValue(new Response(null, { status: 404 })));
  await screen.findByText(/No characters found/u);
  expect(screen.getByRole('link', { name: 'First page' })).toHaveAttribute('href', '/?page=1');
  expect(screen.queryByLabelText('Pagination')).toBeNull();
});
it('retries a failed request', async () => {
  const { user } = setup(
    '/',
    vi
      .fn()
      .mockResolvedValue(response('1'))
      .mockResolvedValueOnce(new Response(null, { status: 500 })),
  );
  await screen.findByRole('alert');
  await user.click(screen.getByText('Retry'));
  await screen.findByText('Rick 1');
});
it('ignores a late response after navigation', async () => {
  let finish!: (value: Response) => void;
  const pending = new Promise<Response>((resolve) => {
    finish = resolve;
  });
  const { router } = setup(
    '/',
    vi.fn().mockResolvedValue(response('2')).mockReturnValueOnce(pending),
  );
  await screen.findByText(/Loading characters/u);
  await act(async () => {
    await router.navigate({ to: '/', search: { page: 2 } });
  });
  await screen.findByText('Rick 2');
  await act(async () => {
    finish(response('1'));
    await pending;
  });
  expect(screen.queryByText('Rick 1')).toBeNull();
});
