import { hasStarted, type Showtime } from '@/features/showtimes';
import { addDays, toCinemaDate, type CinemaDate } from '@/shared/lib/dates';
import { matchesOrigin } from './movieRules';
import type { Movie, MovieOrigin } from './schemas';

/** The last day tile. It holds the movies that are coming soon. */
export const SOON = 'soon';
export type HomeDay = CinemaDate | typeof SOON;

/** One strip on the home page: a showing, or a movie that is coming soon. */
export interface Slot {
  id: string;
  movie: Movie;
  showing?: Showtime;
}

const DAY_TILES = 5;

export const homeDays = (today: CinemaDate): HomeDay[] => [
  ...Array.from({ length: DAY_TILES }, (_, index) => addDays(today, index)),
  SOON,
];

/** The strips of a day in time order. The same movie can appear twice. */
export function slotsOf(
  day: HomeDay,
  movies: readonly Movie[],
  showings: readonly Showtime[],
  origin?: MovieOrigin,
): Slot[] {
  if (day === SOON) {
    return movies
      .filter((movie) => movie.status === 'coming_soon' && matchesOrigin(movie, origin))
      .sort((a, b) => a.releaseDate.localeCompare(b.releaseDate))
      .map((movie) => ({ id: movie.id, movie }));
  }
  return showings
    .filter((showing) => toCinemaDate(showing.startsAt) === day)
    .sort((a, b) => a.startsAt.localeCompare(b.startsAt))
    .flatMap((showing) => {
      const movie = movies.find(({ id }) => id === showing.movieId);
      return movie && matchesOrigin(movie, origin) ? [{ id: showing.id, movie, showing }] : [];
    });
}

/** Today, or tomorrow when everything today has started. */
export function openingDay(
  today: CinemaDate,
  showings: readonly Showtime[],
  now: number,
): CinemaDate {
  const hasMore = showings.some(
    (showing) => toCinemaDate(showing.startsAt) === today && !hasStarted(showing, now),
  );
  return hasMore ? today : addDays(today, 1);
}

/** The strip that is open first: the next one that has not started. */
export const firstSlot = (slots: readonly Slot[], now: number): Slot | undefined =>
  slots.find(({ showing }) => !showing || !hasStarted(showing, now)) ?? slots[0];

/** The next day with something to show, after this one if possible. */
export function nextDayWith(
  days: readonly HomeDay[],
  day: HomeDay,
  hasMovies: (day: HomeDay) => boolean,
): HomeDay | undefined {
  const later = days.slice(days.indexOf(day) + 1);
  return later.find(hasMovies) ?? days.find(hasMovies);
}
