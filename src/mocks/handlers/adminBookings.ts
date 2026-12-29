import { bookingFilterSchema, moveSeatsInputSchema } from '@/features/admin';
import { toCinemaDate } from '@/shared/lib/dates';
import { db } from '../db/store';
import type { MockBooking } from '../db/types';
import { layout } from '../fixtures/hall';
import { toAdminBooking, undoBooking } from '../logic/bookings';
import { busySeats } from '../logic/seats';
import { MockError } from '../server/MockError';
import { found, route, toList } from '../server/route';

const squash = (text: string) => text.toLowerCase().replace(/[\s-]/g, '');
const findShowtime = (booking: MockBooking) =>
  found(
    db().showtimes.find(({ id }) => id === booking.showtimeId),
    'showing',
  );
const findBooking = (reference: string) =>
  found(
    db().bookings.find((booking) => squash(booking.reference) === squash(reference)),
    'booking',
  );

function matchesStatus(booking: MockBooking, wanted: string | undefined): boolean {
  const filter = bookingFilterSchema.optional().catch(undefined).parse(wanted);
  if (!filter) return true;
  if (filter === 'checked_in') return booking.checkedInAt !== undefined;
  if (filter === 'refund_requested') return booking.refundRequestedAt !== undefined;
  return booking.status === filter;
}

function requirePaid(booking: MockBooking) {
  if (booking.status !== 'paid') throw new MockError('NOT_ALLOWED', 'This booking is not paid');
}

function moveSeats(booking: MockBooking, seatIds: string[]) {
  requirePaid(booking);
  const showtime = findShowtime(booking);
  const own = new Set(booking.seats.map((seat) => seat.id));
  const wanted = layout.filter((seat) => seatIds.includes(seat.id));
  if (wanted.length !== booking.seats.length) {
    throw new MockError('VALIDATION_FAILED', 'Wrong number of seats', {
      seatIds: `Pick ${booking.seats.length} seats.`,
    });
  }
  const busy = busySeats(db(), showtime);
  const taken = wanted.filter(({ id }) => busy.has(id) && !own.has(id));
  if (taken.length > 0) {
    throw new MockError('SEAT_TAKEN', `Already taken: ${taken.map(({ id }) => id).join(', ')}`);
  }
  // Moving never changes what was paid.
  booking.seats = wanted.map(({ id, type }, index) => ({
    id,
    type,
    price: booking.seats[index]?.price ?? showtime.prices[type],
  }));
}

const bookings = { staff: 'bookings' } as const;

export const adminBookingsHandlers = [
  route(
    'get',
    '/admin/bookings',
    ({ query }) => {
      const q = squash(query('q') ?? '').replace(/^0(?=7)/, '+94');
      const date = query('date');
      const matches = db()
        .bookings.filter(
          (booking) =>
            (!q ||
              [booking.reference, booking.contact.name, booking.contact.mobile].some((value) =>
                squash(value).includes(q),
              )) &&
            (!date || toCinemaDate(findShowtime(booking).startsAt) === date) &&
            matchesStatus(booking, query('status')),
        )
        .sort((a, b) => b.reference.localeCompare(a.reference));
      return toList(
        matches.map((booking) => toAdminBooking(db(), booking)),
        query('page'),
      );
    },
    bookings,
  ),
  route(
    'get',
    '/admin/bookings/:reference',
    ({ param }) => toAdminBooking(db(), findBooking(param('reference'))),
    bookings,
  ),
  route(
    'post',
    '/admin/bookings/:reference/check-in',
    ({ param }) => {
      const booking = findBooking(param('reference'));
      requirePaid(booking);
      if (booking.checkedInAt) throw new MockError('NOT_ALLOWED', 'This ticket was already used');
      booking.checkedInAt = new Date().toISOString();
      return toAdminBooking(db(), booking);
    },
    bookings,
  ),
  route(
    'post',
    '/admin/bookings/:reference/move-seats',
    async ({ param, body }) => {
      const booking = findBooking(param('reference'));
      moveSeats(booking, (await body(moveSeatsInputSchema)).seatIds);
      return toAdminBooking(db(), booking);
    },
    bookings,
  ),
  route(
    'post',
    '/admin/bookings/:reference/refund',
    ({ param }) => {
      const booking = findBooking(param('reference'));
      requirePaid(booking);
      undoBooking(db(), booking, 'refunded');
      return toAdminBooking(db(), booking);
    },
    bookings,
  ),
];
