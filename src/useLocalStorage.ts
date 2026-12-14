import { useEffect, useReducer, type Dispatch } from 'react';

/**
 * Persists reducer state as JSON under a key that stays fixed for the mounted instance.
 */
export function useLocalStorage<State, Action>(
  key: string,
  reducer: (state: State, action: Action) => State,
  fallback: State,
  decode: (stored: unknown) => State,
): [State, Dispatch<Action>] {
  const [state, dispatch] = useReducer(reducer, fallback, (initialState) => {
    try {
      const stored = window.localStorage.getItem(key);
      return stored === null ? initialState : decode(JSON.parse(stored));
    } catch {
      return initialState;
    }
  });

  useEffect(() => {
    try {
      window.localStorage.setItem(key, JSON.stringify(state));
    } catch {
      // The reducer continues to work in memory when storage is unavailable or full.
    }
  }, [key, state]);

  return [state, dispatch];
}
