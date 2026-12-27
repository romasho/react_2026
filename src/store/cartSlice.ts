import { createSelector, createSlice, type PayloadAction } from '@reduxjs/toolkit';
import { MAX_QUANTITY } from '../constants/cart';
import type { Product } from '../types/product';
import { selectProductEntities } from './productsSlice';
import type { RootState } from './store';

export interface CartItem {
  product: Product;
  quantity: number;
}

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
      state.items[productId] = Math.min((state.items[productId] ?? 0) + 1, MAX_QUANTITY);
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

      state.items[productId] = Math.min(quantity, MAX_QUANTITY);
    },
  },
});

export function selectProductQuantity(state: RootState, productId: number): number | undefined {
  return state.cart.items[productId];
}

const selectCartQuantities = (state: RootState) => state.cart.items;

export const selectCartTotalQuantity = createSelector([selectCartQuantities], (items) =>
  Object.values(items).reduce((sum, quantity) => sum + quantity, 0),
);

export const selectCartItems = createSelector(
  [selectCartQuantities, selectProductEntities],
  (items, entities): CartItem[] => {
    const result: CartItem[] = [];
    for (const [id, quantity] of Object.entries(items)) {
      const product = entities[Number(id)];
      if (product) {
        result.push({ product, quantity });
      }
    }
    return result;
  },
);

export const selectUnavailableCartItems = createSelector(
  [selectCartQuantities, selectProductEntities],
  (items, entities) =>
    Object.entries(items).flatMap(([id, quantity]) => {
      const productId = Number(id);
      return entities[productId] ? [] : [{ productId, quantity }];
    }),
);

export const selectAvailableCartQuantity = createSelector([selectCartItems], (items) =>
  items.reduce((sum, { quantity }) => sum + quantity, 0),
);

export const selectCartTotalPrice = createSelector([selectCartItems], (items) =>
  items.reduce((total, { product, quantity }) => total + product.price * quantity, 0),
);

export const { addItem, removeItem, changeQuantity } = cartSlice.actions;
export default cartSlice.reducer;
