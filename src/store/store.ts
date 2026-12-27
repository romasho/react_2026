import { configureStore } from '@reduxjs/toolkit';
import cart, { type CartState } from './cartSlice';
import { loadCart } from './cartStorage';
import { cartMiddleware } from './cartMiddleware';
import products from './productsSlice';

export function setupStore(preloadedState?: { cart: CartState }) {
  return configureStore({
    reducer: { products, cart },
    preloadedState,
    middleware: (getDefaultMiddleware) => getDefaultMiddleware().concat(cartMiddleware),
  });
}

export const store = setupStore({ cart: loadCart() });

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
