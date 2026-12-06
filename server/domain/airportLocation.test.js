import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { findAirportLocation, toAirportLocation } from './airportLocation.js';

describe('toAirportLocation', () => {
  it('takes the city and turns the country code into its English name', () => {
    assert.deepEqual(
      toAirportLocation({ city: 'Miami', country_code: 'US' }),
      { city: 'Miami', country: 'United States' }
    );
  });

  it('leaves city and country empty when the airport is unknown', () => {
    assert.deepEqual(toAirportLocation(null), { city: null, country: null });
  });

  it('leaves the city empty when the dataset has none', () => {
    assert.deepEqual(
      toAirportLocation({ city: '', country_code: 'AR' }),
      { city: null, country: 'Argentina' }
    );
  });
});

describe('findAirportLocation', () => {
  it('finds the city and country of the airport, not of its timezone', async () => {
    assert.deepEqual(await findAirportLocation('MIA'), { city: 'Miami', country: 'United States' });
    assert.deepEqual(await findAirportLocation('EZE'), { city: 'Buenos Aires (Ezeiza)', country: 'Argentina' });
  });

  it('accepts lowercase codes', async () => {
    assert.deepEqual(await findAirportLocation('mad'), { city: 'Madrid', country: 'Spain' });
  });

  it('returns empty values for codes that do not exist or are malformed', async () => {
    assert.deepEqual(await findAirportLocation('XXX'), { city: null, country: null });
    assert.deepEqual(await findAirportLocation(''), { city: null, country: null });
    assert.deepEqual(await findAirportLocation(undefined), { city: null, country: null });
  });
});
