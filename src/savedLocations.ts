import type { WeatherResult } from './weather';

export interface SavedLocation extends Omit<WeatherResult, 'status' | 'weather'> {
  status: 'idle' | 'loading' | 'success' | 'error';
  weather?: WeatherResult['weather'];
  error?: string;
}

export const SAVED_LOCATIONS_KEY = 'weather-dashboard:saved-locations';

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function isFiniteNumber(value: unknown): value is number {
  return typeof value === 'number' && Number.isFinite(value);
}

function isCachedWeather(value: unknown): value is WeatherResult['weather'] {
  return (
    isRecord(value) &&
    isFiniteNumber(value.tempC) &&
    isFiniteNumber(value.code) &&
    isFiniteNumber(value.fetchedAt) &&
    Math.abs(value.fetchedAt) <= 8.64e15
  );
}

type StoredLocation = Omit<SavedLocation, 'status' | 'error'>;

function isStoredLocation(value: unknown): value is StoredLocation {
  return (
    isRecord(value) &&
    typeof value.id === 'string' &&
    typeof value.name === 'string' &&
    isFiniteNumber(value.latitude) &&
    isFiniteNumber(value.longitude) &&
    (value.units === 'metric' || value.units === 'imperial') &&
    (value.weather === undefined || isCachedWeather(value.weather))
  );
}

export function restoreSavedLocations(value: unknown): SavedLocation[] {
  if (!Array.isArray(value)) return [];

  const locations: SavedLocation[] = [];
  const ids = new Set<string>();
  for (const entry of value) {
    if (!isStoredLocation(entry) || ids.has(entry.id)) continue;
    const { id, name, latitude, longitude, units, weather } = entry;
    ids.add(id);
    locations.push({
      id,
      name,
      latitude,
      longitude,
      units,
      weather,
      status: weather === undefined ? 'idle' : 'success',
    });
  }
  return locations;
}

export type SavedLocationAction =
  | { type: 'add'; result: WeatherResult }
  | { type: 'remove'; id: string }
  | { type: 'refreshStarted'; id: string }
  | { type: 'refreshSucceeded'; id: string; weather: WeatherResult['weather'] }
  | { type: 'refreshFailed'; id: string; message: string };

export function savedLocationsReducer(
  locations: SavedLocation[],
  action: SavedLocationAction,
): SavedLocation[] {
  if (action.type === 'add') {
    return locations.some(({ id }) => id === action.result.id)
      ? locations
      : [...locations, action.result];
  }

  const index = locations.findIndex(({ id }) => id === action.id);
  const location = locations[index];
  if (location === undefined) return locations;
  if (action.type === 'remove') return locations.filter(({ id }) => id !== action.id);
  if (location.status === 'loading' && action.type === 'refreshStarted') return locations;
  if (location.status !== 'loading' && action.type !== 'refreshStarted') return locations;

  const next = locations.slice();
  switch (action.type) {
    case 'refreshStarted':
      next[index] = { ...location, status: 'loading', error: undefined };
      break;
    case 'refreshSucceeded':
      next[index] = { ...location, status: 'success', weather: action.weather, error: undefined };
      break;
    case 'refreshFailed':
      next[index] = { ...location, status: 'error', error: action.message };
      break;
  }
  return next;
}
