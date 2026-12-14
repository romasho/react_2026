import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { App } from './App';

// Smoke test — proves the Vitest + RTL + jsdom + jest-dom setup works.
// Replace / expand with real behavior tests as you build the app (see TASK.md, Feature 8).
afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

it('renders the starting heading', () => {
  render(<App />);
  expect(screen.getByRole('heading', { name: /weather dashboard/iu })).toBeInTheDocument();
});

it('loads and saves weather in the units selected at submit', async () => {
  const user = userEvent.setup();
  let finishForecast: () => void = vi.fn();
  const forecast = new Promise<Response>((resolve) => {
    finishForecast = () =>
      resolve(Response.json({ current: { temperature_2m: 41, weather_code: 3 } }));
  });
  const fetchMock = vi.fn<typeof fetch>();
  fetchMock.mockResolvedValueOnce(
    Response.json({ results: [{ id: 1, name: 'Minsk', latitude: 53.9, longitude: 27.6 }] }),
  );
  fetchMock.mockReturnValueOnce(forecast);
  vi.stubGlobal('fetch', fetchMock);
  render(<App />);

  await user.type(screen.getByRole('textbox', { name: 'City' }), 'Minsk');
  const units = screen.getByRole('combobox', { name: 'Units' });
  await user.selectOptions(units, 'imperial');
  await user.click(screen.getByRole('button', { name: 'Search' }));

  expect(screen.getByRole('status')).toHaveTextContent('Loading weather for Minsk');
  expect(screen.getByRole('button', { name: 'Search' })).toBeDisabled();
  expect(fetchMock).toHaveBeenNthCalledWith(
    2,
    expect.stringContaining('temperature_unit=fahrenheit'),
    expect.objectContaining({ signal: expect.any(AbortSignal) }),
  );

  await user.selectOptions(units, 'metric');
  finishForecast();
  expect(await screen.findByText('41 °F')).toBeInTheDocument();
  expect(screen.queryByText(/loading weather/iu)).toBeNull();
  await user.click(screen.getByRole('button', { name: 'Save location' }));

  const saved = screen.getByRole('region', { name: 'Saved locations' });
  expect(within(saved).getByText('Minsk')).toBeInTheDocument();
  expect(within(saved).getByText('41 °F')).toBeInTheDocument();
});

it('shows readable errors, stops loading, and allows another search', async () => {
  const user = userEvent.setup();
  const fetchMock = vi.fn<typeof fetch>();
  fetchMock.mockResolvedValueOnce(Response.json({}));
  fetchMock.mockRejectedValueOnce(new TypeError('Network failure'));
  vi.stubGlobal('fetch', fetchMock);
  const consoleError = vi.spyOn(console, 'error');
  const consoleWarn = vi.spyOn(console, 'warn');
  render(<App />);

  const city = screen.getByRole('textbox', { name: 'City' });
  await user.type(city, 'Unknown{Enter}');
  expect(await screen.findByRole('alert')).toHaveTextContent('No city found');

  await user.clear(city);
  await user.type(city, 'Minsk{Enter}');
  expect(await screen.findByRole('alert')).toHaveTextContent('Could not load the weather');
  expect(screen.queryByText(/loading weather/iu)).toBeNull();
  expect(screen.getByRole('button', { name: 'Search' })).toBeEnabled();
  expect(consoleError).not.toHaveBeenCalled();
  expect(consoleWarn).not.toHaveBeenCalled();
});
