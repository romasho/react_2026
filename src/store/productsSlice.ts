import { createEntityAdapter } from '@reduxjs/toolkit';
import type { Product } from '../types/product';

export const productsAdapter = createEntityAdapter<Product>();

export const initialState = productsAdapter.getInitialState<{
  isLoading: boolean;
  error: string | null;
}>({
  isLoading: false,
  error: null,
});
