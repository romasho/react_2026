import products from '../../public/products.json';
import cartReducer, {
  addItem,
  type CartState,
  changeQuantity,
  selectAvailableCartQuantity,
  selectCartItems,
  selectCartTotalPrice,
  selectCartTotalQuantity,
} from './cartSlice';
import { fetchProducts } from './productsSlice';
import { setupStore } from './store';

describe('selectAvailableCartQuantity', () => {
  it.each<CartState & { scenario: string; expected: number }>([
    { scenario: 'empty cart', items: {}, expected: 0 },
    { scenario: 'available products', items: { 1: 2, 2: 3 }, expected: 5 },
    { scenario: 'mixed cart', items: { 1: 2, 2: 3, 99: 4 }, expected: 5 },
    { scenario: 'only unavailable products', items: { 99: 4 }, expected: 0 },
  ])('returns $expected for $scenario', ({ items, expected }) => {
    const store = setupStore({ cart: { items } });
    store.dispatch(fetchProducts.fulfilled(products, 'load'));
    expect(selectAvailableCartQuantity(store.getState())).toBe(expected);
  });
});

describe('selectCartTotalPrice', () => {
  it('returns zero for an empty cart', () => {
    expect(selectCartTotalPrice(setupStore().getState())).toBe(0);
  });

  it('sums product prices multiplied by quantities and ignores unavailable products', () => {
    const store = setupStore();
    const journal = {
      id: 1,
      title: 'Moss Dot Journal',
      price: 14.5,
      description: 'A5 journal',
      category: 'Notebooks',
      image: 'products/moss.svg',
    };
    const sketchbook = { ...journal, id: 2, title: 'Clay Sketchbook', price: 18 };
    store.dispatch(fetchProducts.fulfilled([journal, sketchbook], 'load'));
    for (const id of [1, 1, 2, 2, 2]) {
      store.dispatch(addItem(id));
    }
    expect(selectCartTotalPrice(store.getState())).toBe(83);

    store.dispatch(addItem(99));
    expect(selectCartTotalPrice(store.getState())).toBe(83);
  });
});

describe('selectCartItems', () => {
  it('skips missing products without changing the stored total', () => {
    const store = setupStore();
    const product = {
      id: 5,
      title: 'Pad',
      price: 8,
      description: 'A4',
      category: 'Paper',
      image: 'pad.svg',
    };
    store.dispatch(addItem(5));
    store.dispatch(addItem(5));
    store.dispatch(addItem(8));
    expect(selectCartItems(store.getState())).toEqual([]);

    store.dispatch(fetchProducts.fulfilled([product], 'load'));
    const items = selectCartItems(store.getState());
    expect(items).toEqual([{ product, quantity: 2 }]);
    expect(items[0]?.product).toBe(product);
    expect(selectCartTotalQuantity(store.getState())).toBe(3);

    store.dispatch(fetchProducts.pending('refresh'));
    expect(selectCartItems(store.getState())).toBe(items);
  });
});

it('keeps the cart unchanged when adding an item already at the limit', () => {
  const state = { items: { 5: 999 } };
  expect(cartReducer(state, addItem(5))).toBe(state);
});

describe('changeQuantity', () => {
  it.each([
    { productId: 5, quantity: 1500, expected: { 5: 999 } },
    { productId: 5, quantity: 999, expected: { 5: 999 } },
    { productId: 5, quantity: 1000.5, expected: { 5: 3 } },
    { productId: 5, quantity: 10, expected: { 5: 10 } },
    { productId: 5, quantity: 0, expected: {} },
    { productId: 5, quantity: -2, expected: {} },
    { productId: 7, quantity: 4, expected: { 5: 3 } },
    { productId: 5, quantity: 1.5, expected: { 5: 3 } },
    { productId: 5, quantity: -0.5, expected: { 5: 3 } },
  ])('handles product $productId with quantity $quantity', ({ productId, quantity, expected }) => {
    const state = { items: { 5: 3 } };
    const next = cartReducer(state, changeQuantity({ productId, quantity }));

    expect(next.items).toStrictEqual(expected);
    expect(state.items).toStrictEqual({ 5: 3 });
  });
});
