import { getInitialTheme, THEME_STORAGE_KEY } from './themeStorage';

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

it.each(['light', 'dark'])('prefers the saved %s theme over system settings', (theme) => {
  const read = vi.spyOn(Storage.prototype, 'getItem').mockReturnValue(theme);
  const matchMedia = vi.fn();
  vi.stubGlobal('matchMedia', matchMedia);
  expect(getInitialTheme()).toBe(theme);
  expect(read).toHaveBeenCalledWith(THEME_STORAGE_KEY);
  expect(matchMedia).not.toHaveBeenCalled();
});

it.each([
  { saved: null, matches: true, expected: 'dark' },
  { saved: 'invalid', matches: true, expected: 'dark' },
  { saved: null, matches: false, expected: 'light' },
])('uses system $expected when stored value is $saved', ({ saved, matches, expected }) => {
  vi.spyOn(Storage.prototype, 'getItem').mockReturnValue(saved);
  const matchMedia = vi.fn(() => ({ matches }));
  vi.stubGlobal('matchMedia', matchMedia);
  expect(getInitialTheme()).toBe(expected);
  expect(matchMedia).toHaveBeenCalledWith('(prefers-color-scheme: dark)');
});

it('uses system preferences when storage is blocked', () => {
  vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
    throw new Error('Storage blocked');
  });
  vi.stubGlobal('matchMedia', () => ({ matches: true }));
  expect(getInitialTheme()).toBe('dark');
});

it('defaults to light when matchMedia throws', () => {
  vi.spyOn(Storage.prototype, 'getItem').mockReturnValue(null);
  vi.stubGlobal('matchMedia', () => {
    throw new Error('System preferences unavailable');
  });
  expect(getInitialTheme()).toBe('light');
});

it('defaults to light without matchMedia', () => {
  vi.spyOn(Storage.prototype, 'getItem').mockReturnValue(null);
  vi.stubGlobal('matchMedia', null);
  expect(getInitialTheme()).toBe('light');
});
