import { act, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Provider } from 'react-redux';
import { MemoryRouter } from 'react-router';
import { ThemeProvider } from '../context/ThemeProvider';
import products from '../../public/products.json';
import { App } from '../App';
import { fetchProducts } from '../store/productsSlice';
import { setupStore } from '../store/store';
import { ProductCard } from './ProductCard';

it('shows loading, failure and an empty catalog after retry', () => {
  const store = setupStore();
  store.dispatch(fetchProducts.pending('load'));
  render(
    <Provider store={store}>
      <MemoryRouter>
        <App />
      </MemoryRouter>
    </Provider>,
    { wrapper: ThemeProvider },
  );
  const catalog = within(screen.getByRole('main'));
  expect(catalog.getByRole('status')).toHaveTextContent('Loading products');
  act(() => {
    store.dispatch(fetchProducts.rejected(new Error('Offline'), 'load'));
  });
  expect(catalog.getByRole('alert')).toHaveTextContent('Offline');
  act(() => {
    store.dispatch(fetchProducts.pending('retry'));
    store.dispatch(fetchProducts.fulfilled([], 'retry'));
  });
  expect(catalog.getByText('No products available.')).toBeVisible();
});

it('renders products in catalog order using their IDs', () => {
  const store = setupStore();
  store.dispatch(fetchProducts.fulfilled([products[1], products[0]], 'load'));
  render(
    <Provider store={store}>
      <MemoryRouter>
        <App />
      </MemoryRouter>
    </Provider>,
    { wrapper: ThemeProvider },
  );
  const cards = within(screen.getByRole('list', { name: 'Products' })).getAllByRole('listitem');
  expect(cards).toHaveLength(2);
  expect(within(cards[0]).getByRole('heading')).toHaveTextContent('Clay Sketchbook');
  expect(within(cards[0]).getByText('$18.00')).toBeVisible();
  expect(within(cards[1]).getByRole('img', { name: 'Moss Dot Journal' })).toHaveAttribute(
    'src',
    '/products/moss.svg',
  );
});

it('restores Add to cart after removing the last unit from a card', async () => {
  const user = userEvent.setup();
  const store = setupStore();
  const product = products[0];
  store.dispatch(fetchProducts.fulfilled([product], 'load'));
  render(
    <Provider store={store}>
      <MemoryRouter>
        <App />
      </MemoryRouter>
    </Provider>,
    { wrapper: ThemeProvider },
  );
  const catalog = within(screen.getByRole('main'));
  await user.click(catalog.getByRole('button', { name: 'Add to cart' }));
  expect(catalog.getByRole('textbox', { name: 'Quantity' })).toHaveValue('1');
  await user.click(catalog.getByRole('button', { name: 'Decrease quantity' }));
  expect(store.getState().cart.items).toEqual({});
  expect(catalog.getByRole('button', { name: 'Add to cart' })).toBeVisible();
  expect(catalog.queryByRole('textbox')).not.toBeInTheDocument();
});

it('omits a card when its product is missing', () => {
  render(
    <Provider store={setupStore()}>
      <ProductCard productId={99} />
    </Provider>,
  );
  expect(screen.queryByRole('listitem')).not.toBeInTheDocument();
});
