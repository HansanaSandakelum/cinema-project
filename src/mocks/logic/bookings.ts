import type { AdminBooking } from '@/features/admin';
import type { Booking } from '@/features/booking';
import { toCinemaDate } from '@/shared/lib/dates';
import { nextId } from '../db/store';
import type { MockBooking, MockMember, MockState } from '../db/types';
import { hall } from '../fixtures/hall';
import { found } from '../server/route';
import { toShowtime } from './seats';

export function toBooking(state: MockState, booking: MockBooking): Booking {
  const { reference, status, seats, food, pickup, total, createdAt, accessToken } = booking;
  const showtime = found(
    state.showtimes.find(({ id }) => id === booking.showtimeId),
    'showing',
  );
  const movie = found(
    state.movies.find(({ id }) => id === showtime.movieId),
    'movie',
  );
  return {
    reference,
    status,
    showtime: toShowtime(state, showtime),
    movie,
    hall,
    seats,
    food,
    ...(pickup && { pickup }),
    total,
    ...(status === 'paid' && { qrPayload: `TEST:${reference}:${accessToken.slice(0, 8)}` }),
    createdAt,
  };
}

export const toAdminBooking = (state: MockState, booking: MockBooking): AdminBooking => ({
  ...toBooking(state, booking),
  contact: booking.contact,
  isMember: booking.memberId !== undefined,
  ...(booking.checkedInAt && { checkedInAt: booking.checkedInAt }),
  ...(booking.refundRequestedAt && { refundRequestedAt: booking.refundRequestedAt }),
});

export function addPoints(state: MockState, member: MockMember, change: number, reason: string) {
  if (change === 0) return;
  member.points = Math.max(0, member.points + change);
  (state.points[member.id] ??= []).unshift({
    id: nextId('pts'),
    description: reason,
    date: toCinemaDate(new Date()),
    change,
    balance: member.points,
  });
}

const memberOf = (state: MockState, booking: MockBooking) =>
  state.members.find(({ id }) => id === booking.memberId);

function moveStock(state: MockState, booking: MockBooking, direction: 1 | -1) {
  for (const { id, quantity } of booking.food) {
    const item = state.food.find((candidate) => candidate.id === id);
    if (!item || item.stock === null) continue;
    item.stock = Math.max(0, item.stock + direction * quantity);
    item.available = item.stock > 0;
  }
}

/** What happens when the payment provider reports back. */
export function settlePayment(state: MockState, booking: MockBooking, paid: boolean) {
  if (booking.status !== 'pending') return;
  const hold = state.holds.find(({ id }) => id === booking.holdId);
  const stillHeld = hold !== undefined && new Date(hold.expiresAt).getTime() > Date.now();
  // Money for seats that are no longer held would be a mistake, so that payment fails.
  if (!paid || !stillHeld) {
    booking.status = 'failed';
    return;
  }
  booking.status = 'paid';
  state.holds = state.holds.filter(({ id }) => id !== hold.id);
  moveStock(state, booking, -1);
  const member = memberOf(state, booking);
  if (!member) return;
  addPoints(state, member, -booking.pointsUsed, `Spent on ${booking.reference}`);
  addPoints(state, member, booking.pointsEarned, `Booking ${booking.reference}`);
}

/** Gives back the seats, the food and the points. */
export function undoBooking(
  state: MockState,
  booking: MockBooking,
  status: 'cancelled' | 'refunded',
) {
  if (booking.status !== 'paid') return;
  booking.status = status;
  delete booking.refundRequestedAt;
  moveStock(state, booking, 1);
  const member = memberOf(state, booking);
  if (!member) return;
  const change = booking.pointsUsed - booking.pointsEarned;
  addPoints(state, member, change, `Refund of ${booking.reference}`);
}
