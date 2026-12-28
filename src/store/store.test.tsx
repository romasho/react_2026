import { act, renderHook } from '@testing-library/react';
import { Provider } from 'react-redux';
import { vi } from 'vitest';
import { addItem, removeItem } from './cartSlice';
import { useAppDispatch, useAppSelector } from './hooks';
import { fetchProducts } from './productsSlice';
import { setupStore } from './store';

afterEach(() => {
  vi.unstubAllGlobals();
});

it('loads products through Redux and updates cart quantities through typed hooks', async () => {
  const store = setupStore();
  const product = {
    id: 1,
    title: 'Pad',
    description: 'A4',
    price: 8,
    category: 'Paper',
    image: 'pad.svg',
  };
  vi.stubGlobal('fetch', vi.fn().mockResolvedValue(Response.json([product])));
  const { result } = renderHook(
    () => ({
      dispatch: useAppDispatch(),
      product: useAppSelector((state) => state.products.entities[1]),
      quantity: useAppSelector((state) => state.cart.items[1]),
    }),
    { wrapper: ({ children }) => <Provider store={store}>{children}</Provider> },
  );

  await act(async () => {
    await result.current.dispatch(fetchProducts()).unwrap();
  });
  expect(result.current.product).toEqual(product);
  act(() => {
    result.current.dispatch(addItem(1));
    result.current.dispatch(addItem(1));
  });
  expect(result.current.quantity).toBe(2);
  act(() => {
    result.current.dispatch(removeItem(1));
  });
  expect(result.current.quantity).toBeUndefined();
  expect(result.current.product).toEqual(product);
});

it('reports HTTP failures through the products slice', async () => {
  const store = setupStore();
  vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response(null, { status: 503 })));
  await store.dispatch(fetchProducts());
  expect(store.getState().products.error).toBe('Failed to load products (HTTP 503)');
});
