import { expect, test, vi } from 'vitest';
import { getMe, getMyBookings, getMyPoints, updateMe } from '@/features/account';
import { requestCode, signOut, verifyCode } from '@/features/auth';
import {
  cancelBooking,
  createBooking,
  createHold,
  createQuote,
  getBooking,
  getHold,
  releaseHold,
} from '@/features/booking';
import { applyForJob, askAdPrices, getPage } from '@/features/company';
import { getFood } from '@/features/food';
import { getHalls } from '@/features/hall';
import { createReminder, getMovie, getMovies } from '@/features/movies';
import { enterGiveaway, getOffers } from '@/features/offers';
import { getSeatMap, getShowtime, getShowtimes } from '@/features/showtimes';
import { sendMessage } from '@/features/visit';
import { apiRequest } from '@/shared/api/client';
import { addDays, toCinemaDate } from '@/shared/lib/dates';
import { rupees } from '@/shared/lib/money';
import { startMockServer } from '@/test/mockServer';
import * as z from 'zod';
import { forceNext } from './force';

/*
 * Every function goes through the real client, which checks each answer with its schema.
 * So a passing test also proves that the mock API follows the contract.
 */
startMockServer();

const today = () => toCinemaDate(new Date());
const contact = { name: 'Test Guest', mobile: '+94770000099', email: 'guest@example.com' };
const settle = (reference: string, result: 'pay' | 'fail' | 'leave') =>
  apiRequest(`/test-payments/${reference}/${result}`, { method: 'POST', schema: z.undefined() });

async function freeSeats(count: number) {
  const { items } = await getShowtimes({ from: addDays(today(), 2), to: addDays(today(), 2) });
  const showtime = items[0]!;
  const map = await getSeatMap(showtime.id);
  const seats = map.rows
    .slice(0, 6)
    .flatMap((row) => row.seats)
    .filter((seat) => seat.status === 'free' && !seat.accessible);
  expect(seats.length).toBeGreaterThanOrEqual(count);
  return { showtimeId: showtime.id, seatIds: seats.slice(0, count).map((seat) => seat.id) };
}
async function signIn() {
  await requestCode('+94770000001');
  return verifyCode({ mobile: '+94770000001', code: '123456' });
}
const seatStatus = async (showtimeId: string, id: string) =>
  (await getSeatMap(showtimeId)).rows.flatMap((row) => row.seats).find((seat) => seat.id === id)
    ?.status;

test('movies can be filtered by status, origin, language, genre and search', async () => {
  const titles = async (filters: Parameters<typeof getMovies>[0]) =>
    (await getMovies(filters)).items.map((movie) => movie.title);
  expect(await titles({})).toHaveLength(7);
  expect(await titles({ origin: 'local' })).toEqual(['Eda Raa', 'Eka Gei Sokari']);
  expect(await titles({ origin: 'international', status: 'showing' })).toHaveLength(3);
  expect(await titles({ language: 'Hindi' })).toEqual(['King']);
  expect(await titles({ genre: 'comedy', status: 'coming_soon' })).toEqual([
    'Ice Age: Boiling Point',
  ]);
  expect(await titles({ q: 'එදා' })).toEqual(['Eda Raa']);
  expect((await getMovie('king')).id).toBe('mov-king');
  await expect(getMovie('nothing')).rejects.toMatchObject({ code: 'NOT_FOUND', status: 404 });
});

test('seven days of showings exist, and one is sold out', async () => {
  const { items } = await getShowtimes({ from: today(), to: addDays(today(), 6) });
  expect(new Set(items.map((showing) => toCinemaDate(showing.startsAt))).size).toBe(7);
  expect(items.some((showing) => showing.availability === 'sold_out')).toBe(true);
  const king = await getShowtimes({ from: today(), to: addDays(today(), 6), movieId: 'mov-king' });
  expect(king.items.every((showing) => showing.movieId === 'mov-king')).toBe(true);
  expect(await getShowtime(items[0]!.id)).toEqual(items[0]);
});

test('the seat map follows the sample hall', async () => {
  const { items } = await getShowtimes({ from: today(), to: today() });
  const { rows } = await getSeatMap(items[0]!.id);
  expect(rows.map((row) => row.seats.length)).toEqual(Array(8).fill(14));
  const seats = rows.flatMap((row) => row.seats);
  expect(seats.filter((seat) => seat.accessible).map((seat) => seat.id)).toEqual(['A1', 'A14']);
  expect(seats.filter((seat) => seat.gapBefore).map((seat) => seat.number)).toContain(5);
  expect(rows[6]!.seats.every((seat) => seat.type === 'premium')).toBe(true);
});

test('hall, food, offers, pages and forms answer', async () => {
  expect((await getHalls()).items).toHaveLength(1);
  expect((await getFood()).items.find((item) => item.id === 'fish-buns')?.available).toBe(false);
  expect((await getOffers()).items.length).toBeGreaterThan(0);
  for (const slug of ['about', 'terms', 'privacy', 'refunds']) await getPage(slug);
  await createReminder({ movieId: 'mov-narnia', mobile: contact.mobile });
  await sendMessage({ ...contact, message: 'Hello' });
  await askAdPrices({ name: 'A', company: 'B', email: contact.email, message: 'Hello' });
  await applyForJob({ ...contact, job: 'Front of house', message: 'Hello' });
  await expect(
    createReminder({ movieId: 'mov-narnia', mobile: '0771234567' }),
  ).rejects.toMatchObject({
    code: 'VALIDATION_FAILED',
    fieldErrors: { mobile: 'Enter all 10 digits, starting with 0.' },
  });
});

test('a guest books, pays and gets a ticket that nobody else can open', async () => {
  const seats = await freeSeats(2);
  const hold = await createHold(seats);
  expect(await getHold(hold.id)).toEqual(hold);
  expect(await seatStatus(seats.showtimeId, seats.seatIds[0]!)).toBe('held');
  await expect(createHold(seats)).rejects.toMatchObject({ code: 'SEAT_TAKEN' });

  const food = [{ id: 'soft-drink', quantity: 2 }];
  const quote = await createQuote({ holdId: hold.id, food, promoCode: 'test10' });
  expect(quote.discount).toEqual(rupees(330));
  expect(quote.total).toEqual(rupees(2970));

  const input = { holdId: hold.id, food, pickup: 'before' as const, contact };
  const created = await createBooking(input, 'key-1');
  // A double tap sends the same key and must not make a second booking.
  expect(await createBooking(input, 'key-1')).toEqual(created);

  const { reference, accessToken } = created;
  expect((await getBooking(reference, accessToken)).status).toBe('pending');
  await settle(reference, 'pay');
  const paid = await getBooking(reference, accessToken);
  expect(paid).toMatchObject({ status: 'paid', total: rupees(3300) });
  expect(paid.qrPayload).toContain(reference);
  expect(await seatStatus(seats.showtimeId, seats.seatIds[0]!)).toBe('sold');
  await expect(getBooking(reference)).rejects.toMatchObject({ code: 'NOT_ALLOWED' });

  expect((await cancelBooking(reference, accessToken)).status).toBe('cancelled');
  expect(await seatStatus(seats.showtimeId, seats.seatIds[0]!)).toBe('free');
});

test('a failed payment can be tried again while the hold lasts', async () => {
  const hold = await createHold(await freeSeats(1));
  const input = { holdId: hold.id, food: [], contact };
  const first = await createBooking(input, 'key-a');
  await settle(first.reference, 'fail');
  expect((await getBooking(first.reference, first.accessToken)).status).toBe('failed');
  const second = await createBooking(input, 'key-b');
  await settle(second.reference, 'pay');
  expect((await getBooking(second.reference, second.accessToken)).status).toBe('paid');
});

test('a hold ends after ten minutes and frees the seats', async () => {
  vi.useFakeTimers({ toFake: ['Date'] });
  try {
    const seats = await freeSeats(1);
    const hold = await createHold(seats);
    const booking = await createBooking({ holdId: hold.id, food: [], contact }, 'key-late');
    vi.setSystemTime(Date.now() + 10 * 60_000);
    await expect(getHold(hold.id)).rejects.toMatchObject({ code: 'HOLD_EXPIRED' });
    expect(await seatStatus(seats.showtimeId, seats.seatIds[0]!)).toBe('free');
    // Paying too late must not take money for seats that are gone.
    await settle(booking.reference, 'pay');
    expect((await getBooking(booking.reference, booking.accessToken)).status).toBe('failed');
  } finally {
    vi.useRealTimers();
  }
});

test('refuses too many seats, unknown codes, sold-out food and points without an account', async () => {
  const { showtimeId } = await freeSeats(1);
  const seatIds = ['A', 'B'].flatMap((row) => [2, 3, 4, 5, 6, 7].map((seat) => `${row}${seat}`));
  await expect(createHold({ showtimeId, seatIds })).rejects.toMatchObject({ code: 'SEAT_LIMIT' });

  const { id: holdId } = await createHold(await freeSeats(1));
  const quote = (extra: object) => createQuote({ holdId, food: [], ...extra });
  await expect(quote({ promoCode: 'NOPE' })).rejects.toMatchObject({ code: 'PROMO_INVALID' });
  await expect(quote({ pointsToUse: 5 })).rejects.toMatchObject({ code: 'NOT_SIGNED_IN' });
  await expect(quote({ food: [{ id: 'fish-buns', quantity: 1 }] })).rejects.toMatchObject({
    code: 'VALIDATION_FAILED',
  });
  await signIn();
  await expect(quote({ pointsToUse: 5000 })).rejects.toMatchObject({ code: 'POINTS_NOT_ENOUGH' });
});

test('a released hold frees its seats at once', async () => {
  const seats = await freeSeats(1);
  const hold = await createHold(seats);
  await releaseHold(hold.id);
  expect(await seatStatus(seats.showtimeId, seats.seatIds[0]!)).toBe('free');
});

test('a showing that has started cannot be booked', async () => {
  const seats = await freeSeats(1);
  const { startsAt } = await getShowtime(seats.showtimeId);
  vi.useFakeTimers({ toFake: ['Date'], now: Date.parse(startsAt) + 1000 });
  try {
    await expect(createHold(seats)).rejects.toMatchObject({ code: 'SHOWTIME_STARTED' });
  } finally {
    vi.useRealTimers();
  }
});

test('a member signs in, uses points and earns new ones', async () => {
  await expect(getMe()).rejects.toMatchObject({ code: 'NOT_SIGNED_IN', status: 401 });
  await requestCode('+94770000001');
  await expect(verifyCode({ mobile: '+94770000001', code: '000000' })).rejects.toMatchObject({
    code: 'VALIDATION_FAILED',
  });
  const member = await signIn();
  expect(member.points).toBe(640);
  expect((await getMyPoints()).items[0]?.balance).toBe(640);
  expect((await getMyBookings()).items.length).toBeGreaterThan(1);

  const hold = await createHold(await freeSeats(1));
  const input = { holdId: hold.id, food: [], pointsToUse: 200, contact };
  expect((await createQuote(input)).total).toEqual(rupees(1000));
  const { reference } = await createBooking(input, 'key-points');
  await settle(reference, 'pay');
  expect((await getBooking(reference)).status).toBe('paid');
  expect((await getMe()).points).toBe(640 - 200 + 36);

  expect((await updateMe({ name: 'Nadeesha Perera' })).name).toBe('Nadeesha Perera');
  await enterGiveaway('win-ice-age-seats');
  await signOut();
  await expect(getMe()).rejects.toMatchObject({ code: 'NOT_SIGNED_IN' });
});

test('a new number joins, and asking for many codes is stopped', async () => {
  const mobile = '+94711111111';
  await requestCode(mobile);
  expect((await verifyCode({ mobile, code: '123456' })).points).toBe(0);
  for (let count = 0; count < 4; count++) await requestCode(mobile);
  await expect(requestCode(mobile)).rejects.toMatchObject({ code: 'RATE_LIMITED', status: 429 });
});

test('the development panel can break one request', async () => {
  const seats = await freeSeats(2);
  forceNext('seatTaken');
  await expect(createHold(seats)).rejects.toMatchObject({
    code: 'SEAT_TAKEN',
    fieldErrors: { seatIds: seats.seatIds[1] },
  });
  expect(await seatStatus(seats.showtimeId, seats.seatIds[1]!)).toBe('sold');

  forceNext('fail');
  await expect(getHalls()).rejects.toMatchObject({ status: 500, code: 'UNKNOWN' });
  await getHalls();

  const hold = await createHold({ ...seats, seatIds: seats.seatIds.slice(0, 1) });
  forceNext('expireHold');
  await expect(getHold(hold.id)).rejects.toMatchObject({ code: 'HOLD_EXPIRED' });
});
