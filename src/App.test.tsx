import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Provider } from 'react-redux';
import { MemoryRouter } from 'react-router';
import { ThemeProvider } from './context/ThemeProvider';
import products from '../public/products.json';
import { App } from './App';
import { setupStore } from './store/store';
import { fetchProducts } from './store/productsSlice';

it('unmounts the drawer without losing cart contents', async () => {
  const user = userEvent.setup();
  const store = setupStore({ cart: { items: { 1: 2, 99: 1 } } });
  const product = {
    id: 1,
    title: 'Journal',
    price: 12,
    description: 'A5',
    category: 'Paper',
    image: 'journal.svg',
  };
  store.dispatch(fetchProducts.fulfilled([product], 'load'));
  render(
    <Provider store={store}>
      <MemoryRouter>
        <App />
      </MemoryRouter>
    </Provider>,
    { wrapper: ThemeProvider },
  );
  const button = screen.getByRole('button', { name: 'Cart 3' });
  expect(screen.queryByRole('dialog', { hidden: true })).not.toBeInTheDocument();
  await user.click(button);
  const drawer = screen.getByRole('dialog', { name: 'Your cart' });
  expect(within(drawer).getByRole('listitem', { name: 'Journal' })).toHaveTextContent('$12.00 × 2');
  expect(drawer).toHaveTextContent('Product #99 × 1 — Unavailable');
  await user.click(screen.getByRole('button', { name: 'Close cart' }));
  expect(drawer).not.toBeInTheDocument();
  await user.click(button);
  expect(screen.getByRole('dialog')).toHaveTextContent('$12.00 × 2');
});

async function openDrawer(store: ReturnType<typeof setupStore>) {
  const user = userEvent.setup();
  render(
    <Provider store={store}>
      <MemoryRouter>
        <App />
      </MemoryRouter>
    </Provider>,
    { wrapper: ThemeProvider },
  );
  await user.click(screen.getByRole('button', { name: /^Cart /u }));
  return user;
}

it.each([0, 4])('totals available items with %i unavailable units', async (unavailable) => {
  const items: Record<number, number> = { 1: 2, 2: 3 };
  if (unavailable) items[99] = unavailable;
  const store = setupStore({ cart: { items } });
  store.dispatch(fetchProducts.fulfilled(products, 'load'));
  await openDrawer(store);
  const summary = screen.getByRole('region', { name: 'Cart summary' });
  expect(summary).toHaveTextContent('Available items: 5');
  expect(summary).toHaveTextContent('Total: $83.00');
});

it.each(['loading', 'error'])('hides unavailable and empty states during %s', async (phase) => {
  const store = setupStore({ cart: { items: { 99: 2 } } });
  store.dispatch(fetchProducts.pending('load'));
  if (phase === 'error') {
    store.dispatch(fetchProducts.rejected(new Error('Offline'), 'load'));
  }
  await openDrawer(store);
  expect(screen.getByRole('dialog')).toHaveTextContent(
    phase === 'loading' ? 'Loading products' : 'Offline',
  );
  expect(screen.queryByText(/Unavailable/u)).not.toBeInTheDocument();
  expect(screen.queryByRole('region', { name: 'Cart summary' })).not.toBeInTheDocument();
  expect(screen.queryByText(/Your cart is empty/u)).not.toBeInTheDocument();
});

it('shows an empty cart after loading an empty catalog', async () => {
  const store = setupStore();
  store.dispatch(fetchProducts.fulfilled([], 'load'));
  await openDrawer(store);
  expect(screen.getByText('Your cart is empty.')).toBeVisible();
  expect(screen.queryByRole('region', { name: 'Cart summary' })).not.toBeInTheDocument();
});

it('shows only unavailable products until the last one is removed', async () => {
  const store = setupStore({ cart: { items: { 99: 2 } } });
  store.dispatch(fetchProducts.fulfilled([], 'load'));
  const user = await openDrawer(store);
  expect(screen.getByText('Product #99 × 2 — Unavailable')).toBeVisible();
  const summary = screen.getByRole('region', { name: 'Cart summary' });
  expect(summary).toHaveTextContent('Available items: 0');
  expect(summary).toHaveTextContent('Total: $0.00');
  expect(screen.queryByText('Your cart is empty.')).not.toBeInTheDocument();
  await user.click(screen.getByRole('button', { name: 'Remove product #99' }));
  expect(screen.queryByRole('listitem')).not.toBeInTheDocument();
  expect(screen.queryByRole('region', { name: 'Cart summary' })).not.toBeInTheDocument();
  expect(screen.getByText('Your cart is empty.')).toBeVisible();
});

it('updates the line price and summary and removes all units at once', async () => {
  const store = setupStore({ cart: { items: { 1: 2 } } });
  store.dispatch(fetchProducts.fulfilled(products, 'load'));
  const user = await openDrawer(store);
  const drawer = within(screen.getByRole('dialog'));
  const row = within(drawer.getByRole('listitem', { name: 'Moss Dot Journal' }));
  await user.click(row.getByRole('button', { name: 'Increase quantity' }));
  expect(row.getByText('$14.50 × 3')).toBeVisible();
  expect(row.getByText('$43.50')).toBeVisible();
  const summary = drawer.getByRole('region', { name: 'Cart summary' });
  expect(summary).toHaveTextContent('Available items: 3');
  expect(summary).toHaveTextContent('Total: $43.50');
  await user.click(row.getByRole('button', { name: 'Remove Moss Dot Journal' }));
  expect(drawer.getByText('Your cart is empty.')).toBeVisible();
  expect(summary).not.toBeInTheDocument();
});

it('keeps the cart when navigating to product details and back', async () => {
  const user = userEvent.setup();
  const store = setupStore();
  store.dispatch(fetchProducts.fulfilled(products, 'load'));
  render(
    <Provider store={store}>
      <MemoryRouter>
        <App />
      </MemoryRouter>
    </Provider>,
    { wrapper: ThemeProvider },
  );
  const main = within(screen.getByRole('main'));
  const [first] = main.getAllByRole('listitem');
  await user.click(within(first).getByRole('button', { name: 'Add to cart' }));
  await user.click(main.getByRole('link', { name: 'Moss Dot Journal' }));
  expect(main.getByRole('heading', { name: 'Moss Dot Journal' })).toBeVisible();
  expect(main.getByRole('img', { name: 'Moss Dot Journal' })).toHaveAttribute(
    'src',
    '/products/moss.svg',
  );
  expect(main.getByText('Notebooks')).toBeVisible();
  expect(main.getByText(products[0].description)).toBeVisible();
  expect(main.getByText('$14.50')).toBeVisible();
  await user.click(screen.getByRole('button', { name: 'Cart 1' }));
  expect(screen.getByRole('dialog')).toHaveTextContent('Total: $14.50');
  await user.click(screen.getByRole('button', { name: 'Close cart' }));
  await user.click(main.getByRole('link', { name: 'Back to catalog' }));
  expect(main.getByRole('textbox', { name: 'Quantity' })).toHaveValue('1');
});

function renderDetails(id: string, store: ReturnType<typeof setupStore>) {
  render(
    <Provider store={store}>
      <MemoryRouter initialEntries={[`/products/${id}`]}>
        <App />
      </MemoryRouter>
    </Provider>,
    { wrapper: ThemeProvider },
  );
}

it.each(['abc', '1.5', '1e0', '-1', '0', '999'])('handles missing or invalid product %s', (id) => {
  const store = setupStore();
  store.dispatch(fetchProducts.fulfilled(products, 'load'));
  renderDetails(id, store);
  expect(screen.getByRole('heading', { name: 'Product not found' })).toBeVisible();
});

it.each(['loading', 'error'])('shows %s on a direct product link', (phase) => {
  const store = setupStore();
  store.dispatch(fetchProducts.pending('load'));
  if (phase === 'error') store.dispatch(fetchProducts.rejected(new Error('Offline'), 'load'));
  renderDetails('1', store);
  expect(screen.getByRole(phase === 'loading' ? 'status' : 'alert')).toHaveTextContent(
    phase === 'loading' ? 'Loading product…' : 'Offline',
  );
  expect(screen.queryByText('Product not found')).not.toBeInTheDocument();
});

it('keeps the cart open when ArrowDown is pressed', async () => {
  const user = await openDrawer(setupStore());
  await user.keyboard('{ArrowDown}');
  expect(screen.getByRole('dialog', { name: 'Your cart' })).toBeVisible();
});

it('closes the cart with Escape', async () => {
  const user = await openDrawer(setupStore());
  expect(screen.getByRole('button', { name: 'Close cart' })).toHaveFocus();
  await user.keyboard('{Escape}');
  expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
});
