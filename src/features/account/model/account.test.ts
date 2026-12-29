import { expect, test } from 'vitest';
import type { Booking } from '@/features/booking';
import { detailsSchema, toUpdate } from './detailsForm';
import { dayOf, sortVisits } from './visits';

// 5:30 pm on 29 December in Colombo.
const now = Date.parse('2026-12-29T12:00:00Z');
const booking = (reference: string, startsAt: string, status: Booking['status'] = 'paid') =>
  ({
    reference,
    status,
    showtime: {
      startsAt,
      endsAt: new Date(Date.parse(startsAt) + 2 * 3_600_000).toISOString(),
    },
  }) as Booking;
const names = (bookings: Booking[]) => bookings.map(({ reference }) => reference);

test('bookings are split into what comes, what is over, and the rest', () => {
  const { upcoming, past, other } = sortVisits(
    [
      booking('last week', '2026-12-22T12:00:00Z'),
      booking('tomorrow', '2026-12-30T12:00:00Z'),
      booking('running', '2026-12-29T11:00:00Z'),
      booking('last month', '2026-11-22T12:00:00Z'),
      booking('given back', '2026-12-31T12:00:00Z', 'cancelled'),
      booking('not paid', '2026-12-31T12:00:00Z', 'failed'),
      booking('waiting', '2027-01-02T12:00:00Z', 'pending'),
    ],
    now,
  );
  // A movie that is running is still the next visit.
  expect(names(upcoming)).toEqual(['running', 'tomorrow']);
  expect(names(past)).toEqual(['last week', 'last month']);
  expect(names(other)).toEqual(['waiting', 'given back']);
});

test.each([
  ['2026-12-29T08:00:00Z', { word: 'today' }],
  ['2026-12-29T13:45:00Z', { word: 'tonight' }],
  // Already the next day in Colombo.
  ['2026-12-29T19:00:00Z', { word: 'tomorrow' }],
  ['2027-01-01T13:45:00Z', { date: 'Friday 1 January' }],
])('names the day of %s', (startsAt, expected) => {
  expect(dayOf(startsAt, now)).toEqual(expected);
});

test('email and birthday can stay empty, but not be emptied', () => {
  const empty = { name: 'Test', email: '', birthday: '', notifyNewTickets: true };
  expect(detailsSchema({}).safeParse(empty).success).toBe(true);
  expect(toUpdate(empty)).toEqual({ name: 'Test', notifyNewTickets: true });
  expect(detailsSchema({ email: 'a@example.com' }).safeParse(empty).success).toBe(false);
  expect(detailsSchema({ birthday: '1995-05-24' }).safeParse(empty).success).toBe(false);
  for (const birthday of ['2999-01-01', '1200-01-01', 'May'])
    expect(detailsSchema({}).safeParse({ ...empty, birthday }).success).toBe(false);
});
