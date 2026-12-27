import { vi } from 'vitest';
import { CART_STORAGE_KEY } from './cartMiddleware';
import { addItem, changeQuantity, removeItem } from './cartSlice';
import { fetchProducts } from './productsSlice';
import { setupStore } from './store';

afterEach(() => {
  vi.restoreAllMocks();
});

it('writes the updated cart only when its reference changes', () => {
  const write = vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {});
  const store = setupStore();
  store.dispatch(addItem(5));
  store.dispatch(changeQuantity({ productId: 5, quantity: 1 }));
  store.dispatch(fetchProducts.pending('load'));
  expect(write).toHaveBeenCalledTimes(1);
  expect(write).toHaveBeenCalledWith(CART_STORAGE_KEY, JSON.stringify({ items: { 5: 1 } }));

  store.dispatch(removeItem(5));
  expect(write).toHaveBeenLastCalledWith(CART_STORAGE_KEY, JSON.stringify({ items: {} }));
});

it('preserves the dispatch result and cart when storage fails', () => {
  const error = new DOMException('Storage full', 'QuotaExceededError');
  vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
    throw error;
  });
  const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
  const store = setupStore();
  const action = addItem(5);
  expect(store.dispatch(action)).toBe(action);
  expect(store.getState().cart.items).toEqual({ 5: 1 });
  expect(warn).toHaveBeenCalledWith(expect.any(String), error);
});
