import { isFilledIn, site } from '@/config/site';

const { street, city, country } = site.address;

/** Null until the address in config/site.ts is filled in. */
export const mapsLink =
  isFilledIn(street) && isFilledIn(city)
    ? `https://www.google.com/maps/search/?${new URLSearchParams({
        api: '1',
        query: `${site.name}, ${street}, ${city}, ${country}`,
      }).toString()}`
    : null;
