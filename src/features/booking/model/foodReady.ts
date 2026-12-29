import { site } from '@/config/site';
import { formatTime } from '@/shared/lib/dates';

/** When food is ready for people who pick it up before the movie. */
export const foodReadyAt = (startsAt: string): string =>
  formatTime(new Date(Date.parse(startsAt) - site.foodReadyMinutes * 60_000));
