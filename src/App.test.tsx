import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Provider } from 'react-redux';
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
      <App />
    </Provider>,
  );
  const button = screen.getByRole('button', { name: 'Cart 3' });
  expect(screen.queryByRole('dialog', { hidden: true })).not.toBeInTheDocument();
  await user.click(button);
  const drawer = screen.getByRole('dialog', { name: 'Your cart' });
  expect(drawer).toHaveTextContent('Journal × 2');
  expect(drawer).toHaveTextContent('Product #99 × 1 — Unavailable');
  await user.click(screen.getByRole('button', { name: 'Close cart' }));
  expect(drawer).not.toBeInTheDocument();
  await user.click(button);
  expect(screen.getByRole('dialog')).toHaveTextContent('Journal × 2');
});

async function openDrawer(store: ReturnType<typeof setupStore>) {
  const user = userEvent.setup();
  render(
    <Provider store={store}>
      <App />
    </Provider>,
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

it('closes the cart with Escape', async () => {
  const user = await openDrawer(setupStore());
  expect(screen.getByRole('button', { name: 'Close cart' })).toHaveFocus();
  await user.keyboard('{Escape}');
  expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
});
