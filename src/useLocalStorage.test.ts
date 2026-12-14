import { act, renderHook } from '@testing-library/react';
import { useLocalStorage } from './useLocalStorage';

const STORAGE_KEY = 'test:useLocalStorage:count';

function useStoredCount() {
  return useLocalStorage(
    STORAGE_KEY,
    (count: number, amount: number) => count + amount,
    0,
    (stored) => {
      if (typeof stored !== 'number') throw new TypeError('Expected a number');
      return stored;
    },
  );
}

afterEach(() => {
  window.localStorage.removeItem(STORAGE_KEY);
});

it('restores stored state and persists reducer updates across mounts', () => {
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(4));

  const { result, unmount } = renderHook(useStoredCount);
  expect(result.current[0]).toBe(4);

  act(() => {
    result.current[1](3);
  });

  expect(result.current[0]).toBe(7);
  expect(window.localStorage.getItem(STORAGE_KEY)).toBe(JSON.stringify(7));

  unmount();
  const remounted = renderHook(useStoredCount);
  expect(remounted.result.current[0]).toBe(7);
});
