import { vi } from 'vitest';
import { CART_STORAGE_KEY } from './cartMiddleware';
import { loadCart } from './cartStorage';

afterEach(() => {
  vi.restoreAllMocks();
});

describe('loadCart', () => {
  it('restores only the application store at startup', async () => {
    vi.spyOn(Storage.prototype, 'getItem').mockReturnValue('{"items":{"5":3,"8":-2}}');
    const { store, setupStore } = await import('./store');
    expect(store.getState().cart.items).toEqual({ 5: 3 });
    expect(setupStore().getState().cart.items).toEqual({});
  });

  it.each([
    { saved: '{"items":{"5":1500}}', expected: { 5: 999 } },
    { saved: '{"items":{"5":1000.5}}', expected: {} },
    { saved: '{"items":{"5":3}}', expected: { 5: 3 } },
    { saved: '{"items":{"5":3,"8":-2}}', expected: { 5: 3 } },
    { saved: '{"items":{"5":1.5}}', expected: {} },
    { saved: '{"items":{"abc":2}}', expected: {} },
    { saved: '{"items":{"5":"3","6":0,"7":null,"8":1}}', expected: { 8: 1 } },
    { saved: '{"items":{"-1":2,"1.2":3,"01":5,"1":4}}', expected: { 1: 4 } },
    { saved: '{"items":null}', expected: {} },
    { saved: '{"items":[1,2]}', expected: {} },
    { saved: '{}', expected: {} },
    { saved: 'null', expected: {} },
    { saved: '{', expected: {} },
    { saved: null, expected: {} },
  ])('restores valid entries from $saved', ({ saved, expected }) => {
    const read = vi.spyOn(Storage.prototype, 'getItem').mockReturnValue(saved);
    expect(loadCart()).toStrictEqual({ items: expected });
    expect(read).toHaveBeenCalledWith(CART_STORAGE_KEY);
  });

  it('returns an empty cart when storage access is denied', () => {
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new DOMException('Access denied', 'SecurityError');
    });
    expect(loadCart()).toStrictEqual({ items: {} });
  });
});
