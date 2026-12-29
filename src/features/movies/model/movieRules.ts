import type { Movie, MovieOrigin } from './schemas';

/** Local means made in Sri Lanka. Language does not decide it: a Tamil movie can be Indian. */
export const isLocal = (movie: Pick<Movie, 'originCountry'>): boolean =>
  movie.originCountry === 'LK';

export const matchesOrigin = (
  movie: Pick<Movie, 'originCountry'>,
  origin: MovieOrigin | undefined,
): boolean => origin === undefined || isLocal(movie) === (origin === 'local');
