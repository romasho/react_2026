import cartReducer, { changeQuantity } from './cartSlice';

describe('changeQuantity', () => {
  it.each([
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
