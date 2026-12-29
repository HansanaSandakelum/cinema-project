import { upcomingByDay, type Showtime, type ShowingsOfDay } from '@/features/showtimes';
import type { CinemaDate } from '@/shared/lib/dates';
import type { Movie } from './schemas';

export const categoryOf = (movie: Pick<Movie, 'genres'>): string => movie.genres[0] ?? '';

export interface CatalogueFilters {
  category?: string | undefined;
  language?: string | undefined;
  /** A Colombo date, or "soon". */
  day?: CinemaDate | 'soon' | undefined;
  q?: string | undefined;
}

export interface CatalogueItem {
  movie: Movie;
  days: ShowingsOfDay[];
}
export interface CatalogueGroup {
  category: string;
  items: CatalogueItem[];
}

const inDay = (item: CatalogueItem, day: CatalogueFilters['day']) =>
  !day || (day === 'soon' ? item.movie.status === 'coming_soon' : item.days.length > 0);

const inSearch = ({ title, originalTitle = '' }: Movie, q: string) =>
  `${title} ${originalTitle}`.toLowerCase().includes(q.trim().toLowerCase());

/** Movies under their first genre, so that each appears once. Empty groups are left out. */
export function catalogue(
  movies: readonly Movie[],
  showings: readonly Showtime[],
  filters: CatalogueFilters,
  now: number,
): CatalogueGroup[] {
  const { category, language, day, q = '' } = filters;
  const groups = new Map<string, CatalogueItem[]>();
  for (const movie of movies) {
    const days = upcomingByDay(
      showings.filter((showing) => showing.movieId === movie.id),
      now,
    ).filter(({ date }) => !day || date === day);
    const item = { movie, days };
    const name = categoryOf(movie);
    const fits =
      (!category || name === category) &&
      (!language || movie.language === language) &&
      inDay(item, day) &&
      inSearch(movie, q);
    if (fits) groups.set(name, [...(groups.get(name) ?? []), item]);
  }
  return [...groups].map(([name, items]) => ({ category: name, items }));
}
