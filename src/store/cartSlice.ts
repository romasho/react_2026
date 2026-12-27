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
    changeQuantity(state, action: PayloadAction<{ productId: number; quantity: number }>) {
      const { productId, quantity } = action.payload;
      if (!Number.isInteger(quantity) || !Object.hasOwn(state.items, productId)) {
        return;
      }

      if (quantity <= 0) {
        delete state.items[productId];
        return;
      }

      state.items[productId] = quantity;
    },
  },
});

export const { addItem, removeItem, changeQuantity } = cartSlice.actions;
export default cartSlice.reducer;
