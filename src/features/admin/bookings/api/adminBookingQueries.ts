import { useAdminMutation, useAdminQuery } from '../../common/adminQueries';
import {
  checkIn,
  findBookings,
  getAdminBooking,
  moveSeats,
  refundBooking,
  type BookingSearch,
} from './adminBookingsApi';

export const useBookings = (search: BookingSearch) =>
  useAdminQuery(['bookings', 'list', search], (signal) => findBookings(search, signal), {
    keepOld: true,
    refetchInterval: 60_000,
  });

/** Always asks again when it opens: the ticket may have been used a second ago. */
export const useAdminBooking = (reference: string) =>
  useAdminQuery(['bookings', 'detail', reference], (signal) => getAdminBooking(reference, signal), {
    staleTime: 0,
  });

export const useCheckIn = () => useAdminMutation(checkIn);
export const useRefund = () => useAdminMutation(refundBooking);
export const useMoveSeats = () =>
  useAdminMutation(({ reference, seatIds }: { reference: string; seatIds: string[] }) =>
    moveSeats(reference, seatIds),
  );
