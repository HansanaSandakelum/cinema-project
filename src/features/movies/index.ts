export { useMovies } from './api/movieQueries';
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

/** Pages and home page sections load only when somebody opens or reaches them. */
export const todayScreen = async () => ({
  Component: (await import('./components/home/TodayScreen')).TodayScreen,
});
export const moviesSection = async () => ({
  Component: (await import('./components/home/MoviesSection')).MoviesSection,
});
export const moviesPage = async () => ({
  Component: (await import('./pages/MoviesPage')).MoviesPage,
});
export const moviePage = async () => ({ Component: (await import('./pages/MoviePage')).MoviePage });
