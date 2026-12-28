import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import type { Theme } from '../context/ThemeContext';
import { ThemeProvider } from '../context/ThemeProvider';
import { THEME_STORAGE_KEY } from '../context/themeStorage';
import { ThemeToggle } from './ThemeToggle';

function setup(theme: Theme) {
  const user = userEvent.setup();
  localStorage.setItem(THEME_STORAGE_KEY, theme);
  render(<ThemeToggle />, { wrapper: ThemeProvider });
  return { user, toggle: screen.getByRole('switch', { name: 'Dark mode' }) };
}

afterEach(() => {
  localStorage.removeItem(THEME_STORAGE_KEY);
  delete document.documentElement.dataset.theme;
});

it('starts unchecked in light mode and switches on click without changing its name', async () => {
  const { user, toggle } = setup('light');
  expect(toggle).not.toBeChecked();
  await user.click(toggle);
  expect(toggle).toBeChecked();
  expect(toggle).toHaveAccessibleName('Dark mode');
  expect(document.documentElement).toHaveAttribute('data-theme', 'dark');
});

it('starts checked in dark mode and switches with Tab and Space', async () => {
  const { user, toggle } = setup('dark');
  expect(toggle).toBeChecked();
  await user.tab();
  expect(toggle).toHaveFocus();
  await user.keyboard('[Space]');
  expect(toggle).not.toBeChecked();
  expect(document.documentElement).toHaveAttribute('data-theme', 'light');
});
