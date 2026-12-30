import type { CinemaDate } from '@/shared/lib/dates';
import { useAdminQuery } from '../../common/adminQueries';
import { getToday } from './todayApi';

export const useToday = (date: CinemaDate) =>
  useAdminQuery(['today', date], (signal) => getToday(date, signal), { refetchInterval: 60_000 });
