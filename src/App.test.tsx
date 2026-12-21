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
  const router = createRouter({ routeTree, history, notFoundMode: 'root' });
  render(<RouterProvider router={router} />);
  return { router, history, fetcher, user: userEvent.setup() };
}
afterEach(() => {
  vi.unstubAllGlobals();
});

it('shows a 404 for an unknown path and links back home', async () => {
  const { user, history } = setup('/unknown/path');
  expect(await screen.findByRole('heading', { name: '404 — Page not found' })).toBeVisible();
  await user.click(screen.getByRole('link', { name: 'Back to home' }));
  await screen.findByRole('searchbox');
  expect(history.location.pathname).toBe('/');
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

it('keeps the list visible while loading details and aborts on close', async () => {
  let signal: AbortSignal | undefined;
  const { user, history } = setup(
    '/?page=2',
    vi.fn((url: URL, init?: RequestInit) => {
      if (url instanceof URL) return Promise.resolve(response('2'));
      signal = init?.signal ?? undefined;
      return new Promise<Response>((_, reject) => {
        signal?.addEventListener('abort', () => reject(new DOMException('Aborted', 'AbortError')));
      });
    }),
  );
  await user.click(await screen.findByText('Rick 2'));
  await screen.findByText('Loading character…');
  expect(screen.getByText('Rick 2')).toBeVisible();
  expect(history.location.href).toBe('/1?page=2');
  await user.click(screen.getByText('Close details'));
  expect(signal?.aborted).toBe(true);
  expect(history.location.href).toBe('/?page=2');
});

it('shows the global 404 for /abc without fetching characters', async () => {
  const fetcher = vi.fn();
  setup('/abc', fetcher);
  expect(await screen.findByRole('heading', { name: '404 — Page not found' })).toBeVisible();
  expect(fetcher).not.toHaveBeenCalled();
});

it('keeps the list visible without retry when character details return 404', async () => {
  const fetcher = vi
    .fn<(url: URL) => Promise<Response>>()
    .mockResolvedValueOnce(response('1'))
    .mockResolvedValueOnce(new Response(null, { status: 404 }));
  setup('/999', fetcher);
  expect(await screen.findByText('Character not found.')).toBeVisible();
  expect(await screen.findByText('Rick 1')).toBeVisible();
  expect(screen.queryByText('Retry')).toBeNull();
  expect(fetcher).toHaveBeenCalledTimes(2);
});

it('retries failed details without reloading the list', async () => {
  const list = await response('1').json();
  const fetcher = vi
    .fn<(url: URL) => Promise<Response>>()
    .mockResolvedValueOnce(Response.json(list))
    .mockResolvedValueOnce(new Response(null, { status: 500 }))
    .mockResolvedValueOnce(
      Response.json({
        ...list.results[0],
        type: '',
        origin: { name: 'Mars' },
        episode: [],
        created: '',
      }),
    );
  const { user } = setup('/', fetcher);
  await user.click(await screen.findByText('Rick 1'));
  await screen.findByText('Server error. Could not load character.');
  expect(screen.getByText('Rick 1')).toBeVisible();
  await user.click(screen.getByText('Retry'));
  await screen.findByText('Origin: Mars');
  expect(fetcher).toHaveBeenCalledTimes(3);
});
