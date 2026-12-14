import { useEffect, useState } from 'react';
import type { Dispatch, SubmitEvent } from 'react';
import {
  restoreSavedLocations,
  SAVED_LOCATIONS_KEY,
  savedLocationsReducer,
  type SavedLocation,
  type SavedLocationAction,
} from './savedLocations';
import { useLocalStorage } from './useLocalStorage';
import {
  CityNotFoundError,
  fetchWeather,
  fetchWeatherAt,
  formatTemperature,
  type SearchQuery,
  type Units,
  type WeatherResult,
} from './weather';
import './App.css';

type SearchState =
  | { status: 'idle' }
  | { status: 'loading'; query: SearchQuery }
  | { status: 'success'; result: WeatherResult }
  | { status: 'error'; message: string };

function useWeatherSearch() {
  const [search, setSearch] = useState<SearchState>({ status: 'idle' });
  const query = search.status === 'loading' ? search.query : null;

  useEffect(() => {
    if (query === null) return;

    const controller = new AbortController();
    void fetchWeather(query, controller.signal).then(
      (result) => {
        if (!controller.signal.aborted) {
          setSearch({ status: 'success', result });
        }
      },
      (error: unknown) => {
        if (!controller.signal.aborted) {
          setSearch({
            status: 'error',
            message:
              error instanceof CityNotFoundError
                ? `No city found for “${query.city}”. Check the spelling and try again.`
                : 'Could not load the weather. Please try again.',
          });
        }
      },
    );

    return () => controller.abort();
  }, [query]);

  function submitSearch(city: string, units: Units) {
    if (query !== null) return;

    const submittedCity = city.trim();
    if (submittedCity === '') {
      setSearch({ status: 'error', message: 'Enter a city name to search.' });
      return;
    }

    setSearch({ status: 'loading', query: { city: submittedCity, units } });
  }

  return { search, submitSearch };
}

interface SearchFormProps {
  city: string;
  units: Units;
  isLoading: boolean;
  onCityChange: (city: string) => void;
  onUnitsChange: (units: Units) => void;
  onSubmit: (event: SubmitEvent<HTMLFormElement>) => void;
}

function SearchForm({
  city,
  units,
  isLoading,
  onCityChange,
  onUnitsChange,
  onSubmit,
}: SearchFormProps) {
  return (
    <form className="search-form" aria-label="Weather search" onSubmit={onSubmit}>
      <label className="city-field">
        City
        <input value={city} onChange={(event) => onCityChange(event.target.value)} />
      </label>
      <label>
        Units
        <select
          value={units}
          onChange={(event) =>
            onUnitsChange(event.target.value === 'imperial' ? 'imperial' : 'metric')
          }
        >
          <option value="metric">Metric (°C)</option>
          <option value="imperial">Imperial (°F)</option>
        </select>
      </label>
      <button type="submit" disabled={isLoading}>
        Search
      </button>
    </form>
  );
}

interface WeatherResultsProps {
  search: SearchState;
  isSaved: boolean;
  onSave: (result: WeatherResult) => void;
}

function WeatherResults({ search, isSaved, onSave }: WeatherResultsProps) {
  const result = search.status === 'success' ? search.result : null;
  return (
    <section className="panel" aria-labelledby="results-heading">
      <h2 id="results-heading">Current weather</h2>
      <output>
        {search.status === 'idle' && <span>Search for a city to see its current weather.</span>}
        {search.status === 'loading' && <span>Loading weather for {search.query.city}…</span>}
        {result !== null && (
          <>
            <span className="result-city">{result.name}</span>
            <span className="temperature">{formatTemperature(result)}</span>
          </>
        )}
      </output>
      {search.status === 'error' && <p role="alert">{search.message}</p>}
      {result !== null && (
        <button type="button" disabled={isSaved} onClick={() => onSave(result)}>
          {isSaved ? 'Location saved' : 'Save location'}
        </button>
      )}
    </section>
  );
}

interface SavedLocationProps {
  location: SavedLocation;
  dispatch: Dispatch<SavedLocationAction>;
}

const updatedAtFormat = new Intl.DateTimeFormat(undefined, {
  dateStyle: 'medium',
  timeStyle: 'medium',
});

function SavedWeather({ units, weather }: Pick<WeatherResult, 'units' | 'weather'>) {
  const updatedAt = new Date(weather.fetchedAt);
  return (
    <>
      <p>{formatTemperature({ units, weather })}</p>
      <p>
        Last updated{' '}
        <time dateTime={updatedAt.toISOString()}>{updatedAtFormat.format(updatedAt)}</time>
      </p>
    </>
  );
}

function SavedLocationActions({ location, dispatch }: SavedLocationProps) {
  const { id, name, units, status } = location;
  const unitLabel = units === 'metric' ? '°C' : '°F';
  return (
    <div className="saved-location-actions">
      <button
        type="button"
        aria-label={`Refresh ${name} (${unitLabel})`}
        disabled={status === 'loading'}
        onClick={() => dispatch({ type: 'refreshStarted', id })}
      >
        Refresh
      </button>
      <button
        type="button"
        aria-label={`Remove ${name} (${unitLabel})`}
        onClick={() => dispatch({ type: 'remove', id })}
      >
        Remove
      </button>
    </div>
  );
}

function SavedLocationRow({ location, dispatch }: SavedLocationProps) {
  const { id, name, latitude, longitude, units, status, weather, error } = location;
  const isLoading = status === 'loading';

  useEffect(() => {
    if (!isLoading) return;

    const controller = new AbortController();
    void fetchWeatherAt({ latitude, longitude, units }, controller.signal).then(
      (updatedWeather) => {
        if (!controller.signal.aborted) {
          dispatch({ type: 'refreshSucceeded', id, weather: updatedWeather });
        }
      },
      () => {
        if (!controller.signal.aborted) {
          dispatch({
            type: 'refreshFailed',
            id,
            message: 'Could not refresh the weather. Please try again.',
          });
        }
      },
    );

    return () => controller.abort();
  }, [dispatch, id, isLoading, latitude, longitude, units]);

  return (
    <li>
      <div>
        <strong>{name}</strong>
        {weather !== undefined && <SavedWeather units={units} weather={weather} />}
        {isLoading && <output>Refreshing weather…</output>}
        {status === 'error' && <p role="alert">{error}</p>}
      </div>
      <SavedLocationActions location={location} dispatch={dispatch} />
    </li>
  );
}

interface SavedLocationsProps {
  locations: SavedLocation[];
  dispatch: Dispatch<SavedLocationAction>;
}

function SavedLocations({ locations, dispatch }: SavedLocationsProps) {
  if (locations.length === 0) return null;

  return (
    <section className="panel" aria-labelledby="saved-heading">
      <h2 id="saved-heading">Saved locations</h2>
      <ul className="saved-locations">
        {locations.map((location) => (
          <SavedLocationRow key={location.id} location={location} dispatch={dispatch} />
        ))}
      </ul>
    </section>
  );
}

export function App() {
  const [city, setCity] = useState('');
  const [units, setUnits] = useState<Units>('metric');
  const [shouldThrow, setShouldThrow] = useState(false);
  const [savedLocations, dispatchSavedLocation] = useLocalStorage(
    SAVED_LOCATIONS_KEY,
    savedLocationsReducer,
    [],
    restoreSavedLocations,
  );
  const { search, submitSearch } = useWeatherSearch();
  const isSaved =
    search.status === 'success' && savedLocations.some(({ id }) => id === search.result.id);

  function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    submitSearch(city, units);
  }

  if (shouldThrow) {
    throw new Error('Test error from the Weather Dashboard');
  }

  return (
    <main className="dashboard">
      <h1>Weather Dashboard</h1>
      <SearchForm
        city={city}
        units={units}
        isLoading={search.status === 'loading'}
        onCityChange={setCity}
        onUnitsChange={setUnits}
        onSubmit={handleSubmit}
      />
      <WeatherResults
        search={search}
        isSaved={isSaved}
        onSave={(result) => dispatchSavedLocation({ type: 'add', result })}
      />
      <SavedLocations locations={savedLocations} dispatch={dispatchSavedLocation} />
      <button className="test-error-button" type="button" onClick={() => setShouldThrow(true)}>
        Trigger test error
      </button>
    </main>
  );
}
