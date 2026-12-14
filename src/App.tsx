import { useEffect, useState } from 'react';
import type { SubmitEvent } from 'react';
import {
  CityNotFoundError,
  fetchWeather,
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

function SavedLocations({ locations }: { locations: WeatherResult[] }) {
  if (locations.length === 0) return null;

  return (
    <section className="panel" aria-labelledby="saved-heading">
      <h2 id="saved-heading">Saved locations</h2>
      <ul className="saved-locations">
        {locations.map((location) => (
          <li key={location.id}>
            <span>{location.name}</span>
            <span>{formatTemperature(location)}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}

export function App() {
  const [city, setCity] = useState('');
  const [units, setUnits] = useState<Units>('metric');
  const [savedLocations, setSavedLocations] = useState<WeatherResult[]>([]);
  const { search, submitSearch } = useWeatherSearch();
  const isSaved =
    search.status === 'success' && savedLocations.some(({ id }) => id === search.result.id);

  function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    submitSearch(city, units);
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
        onSave={(result) => setSavedLocations((locations) => [...locations, result])}
      />
      <SavedLocations locations={savedLocations} />
    </main>
  );
}
