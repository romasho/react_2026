import { renderHook } from '@testing-library/react';
import { ThemeContext, type ThemeContextValue } from './ThemeContext';
import { useTheme } from './useTheme';

it('throws a clear error outside ThemeProvider', () => {
  expect(() => renderHook(useTheme)).toThrow('useTheme must be used within a ThemeProvider');
});

it('returns the theme and toggle function from context', () => {
  const value: ThemeContextValue = { theme: 'dark', toggleTheme: vi.fn() };
  const { result } = renderHook(useTheme, {
    wrapper: ({ children }) => (
      <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
    ),
  });
  expect(result.current).toBe(value);
});
