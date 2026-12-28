import { act, renderHook } from '@testing-library/react';
import { StrictMode, type PropsWithChildren } from 'react';
import { ThemeProvider } from './ThemeProvider';
import { THEME_STORAGE_KEY } from './themeStorage';
import { useTheme } from './useTheme';

function Wrapper({ children }: PropsWithChildren) {
  return (
    <StrictMode>
      <ThemeProvider>{children}</ThemeProvider>
    </StrictMode>
  );
}

afterEach(() => {
  delete document.documentElement.dataset.theme;
  vi.restoreAllMocks();
});

it('initializes from the saved theme without writing to storage', () => {
  vi.spyOn(Storage.prototype, 'getItem').mockReturnValue('dark');
  const write = vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {});
  const { result } = renderHook(useTheme, { wrapper: Wrapper });
  expect(result.current.theme).toBe('dark');
  expect(document.documentElement).toHaveAttribute('data-theme', 'dark');
  expect(write).not.toHaveBeenCalled();
});

it('toggles in both directions and saves each selection once in StrictMode', () => {
  vi.spyOn(Storage.prototype, 'getItem').mockReturnValue('light');
  const write = vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {});
  const { result } = renderHook(useTheme, { wrapper: Wrapper });
  expect(result.current.theme).toBe('light');
  expect(document.documentElement).toHaveAttribute('data-theme', 'light');

  act(() => result.current.toggleTheme());
  expect(result.current.theme).toBe('dark');
  expect(document.documentElement).toHaveAttribute('data-theme', 'dark');
  act(() => result.current.toggleTheme());
  expect(result.current.theme).toBe('light');
  expect(document.documentElement).toHaveAttribute('data-theme', 'light');
  expect(write.mock.calls).toEqual([
    [THEME_STORAGE_KEY, 'dark'],
    [THEME_STORAGE_KEY, 'light'],
  ]);
});

it('continues switching themes when storage rejects writes', () => {
  vi.spyOn(Storage.prototype, 'getItem').mockReturnValue('light');
  vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
    throw new Error('Storage blocked');
  });
  const { result } = renderHook(useTheme, { wrapper: Wrapper });
  act(() => result.current.toggleTheme());
  expect(result.current.theme).toBe('dark');
  act(() => result.current.toggleTheme());
  expect(result.current.theme).toBe('light');
});
