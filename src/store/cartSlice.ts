import { createSlice, type PayloadAction } from '@reduxjs/toolkit';

export interface CartState {
  items: Record<number, number>;
}

export const initialState: CartState = {
  items: {},
};

const cartSlice = createSlice({
  name: 'cart',
  initialState,
  reducers: {
    addItem(state, action: PayloadAction<number>) {
      const productId = action.payload;
      state.items[productId] = (state.items[productId] ?? 0) + 1;
    },
    removeItem(state, action: PayloadAction<number>) {
      delete state.items[action.payload];
    },
  },
});

export const { addItem, removeItem } = cartSlice.actions;
export default cartSlice.reducer;
