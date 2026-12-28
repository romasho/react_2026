import type { Middleware } from '@reduxjs/toolkit';
import type { CartState } from './cartSlice';

export const CART_STORAGE_KEY = 'cart';

export const cartMiddleware: Middleware<unknown, { cart: CartState }> =
  ({ getState }) =>
  (next) =>
  (action) => {
    const previousCart = getState().cart;
    const result = next(action);
    const cart = getState().cart;

    if (cart !== previousCart) {
      try {
        localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
      } catch (error) {
        console.warn('Failed to save cart to localStorage', error);
      }
    }

    return result;
  };
