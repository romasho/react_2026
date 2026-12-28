import { MAX_QUANTITY } from '../constants/cart';
import { CART_STORAGE_KEY } from './cartMiddleware';
import type { CartState } from './cartSlice';

function hasCartItems(value: unknown): value is { items: Record<string, unknown> } {
  return (
    typeof value === 'object' &&
    value !== null &&
    !Array.isArray(value) &&
    'items' in value &&
    typeof value.items === 'object' &&
    value.items !== null &&
    !Array.isArray(value.items)
  );
}

export function loadCart(): CartState {
  try {
    const saved = localStorage.getItem(CART_STORAGE_KEY);
    if (saved === null) {
      return { items: {} };
    }

    const data: unknown = JSON.parse(saved);
    if (!hasCartItems(data)) {
      return { items: {} };
    }

    const items: CartState['items'] = {};
    for (const [key, quantity] of Object.entries(data.items)) {
      const id = Number(key);
      if (!Number.isSafeInteger(id) || id <= 0 || String(id) !== key) {
        continue;
      }
      if (typeof quantity === 'number' && Number.isSafeInteger(quantity) && quantity > 0) {
        items[id] = Math.min(quantity, MAX_QUANTITY);
      }
    }

    return { items };
  } catch {
    return { items: {} };
  }
}
