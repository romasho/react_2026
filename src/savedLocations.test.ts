import { savedLocationsReducer } from './savedLocations';
import type { WeatherResult } from './weather';

it('ignores a success or failure response for a removed location', () => {
  const result: WeatherResult = {
    id: '1-imperial',
    name: 'Minsk',
    latitude: 53.9,
    longitude: 27.6,
    units: 'imperial',
    status: 'success',
    weather: { tempC: 5, code: 3, fetchedAt: 100 },
  };
  const brest: WeatherResult = { ...result, id: '2-metric', name: 'Brest', units: 'metric' };
  const saved = savedLocationsReducer([brest], { type: 'add', result });
  const refreshing = savedLocationsReducer(saved, { type: 'refreshStarted', id: result.id });
  const remaining = savedLocationsReducer(refreshing, { type: 'remove', id: result.id });

  expect(
    savedLocationsReducer(remaining, {
      type: 'refreshSucceeded',
      id: result.id,
      weather: { tempC: 10, code: 1, fetchedAt: 200 },
    }),
  ).toBe(remaining);
  expect(
    savedLocationsReducer(remaining, {
      type: 'refreshFailed',
      id: result.id,
      message: 'Network failure',
    }),
  ).toBe(remaining);
  expect(remaining).toEqual([brest]);
});
