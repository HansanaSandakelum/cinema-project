import { useTranslation } from 'react-i18next';
import { formatDuration, formatShortDay, type CinemaDate } from '@/shared/lib/dates';
import { categoryOf } from '../model/catalogue';
import type { Movie } from '../model/schemas';

/** "Action, 2h 30m, English". A length that is not known is left out. */
export const movieFacts = (movie: Movie): string =>
  [categoryOf(movie), movie.durationMin && formatDuration(movie.durationMin), movie.language]
    .filter(Boolean)
    .join(', ');

/** "Today" or "Sat 26" */
export function useDayName(today: CinemaDate) {
  const { t } = useTranslation();
  return (date: CinemaDate) => (date === today ? t('today') : formatShortDay(date));
}
