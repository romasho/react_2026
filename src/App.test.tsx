import { act, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { App } from './App';
import { ErrorBoundary } from './ErrorBoundary';
import { SAVED_LOCATIONS_KEY } from './savedLocations';

// Smoke test — proves the Vitest + RTL + jsdom + jest-dom setup works.
// Replace / expand with real behavior tests as you build the app (see TASK.md, Feature 8).
afterEach(() => {
  window.localStorage.removeItem(SAVED_LOCATIONS_KEY);
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

function geocoded(id: number, name: string, latitude: number, longitude: number) {
  return Response.json({ results: [{ id, name, latitude, longitude }] });
}

function forecastAt(temperature: number) {
  return Response.json({ current: { temperature_2m: temperature, weather_code: 3 } });
}

it('renders the starting heading', () => {
  render(<App />);
  expect(screen.getByRole('heading', { name: /weather dashboard/iu })).toBeInTheDocument();
});

it('replaces the dashboard with a reload action and logs the test error', async () => {
  const user = userEvent.setup();
  const logError = vi.spyOn(console, 'error').mockImplementation(() => {});
  render(
    <ErrorBoundary>
      <App />
    </ErrorBoundary>,
  );

  await user.click(screen.getByRole('button', { name: 'Trigger test error' }));

  expect(screen.getByRole('heading', { name: 'Something went wrong' })).toBeInTheDocument();
  expect(screen.queryByRole('heading', { name: 'Weather Dashboard' })).not.toBeInTheDocument();
  expect(screen.getByRole('button', { name: 'Reload page' })).toBeEnabled();
  expect(logError).toHaveBeenCalledWith(
    'Weather Dashboard crashed',
    expect.objectContaining({ message: 'Test error from the Weather Dashboard' }),
    expect.any(String),
  );
});

it('saves each unit selection and removes only the selected entry', async () => {
  const user = userEvent.setup();
  let finishForecast: () => void = vi.fn();
  const forecast = new Promise<Response>((resolve) => {
    finishForecast = () => resolve(forecastAt(41));
  });
  const fetchMock = vi.fn<typeof fetch>();
  fetchMock.mockResolvedValueOnce(geocoded(1, 'Minsk', 53.9, 27.6));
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

  fetchMock.mockResolvedValueOnce(geocoded(1, 'Minsk', 53.9, 27.6));
  fetchMock.mockResolvedValueOnce(forecastAt(5));
  await user.click(screen.getByRole('button', { name: 'Search' }));
  await user.click(await screen.findByRole('button', { name: 'Save location' }));

  await user.click(within(saved).getByRole('button', { name: 'Remove Minsk (°F)' }));

  expect(within(saved).getAllByRole('listitem')).toHaveLength(1);
  expect(within(saved).getByText('5 °C')).toBeInTheDocument();
  expect(within(saved).queryByText('41 °F')).not.toBeInTheDocument();
});

async function saveMinskAndBrest() {
  const user = userEvent.setup();
  const fetchMock = vi.fn<typeof fetch>();
  fetchMock
    .mockResolvedValueOnce(geocoded(1, 'Minsk', 53.9, 27.6))
    .mockResolvedValueOnce(forecastAt(41))
    .mockResolvedValueOnce(geocoded(2, 'Brest', 52.1, 23.7))
    .mockResolvedValueOnce(forecastAt(6));
  vi.stubGlobal('fetch', fetchMock);
  const { unmount } = render(<App />);

  const city = screen.getByRole('textbox', { name: 'City' });
  const units = screen.getByRole('combobox', { name: 'Units' });
  await user.selectOptions(units, 'imperial');
  await user.type(city, 'Minsk{Enter}');
  await user.click(await screen.findByRole('button', { name: 'Save location' }));
  await user.selectOptions(units, 'metric');
  await user.clear(city);
  await user.type(city, 'Brest{Enter}');
  await user.click(await screen.findByRole('button', { name: 'Save location' }));

  const [minskRow, brestRow] = screen.getAllByRole('listitem');
  return { user, fetchMock, minsk: within(minskRow), brest: within(brestRow), unmount };
}

function deferForecast(fetchMock: ReturnType<typeof vi.fn<typeof fetch>>) {
  let finish: (response: Response) => void = vi.fn();
  const pending = new Promise<Response>((resolve) => {
    finish = resolve;
  });
  fetchMock.mockReturnValueOnce(pending);
  return { finish, pending };
}

it('refreshes one saved row and keeps its last successful weather if a retry fails', async () => {
  const initialTime = Date.UTC(2026, 11, 14, 12);
  const updatedTime = Date.UTC(2026, 11, 14, 13);
  const clock = vi.spyOn(Date, 'now').mockReturnValue(initialTime);
  const { user, fetchMock, minsk, brest } = await saveMinskAndBrest();
  const minskRefresh = minsk.getByRole('button', { name: 'Refresh Minsk (°F)' });
  const { finish } = deferForecast(fetchMock);
  await user.click(minskRefresh);

  expect(fetchMock).toHaveBeenCalledTimes(5);
  const [request, options] = fetchMock.mock.calls[4];
  if (typeof request !== 'string') throw new Error('Expected a forecast URL');
  const { pathname, searchParams } = new URL(request);
  expect(pathname).toBe('/v1/forecast');
  expect(searchParams.get('latitude')).toBe('53.9');
  expect(searchParams.get('longitude')).toBe('27.6');
  expect(searchParams.get('temperature_unit')).toBe('fahrenheit');
  expect(options?.signal?.aborted).toBe(false);
  expect(minsk.getByRole('status')).toHaveTextContent('Refreshing weather');
  expect(minskRefresh).toBeDisabled();
  expect(minsk.getByText('41 °F')).toBeInTheDocument();
  expect(minsk.getByRole('time')).toHaveAttribute('datetime', new Date(initialTime).toISOString());
  expect(brest.getByRole('button', { name: 'Refresh Brest (°C)' })).toBeEnabled();
  expect(brest.queryByRole('status')).not.toBeInTheDocument();

  clock.mockReturnValue(updatedTime);
  finish(forecastAt(50));
  expect(await minsk.findByText('50 °F')).toBeInTheDocument();
  expect(minsk.getByRole('time')).toHaveAttribute('datetime', new Date(updatedTime).toISOString());
  expect(minsk.queryByRole('status')).not.toBeInTheDocument();
  expect(minskRefresh).toBeEnabled();

  fetchMock.mockRejectedValueOnce(new TypeError('Network failure'));
  await user.click(minskRefresh);
  expect(await minsk.findByRole('alert')).toHaveTextContent('Could not refresh the weather');
  expect(minsk.getByText('50 °F')).toBeInTheDocument();
  expect(minsk.getByRole('time')).toHaveAttribute('datetime', new Date(updatedTime).toISOString());
  expect(minskRefresh).toBeEnabled();
  expect(brest.getByText('6 °C')).toBeInTheDocument();
  expect(brest.getByRole('time')).toHaveAttribute('datetime', new Date(initialTime).toISOString());
  expect(brest.queryByRole('alert')).not.toBeInTheDocument();
});

it('aborts a pending refresh when the saved row is removed', async () => {
  const { user, fetchMock, minsk, brest } = await saveMinskAndBrest();
  const { finish, pending } = deferForecast(fetchMock);
  await user.click(minsk.getByRole('button', { name: 'Refresh Minsk (°F)' }));
  const signal = fetchMock.mock.calls[4][1]?.signal;
  expect(signal?.aborted).toBe(false);
  await user.click(minsk.getByRole('button', { name: 'Remove Minsk (°F)' }));
  expect(signal?.aborted).toBe(true);
  await act(async () => {
    finish(forecastAt(55));
    await pending;
  });
  expect(screen.queryByText('Minsk')).not.toBeInTheDocument();
  expect(brest.getByText('6 °C')).toBeInTheDocument();
});

it('restores saved weather after a reload and persists a removal', async () => {
  window.localStorage.setItem(SAVED_LOCATIONS_KEY, '{invalid JSON');
  const { user, fetchMock, minsk, unmount } = await saveMinskAndBrest();
  const { finish } = deferForecast(fetchMock);
  const refreshMinsk = { name: 'Refresh Minsk (°F)' };
  await user.click(minsk.getByRole('button', refreshMinsk));
  finish(forecastAt(50));
  expect(await minsk.findByText('50 °F')).toBeInTheDocument();
  const fetchedAt = minsk.getByRole('time').getAttribute('datetime');

  deferForecast(fetchMock);
  await user.click(minsk.getByRole('button', refreshMinsk));
  expect(minsk.getByRole('status')).toHaveTextContent('Refreshing weather');
  unmount();
  const reloaded = render(<App />);

  const saved = within(screen.getByRole('region', { name: 'Saved locations' }));
  const [minskRow] = saved.getAllByRole('listitem');
  expect(within(minskRow).getByText('50 °F')).toBeInTheDocument();
  expect(within(minskRow).getByRole('time')).toHaveAttribute('datetime', fetchedAt);
  expect(within(minskRow).getByRole('button', refreshMinsk)).toBeEnabled();
  expect(saved.getByText('6 °C')).toBeInTheDocument();
  expect(fetchMock).toHaveBeenCalledTimes(6);

  await user.click(saved.getByRole('button', { name: 'Remove Minsk (°F)' }));
  reloaded.unmount();
  render(<App />);
  expect(screen.queryByText('Minsk')).not.toBeInTheDocument();
  expect(screen.getByText('Brest')).toBeInTheDocument();
  expect(fetchMock).toHaveBeenCalledTimes(6);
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
