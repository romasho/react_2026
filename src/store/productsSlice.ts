import { createAsyncThunk, createEntityAdapter, createSlice } from '@reduxjs/toolkit';
import type { Product } from '../types/product';
import type { RootState } from './store';

export const productsAdapter = createEntityAdapter<Product>();

export const {
  selectAll: selectAllProducts,
  selectIds: selectProductIds,
  selectById: selectProductById,
  selectEntities: selectProductEntities,
} = productsAdapter.getSelectors((state: RootState) => state.products);

export const fetchProducts = createAsyncThunk<Product[]>('products/fetchProducts', async () => {
  const response = await fetch(`${import.meta.env.BASE_URL}products.json`);
  if (!response.ok) {
    throw new Error(`Failed to load products (HTTP ${response.status})`);
  }

  return response.json();
});

export const initialState = productsAdapter.getInitialState<{
  isLoading: boolean;
  error: string | null;
}>({
  isLoading: false,
  error: null,
});

const productsSlice = createSlice({
  name: 'products',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchProducts.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchProducts.fulfilled, (state, action) => {
        state.isLoading = false;
        productsAdapter.setAll(state, action.payload);
      })
      .addCase(fetchProducts.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.error.message ?? 'Failed to load products';
      });
  },
});

export default productsSlice.reducer;
