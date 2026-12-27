import type { Product } from '../types/product';
import reducer, { fetchProducts } from './productsSlice';

const notebook: Product = {
  id: 5,
  title: 'Notebook',
  price: 12,
  category: 'Paper',
  description: 'A5 dotted notebook',
  image: 'notebook.svg',
};
const pending = fetchProducts.pending('request');
const loading = reducer(undefined, pending);
const loaded = reducer(loading, fetchProducts.fulfilled([notebook], 'request'));
const failure = fetchProducts.rejected(new Error('Offline'), 'request');

describe('products reducer', () => {
  it('starts with an empty idle catalog', () => {
    expect(reducer(undefined, { type: 'init' })).toStrictEqual({
      ids: [],
      entities: {},
      isLoading: false,
      error: null,
    });
  });

  it('marks the request as loading', () => {
    expect(loading.isLoading).toBe(true);
  });

  it('clears the previous error on retry', () => {
    const failed = reducer(loading, failure);
    expect(reducer(failed, pending)).toMatchObject({ isLoading: true, error: null });
  });

  it('indexes products by ID and finishes loading', () => {
    expect(loaded).toStrictEqual({
      ids: [5],
      entities: { 5: notebook },
      isLoading: false,
      error: null,
    });
  });

  it('replaces the catalog on refresh', () => {
    const next = { ...notebook, id: 8 };
    const refreshed = reducer(loaded, fetchProducts.fulfilled([next], 'refresh'));
    expect(refreshed.ids).toEqual([8]);
    expect(refreshed.entities).toStrictEqual({ 8: next });
  });

  it('keeps the previous catalog when a refresh fails', () => {
    const failed = reducer(reducer(loaded, pending), failure);
    expect(failed).toStrictEqual({ ...loaded, error: 'Offline' });
  });

  it('uses a fallback when the error has no message', () => {
    const failed = reducer(loading, { ...failure, error: {} });
    expect(failed.error).toBe('Failed to load products');
  });
});
