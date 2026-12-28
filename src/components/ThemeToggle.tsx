import { useTheme } from '../context/useTheme';

export function ThemeToggle() {
  const { theme, toggleTheme } = useTheme();
  const isDark = theme === 'dark';

  return (
    <label className="theme-toggle">
      Light
      <input
        type="checkbox"
        // oxlint-disable-next-line jsx-a11y/role-has-required-aria-props -- Native checked exposes the switch state.
        role="switch"
        aria-label="Dark mode"
        checked={isDark}
        onChange={toggleTheme}
      />
      Dark
    </label>
  );
}
