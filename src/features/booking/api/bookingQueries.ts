import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { showtimeKeys } from '@/features/showtimes';
import { createLogger } from '@/shared/lib/logger';
import type { BookingInput, Hold, QuoteInput } from '../model/schemas';
import { useBookingStore } from '../model/store';
import {
  createBooking,
  createHold,
  createQuote,
  getBooking,
  getHold,
  releaseHold,
} from './bookingApi';
import { bookingKeys } from './bookingKeys';

const log = createLogger('booking');

export const useHold = (id: string | null) =>
  useQuery({
    queryKey: bookingKeys.hold(id ?? ''),
    queryFn: ({ signal }) => getHold(id ?? '', signal),
    enabled: id !== null,
  });

/**
 * Holds the chosen seats. An earlier hold for the same seats is used again. A hold for other
 * seats is given back first, because its seats would block this person too.
 */
export function useReserveSeats(showtimeId: string) {
  const client = useQueryClient();
  const change = useBookingStore((store) => store.change);
  return useMutation({
    mutationFn: async ({ seatIds, earlier }: { seatIds: string[]; earlier: Hold | undefined }) => {
      if (earlier) {
        const isSame =
          earlier.seatIds.length === seatIds.length &&
          seatIds.every((id) => earlier.seatIds.includes(id));
        // The server says whether it still counts.
        if (isSame) {
          const current = await getHold(earlier.id).catch(() => undefined);
          if (current) return current;
        } else await releaseHold(earlier.id).catch(() => undefined);
        change(showtimeId, { holdId: null });
      }
      return createHold({ showtimeId, seatIds });
    },
    onSuccess: (hold) => {
      client.setQueryData(bookingKeys.hold(hold.id), hold);
      change(showtimeId, { holdId: hold.id });
      log.debug('hold created');
    },
    // Somebody was faster. The new map shows which seat is gone.
    onError: () => client.refetchQueries({ queryKey: showtimeKeys.seats(showtimeId) }),
  });
}

/** Moves the choices to another showing, and gives the seats of the old one back. */
export function useMoveBooking() {
  const client = useQueryClient();
  const moveDraft = useBookingStore((store) => store.moveDraft);
  return (from: string, to: string) => {
    const { drafts } = useBookingStore.getState();
    if (!drafts[from]) return;
    const holds = [drafts[from].holdId, drafts[to]?.holdId].filter((id) => id != null);
    moveDraft(from, to);
    // A hold ends by itself anyway, so a failure here changes nothing for the person.
    void Promise.all(holds.map((id) => releaseHold(id).catch(() => undefined))).then(() =>
      client.invalidateQueries({ queryKey: showtimeKeys.all }),
    );
  };
}

/** What the server asks for these seats, this food, this code and these points. */
export const useQuote = (input: QuoteInput | null) =>
  useQuery({
    queryKey: bookingKeys.quote(input ?? { holdId: '', food: [] }),
    queryFn: ({ signal }) => createQuote(input ?? { holdId: '', food: [] }, signal),
    enabled: input !== null,
    staleTime: 0,
    // The last total stays on screen while a new one is on its way, but only for the same seats.
    placeholderData: (last, query) => (query?.queryKey[2] === input?.holdId ? last : undefined),
  });

/** Tries a code or a number of points. Only what the server accepts becomes part of the quote. */
export function useTryQuote() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (input: QuoteInput) => createQuote(input),
    onSuccess: (quote, input) => client.setQueryData(bookingKeys.quote(input), quote),
  });
}

export function useStartPayment(showtimeId: string) {
  const sentToPay = useBookingStore((store) => store.sentToPay);
  return useMutation({
    mutationFn: ({ input, key }: { input: BookingInput; key: string }) => createBooking(input, key),
    onSuccess: (booking) => {
      sentToPay(showtimeId, booking);
      log.debug('sent to the payment page');
    },
  });
}

/** `checkEvery` asks again while the payment is not decided. */
export function useBooking(reference: string | null, checkEvery: number | false = false) {
  const token = useBookingStore(({ tokens }) => tokens[reference ?? '']);
  return useQuery({
    queryKey: bookingKeys.detail(reference ?? ''),
    queryFn: ({ signal }) => getBooking(reference ?? '', token, signal),
    enabled: reference !== null,
    staleTime: 0,
    refetchInterval: ({ state }) =>
      !state.data || state.data.status === 'pending' ? checkEvery : false,
  });
}

/** Gives the seats back at once, for example after the server refused the booking. */
export function useGiveBackSeats(showtimeId: string) {
  const change = useBookingStore((store) => store.change);
  return useMutation({
    // The hold ends by itself anyway, so a failure here changes nothing for the person.
    mutationFn: (holdId: string) => releaseHold(holdId).catch(() => undefined),
    onSettled: () => change(showtimeId, { holdId: null }),
  });
}
