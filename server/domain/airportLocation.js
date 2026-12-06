import { getAirportByIata } from 'airport-data-js/lite';

const countryNames = new Intl.DisplayNames(['en'], { type: 'region' });

export const toAirportLocation = (airport) => ({
  city: airport?.city || null,
  country: airport?.country_code ? countryNames.of(airport.country_code) : null
});

export const findAirportLocation = async (iata) => {
  try {
    const [airport] = await getAirportByIata(iata);
    return toAirportLocation(airport);
  } catch {
    return toAirportLocation(null);
  }
};
