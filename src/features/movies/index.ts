export { prefetchMovies, useMovies } from './api/movieQueries';
export { createReminder, getMovie, getMovies, type MovieFilters } from './api/moviesApi';
export { isLocal, matchesOrigin } from './model/movieRules';
export {
  movieSchema,
  movieStatusSchema,
  reminderInputSchema,
  type Movie,
  type MovieOrigin,
  type MovieStatus,
} from './model/schemas';

/** Part of the first bundle, so that the home page opens without waiting for one more file. */
export { TodayScreen } from './components/home/TodayScreen';

/** Pages and home page sections load only when somebody opens or reaches them. */
export const moviesSection = async () => ({
  Component: (await import('./components/home/MoviesSection')).MoviesSection,
});
export const moviesPage = async () => ({
  Component: (await import('./pages/MoviesPage')).MoviesPage,
});
export const moviePage = async () => ({ Component: (await import('./pages/MoviePage')).MoviePage });
