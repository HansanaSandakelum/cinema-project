import {
  useInfiniteQuery,
  useMutation,
  useQuery,
  useQueryClient,
  type QueryKey,
} from '@tanstack/react-query';
import { bookingKeys, cancelBooking } from '@/features/booking';
import { showtimeKeys } from '@/features/showtimes';
import { ApiError } from '@/shared/api/errors';
import type { List } from '@/shared/api/list';
import { getMe, getMyBookings, getMyPoints, updateMe } from './accountApi';
import { accountKeys, changeMember } from './accountKeys';

const isSignedOut = (error: unknown) => error instanceof ApiError && error.code === 'NOT_SIGNED_IN';

/** The signed-in member, or null for a guest. */
export const useMe = () =>
  useQuery({
    queryKey: accountKeys.me,
    queryFn: async ({ signal }) => {
      try {
        return await getMe(signal);
      } catch (error) {
        if (isSignedOut(error)) return null;
        throw error;
      }
    },
  });

/** A list of the member that arrives page by page, newest first. */
function useOwnList<Item>(
  queryKey: QueryKey,
  load: (page: number, signal: AbortSignal) => Promise<List<Item>>,
) {
  const client = useQueryClient();
  return useInfiniteQuery({
    queryKey,
    queryFn: async ({ pageParam, signal }) => {
      try {
        return await load(pageParam, signal);
      } catch (error) {
        // The session has ended. The account then asks to sign in again.
        if (isSignedOut(error)) client.setQueryData(accountKeys.me, null);
        throw error;
      }
    },
    initialPageParam: 1,
    getNextPageParam: ({ page, pageSize, total }) =>
      page * pageSize < total ? page + 1 : undefined,
    select: ({ pages }) => pages.flatMap(({ items }) => items),
  });
}

export const useMyBookings = () => useOwnList(accountKeys.bookings, getMyBookings);
export const useMyPoints = () => useOwnList(accountKeys.points, getMyPoints);

export function useUpdateMe() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: updateMe,
    onSuccess: (member) => client.setQueryData(accountKeys.me, member),
    onError: (error) => {
      if (isSignedOut(error)) changeMember(client, null);
    },
  });
}

/** Cancels a booking of the member. Seats, points and tickets are then read again. */
export function useCancelBooking() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (reference: string) => cancelBooking(reference),
    onSuccess: (booking) => {
      client.setQueryData(bookingKeys.detail(booking.reference), booking);
      void client.invalidateQueries({ queryKey: showtimeKeys.all });
      return client.invalidateQueries({ queryKey: accountKeys.all });
    },
  });
}
