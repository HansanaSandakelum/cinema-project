import {
  bookingInputSchema,
  holdInputSchema,
  quoteInputSchema,
  type Hold,
} from '@/features/booking';
import { site } from '@/config/site';
import { db, nextId } from '../db/store';
import type { MockBooking } from '../db/types';
import { takeForced } from '../force';
import { layout } from '../fixtures/hall';
import { settlePayment, toBooking, undoBooking } from '../logic/bookings';
import { priceBooking } from '../logic/quote';
import { busySeats } from '../logic/seats';
import { MockError } from '../server/MockError';
import { currentMember, found, route, type Call } from '../server/route';

const MINUTE = 60_000;
const HOLD_MINUTES = 10;
/** The real limit is still "[2 hours]". */
const CANCEL_HOURS = 2;

const findShowtime = (id: string) =>
  found(
    db().showtimes.find((showtime) => showtime.id === id && !showtime.removed),
    'showing',
  );

function findHold(id: string): Hold {
  if (takeForced('expireHold')) {
    db().holds.forEach((hold) => (hold.expiresAt = new Date(Date.now() - 1000).toISOString()));
  }
  const hold = db().holds.find((candidate) => candidate.id === id);
  if (!hold || new Date(hold.expiresAt).getTime() <= Date.now()) {
    throw new MockError('HOLD_EXPIRED', 'The seats are no longer held');
  }
  return hold;
}

function createHold(showtimeId: string, wanted: string[]): Hold {
  const showtime = findShowtime(showtimeId);
  const seatIds = [...new Set(wanted)];
  if (new Date(showtime.startsAt).getTime() <= Date.now()) {
    throw new MockError('SHOWTIME_STARTED', 'This showing has started');
  }
  if (seatIds.length > site.maxSeatsPerBooking) {
    throw new MockError('SEAT_LIMIT', `At most ${site.maxSeatsPerBooking} seats`);
  }
  if (seatIds.some((id) => !layout.some((seat) => seat.id === id))) {
    throw new MockError('VALIDATION_FAILED', 'Unknown seat', { seatIds: 'Pick seats on the map.' });
  }
  // Someone else really takes the last seat, so that the map shows it as sold afterwards.
  if (takeForced('seatTaken')) showtime.crowd.push(...seatIds.slice(-1));

  const busy = busySeats(db(), showtime);
  const taken = seatIds.filter((id) => busy.has(id));
  if (taken.length > 0) {
    throw new MockError('SEAT_TAKEN', `Already taken: ${taken.join(', ')}`, {
      seatIds: taken.join(', '),
    });
  }
  const expiresAt = new Date(Date.now() + HOLD_MINUTES * MINUTE).toISOString();
  const hold: Hold = { id: nextId('hold'), showtimeId, seatIds, expiresAt };
  db().holds.push(hold);
  return hold;
}

/** The owner's session or the guest token opens a booking. Nothing else does. */
function findOwnBooking({ param, header }: Call): MockBooking {
  const booking = found(
    db().bookings.find((candidate) => candidate.reference === param('reference')),
    'booking',
  );
  const member = currentMember();
  const isOwner = member !== undefined && booking.memberId === member.id;
  if (!isOwner && header('X-Booking-Token') !== booking.accessToken) {
    throw new MockError('NOT_ALLOWED', 'This booking belongs to someone else');
  }
  return booking;
}

const created = ({ reference, accessToken }: MockBooking) => ({
  reference,
  accessToken,
  paymentRedirectUrl: `/test-payment/${reference}`,
});

async function createBooking({ body, header }: Call) {
  const input = await body(bookingInputSchema);
  const key = header('Idempotency-Key');
  if (!key) throw new MockError('VALIDATION_FAILED', 'The Idempotency-Key header is missing');
  const earlier = db().bookings.find(({ reference }) => reference === db().bookingKeys[key]);
  if (earlier) return created(earlier);

  const hold = findHold(input.holdId);
  if (takeForced('seatTaken')) throw new MockError('SEAT_TAKEN', 'A seat was taken');
  const member = currentMember();
  const showtime = findShowtime(hold.showtimeId);
  const { quote, seats, food } = priceBooking(db(), showtime, hold.seatIds, input, member);
  const booking: MockBooking = {
    reference: `YC${++db().counter}`,
    accessToken: crypto.randomUUID(),
    status: 'pending',
    showtimeId: showtime.id,
    holdId: hold.id,
    memberId: member?.id,
    contact: input.contact,
    seats,
    food,
    pickup: input.pickup,
    total: quote.total,
    pointsUsed: quote.pointsUsed,
    pointsEarned: quote.pointsEarned,
    createdAt: new Date().toISOString(),
  };
  db().bookings.push(booking);
  db().bookingKeys[key] = booking.reference;
  return created(booking);
}

function cancelBooking(call: Call) {
  const booking = findOwnBooking(call);
  const start = new Date(
    found(
      db().showtimes.find(({ id }) => id === booking.showtimeId),
      'showing',
    ).startsAt,
  ).getTime();
  if (booking.status !== 'paid') throw new MockError('NOT_ALLOWED', 'This booking is not active');
  if (start - Date.now() < CANCEL_HOURS * 60 * MINUTE) {
    throw new MockError('NOT_ALLOWED', 'It is too late to cancel this booking');
  }
  undoBooking(db(), booking, 'cancelled');
  return toBooking(db(), booking);
}

export const bookingHandlers = [
  route('post', '/holds', async ({ body }) => {
    const { showtimeId, seatIds } = await body(holdInputSchema);
    return createHold(showtimeId, seatIds);
  }),
  route('get', '/holds/:id', ({ param }) => findHold(param('id'))),
  route('delete', '/holds/:id', ({ param }) => {
    db().holds = db().holds.filter(({ id }) => id !== param('id'));
  }),
  route('post', '/quotes', async ({ body }) => {
    const input = await body(quoteInputSchema);
    const hold = findHold(input.holdId);
    const showtime = findShowtime(hold.showtimeId);
    return priceBooking(db(), showtime, hold.seatIds, input, currentMember()).quote;
  }),
  route('post', '/bookings', createBooking),
  route('get', '/bookings/:reference', (call) => toBooking(db(), findOwnBooking(call))),
  route('post', '/bookings/:reference/cancel', cancelBooking),

  // Not part of the contract. It stands in for the message a payment provider sends.
  route('post', '/test-payments/:reference/:result', ({ param }) => {
    const booking = found(
      db().bookings.find(({ reference }) => reference === param('reference')),
      'booking',
    );
    if (param('result') !== 'leave') settlePayment(db(), booking, param('result') === 'pay');
  }),
];
