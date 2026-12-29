import { useQuery } from '@tanstack/react-query';
import { addDays, type CinemaDate } from '@/shared/lib/dates';
import { getSeatMap, getShowtime, getShowtimes, type ShowtimeFilters } from './showtimesApi';

export const showtimeKeys = {
  all: ['showtimes'] as const,
  list: (filters: ShowtimeFilters) => [...showtimeKeys.all, 'list', filters] as const,
  detail: (id: string) => [...showtimeKeys.all, 'detail', id] as const,
  seats: (id: string) => [...showtimeKeys.all, 'seats', id] as const,
};

/** Every showing from today to six days later. The browse pages share this one answer. */
export function useWeekOfShowtimes(today: CinemaDate) {
  const filters = { from: today, to: addDays(today, 6) };
  return useQuery({
    queryKey: showtimeKeys.list(filters),
    queryFn: ({ signal }) => getShowtimes(filters, signal),
    select: (list) => list.items,
    refetchInterval: 5 * 60_000,
  });
}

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
