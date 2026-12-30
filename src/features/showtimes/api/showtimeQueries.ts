import { queryOptions, useQuery, type QueryClient } from '@tanstack/react-query';
import { addDays, toCinemaDate, type CinemaDate } from '@/shared/lib/dates';
import { getSeatMap, getShowtime, getShowtimes, type ShowtimeFilters } from './showtimesApi';

export const showtimeKeys = {
  all: ['showtimes'] as const,
  list: (filters: ShowtimeFilters) => [...showtimeKeys.all, 'list', filters] as const,
  detail: (id: string) => [...showtimeKeys.all, 'detail', id] as const,
  seats: (id: string) => [...showtimeKeys.all, 'seats', id] as const,
};

function weekQuery(today: CinemaDate) {
  const filters = { from: today, to: addDays(today, 6) };
  return queryOptions({
    queryKey: showtimeKeys.list(filters),
    queryFn: ({ signal }) => getShowtimes(filters, signal),
  });
}

/** Every showing from today to six days later. The browse pages share this one answer. */
export const useWeekOfShowtimes = (today: CinemaDate) =>
  useQuery({
    ...weekQuery(today),
    select: (list) => list.items,
    refetchInterval: 5 * 60_000,
  });

/** Asks for the week while the code of the page is still loading. */
export const prefetchWeek = (client: QueryClient) =>
  client.prefetchQuery(weekQuery(toCinemaDate(new Date())));

/** Waits until there is a showing to ask about. */
export function useSeatMap(showtimeId: string | undefined) {
  return useQuery({
    queryKey: showtimeKeys.seats(showtimeId ?? ''),
    queryFn: ({ signal }) => getSeatMap(showtimeId ?? '', signal),
    enabled: Boolean(showtimeId),
  });
}

export const useShowtime = (id: string) =>
  useQuery({
    queryKey: showtimeKeys.detail(id),
    queryFn: ({ signal }) => getShowtime(id, signal),
  });

/** For choosing seats: always asks when it opens, and again every 15 seconds. */
export const useLiveSeatMap = (showtimeId: string) =>
  useQuery({
    queryKey: showtimeKeys.seats(showtimeId),
    queryFn: ({ signal }) => getSeatMap(showtimeId, signal),
    staleTime: 0,
    refetchInterval: 15_000,
  });
