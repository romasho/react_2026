export type Units = 'metric' | 'imperial';

export interface SearchQuery {
  city: string;
  units: Units;
}

export interface WeatherResult {
  id: string;
  name: string;
  latitude: number;
  longitude: number;
  units: Units;
  status: 'success';
  weather: { tempC: number; code: number; fetchedAt: number };
}

export class CityNotFoundError extends Error {}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function isFiniteNumber(value: unknown): value is number {
  return typeof value === 'number' && Number.isFinite(value);
}

async function fetchJson(
  url: string,
  params: URLSearchParams,
  signal: AbortSignal,
): Promise<unknown> {
  const response = await fetch(`${url}?${params}`, { signal });
  if (!response.ok) {
    throw new Error('Open-Meteo request failed');
  }
  return response.json();
}

async function findLocation(city: string, signal: AbortSignal) {
  const geocoding = await fetchJson(
    'https://geocoding-api.open-meteo.com/v1/search',
    new URLSearchParams({ name: city, count: '1' }),
    signal,
  );
  if (!isRecord(geocoding) || geocoding.error === true) {
    throw new Error('Invalid geocoding response');
  }
  const { results } = geocoding;
  if (results === undefined || (Array.isArray(results) && results.length === 0)) {
    throw new CityNotFoundError();
  }
  const location: unknown = Array.isArray(results) ? results[0] : undefined;
  if (
    !isRecord(location) ||
    !isFiniteNumber(location.id) ||
    typeof location.name !== 'string' ||
    !isFiniteNumber(location.latitude) ||
    !isFiniteNumber(location.longitude)
  ) {
    throw new Error('Invalid location data');
  }

  const { id, name, country, latitude, longitude } = location;
  return {
    id,
    name: typeof country === 'string' && country !== '' ? `${name}, ${country}` : name,
    latitude,
    longitude,
  };
}

export async function fetchWeather(
  { city, units }: SearchQuery,
  signal: AbortSignal,
): Promise<WeatherResult> {
  const { id, ...location } = await findLocation(city, signal);
  const weather = await fetchWeatherAt({ ...location, units }, signal);
  return { ...location, id: `${id}-${units}`, units, status: 'success', weather };
}

export async function fetchWeatherAt(
  { latitude, longitude, units }: Pick<WeatherResult, 'latitude' | 'longitude' | 'units'>,
  signal: AbortSignal,
): Promise<WeatherResult['weather']> {
  const forecast = await fetchJson(
    'https://api.open-meteo.com/v1/forecast',
    new URLSearchParams({
      latitude: String(latitude),
      longitude: String(longitude),
      current: 'temperature_2m,weather_code',
      temperature_unit: units === 'metric' ? 'celsius' : 'fahrenheit',
    }),
    signal,
  );
  const current = isRecord(forecast) ? forecast.current : undefined;
  if (
    !isRecord(current) ||
    !isFiniteNumber(current.temperature_2m) ||
    !isFiniteNumber(current.weather_code)
  ) {
    throw new Error('Invalid weather data');
  }

  const temperature = current.temperature_2m;
  return {
    tempC: units === 'metric' ? temperature : ((temperature - 32) * 5) / 9,
    code: current.weather_code,
    fetchedAt: Date.now(),
  };
}

export function formatTemperature({
  units,
  weather,
}: Pick<WeatherResult, 'units' | 'weather'>): string {
  const temperature = units === 'metric' ? weather.tempC : (weather.tempC * 9) / 5 + 32;
  const formatted = new Intl.NumberFormat(undefined, { maximumFractionDigits: 1 }).format(
    temperature,
  );
  return `${formatted} ${units === 'metric' ? '°C' : '°F'}`;
}
