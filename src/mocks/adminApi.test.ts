import { expect, test } from 'vitest';
import {
  addFood,
  addMovie,
  addOffer,
  addShowtime,
  canUse,
  changePoints,
  checkIn,
  copyWeek,
  findBookings,
  findClash,
  findMembers,
  getAdminBooking,
  getAdminFood,
  getAdminMember,
  getAdminMovies,
  getAdminOffers,
  getSchedule,
  getStaff,
  getStaffMe,
  getToday,
  inviteStaff,
  moveSeats,
  refundBooking,
  removeShowtime,
  updateFood,
  updateMovie,
  updateOffer,
  updateShowtime,
  updateStaff,
  uploadImage,
} from '@/features/admin';
import { getFood } from '@/features/food';
import { getMovies } from '@/features/movies';
import { getSeatMap, getShowtimes } from '@/features/showtimes';
import { addDays, fromCinemaTime, toCinemaDate } from '@/shared/lib/dates';
import { rupees } from '@/shared/lib/money';
import { startMockServer } from '@/test/mockServer';
import { db } from './db/store';

startMockServer();

const today = () => toCinemaDate(new Date());
const prices = { standard: rupees(1200), premium: rupees(1800) };
const input = (startsAt: string, movieId = 'mov-sokari') => ({
  movieId,
  hallId: 'hall-1',
  startsAt,
  format: '2D' as const,
  prices,
});

test('today adds up', async () => {
  const day = await getToday(today());
  expect(day.seatsTotal).toBe(day.showings.length * 112);
  expect(day.seatsSold).toBe(
    day.showings.reduce((sum, showing) => sum + showing.showtime.seatsSold, 0),
  );
  expect(day.ticketSales.amount).toBeGreaterThan(0);
  expect(day.attention.map((item) => item.kind)).toEqual(
    expect.arrayContaining(['refund_requests', 'low_stock']),
  );
});

test('a clash names the other showing, and a free slot reaches the public site', async () => {
  const day = addDays(today(), 10);
  const at = (hour: number, minute = 0) => fromCinemaTime(day, hour * 60 + minute);
  await addShowtime(input(at(10)));
  // Eka Gei Sokari ends at 11:50, and cleaning ends at 12:10.
  await expect(addShowtime(input(at(12, 5), 'mov-king'))).rejects.toMatchObject({
    code: 'SCHEDULE_CLASH',
    fieldErrors: { startsAt: expect.stringContaining('Eka Gei Sokari at 10:00') as string },
  });
  const added = await addShowtime(input(at(12, 10), 'mov-king'));
  expect((await getShowtimes({ from: day, to: day })).items.map(({ id }) => id)).toContain(
    added.id,
  );

  // Moving a showing does not clash with itself.
  const moved = await updateShowtime(added.id, { startsAt: at(12, 30) });
  expect(moved.startsAt).toBe(at(12, 30));
  expect(await removeShowtime(added.id)).toEqual({ refundedBookings: 0 });
  expect((await getShowtimes({ from: day, to: day })).items).toHaveLength(1);
});

test('clash detection counts cleaning on both sides and ignores other halls', () => {
  const slot = (startsAt: string, endsAt: string, hallId = 'h') => ({ hallId, startsAt, endsAt });
  const other = { id: 'x', ...slot('2027-01-01T10:00:00Z', '2027-01-01T12:00:00Z') };
  const clash = (start: string, end: string, hall?: string) =>
    findClash(slot(`2027-01-01T${start}:00Z`, `2027-01-01T${end}:00Z`, hall), [other])?.id;
  expect(clash('12:19', '13:00')).toBe('x');
  expect(clash('12:20', '13:00')).toBeUndefined();
  expect(clash('08:00', '09:41')).toBe('x');
  expect(clash('08:00', '09:40')).toBeUndefined();
  expect(clash('10:30', '11:00', 'other')).toBeUndefined();
});

test('copying a week skips nothing in an empty week and everything the second time', async () => {
  const from = today();
  const { items } = await getSchedule(from, addDays(from, 6));
  expect(await copyWeek(from)).toEqual({ created: items.length, skipped: 0 });
  expect(await copyWeek(from)).toEqual({ created: 0, skipped: items.length });
});

test('box office finds, checks in, moves and refunds a booking', async () => {
  const byName = await findBookings({ q: 'nadeesha', date: today() });
  expect(byName.items).toHaveLength(1);
  const { reference, showtime, total } = byName.items[0]!;
  expect(total).toEqual(rupees(4150));
  expect((await findBookings({ q: '0770000001' })).total).toBe(3);
  expect((await findBookings({ status: 'refund_requested' })).items).toHaveLength(1);
  expect((await getAdminBooking('yc 4827')).reference).toBe('YC4827');

  const map = await getSeatMap(showtime.id);
  const free = map.rows.flatMap((row) => row.seats).filter((seat) => seat.status === 'free');
  const target = free.slice(0, 2).map((seat) => seat.id);
  await expect(moveSeats(reference, target.slice(0, 1))).rejects.toMatchObject({
    code: 'VALIDATION_FAILED',
  });
  expect((await moveSeats(reference, target)).seats.map((seat) => seat.id)).toEqual(target);

  expect((await checkIn(reference)).checkedInAt).toBeDefined();
  await expect(checkIn(reference)).rejects.toMatchObject({ code: 'NOT_ALLOWED' });
  expect((await refundBooking(reference)).status).toBe('refunded');
  expect((await getAdminMember('mem-1')).points).toBe(640 - 123);
});

test('food at zero stock leaves the website and comes back with new stock', async () => {
  const onSale = async (id: string) =>
    (await getFood()).items.find((item) => item.id === id)?.available;
  await updateFood('soft-drink', { stock: 0 });
  expect(await onSale('soft-drink')).toBe(false);
  await updateFood('soft-drink', { stock: 5 });
  expect(await onSale('soft-drink')).toBe(true);
  await updateFood('soft-drink', { onSale: false });
  expect(await onSale('soft-drink')).toBe(false);
  await addFood({
    name: 'Tea',
    description: '',
    price: rupees(300),
    category: 'coffee_tea',
    stock: null,
    soldAt: 'counter',
    onSale: true,
  });
  expect((await getAdminFood()).items).toHaveLength(19);
  expect((await getFood()).items).toHaveLength(18);
});

test('movies, posters and offers can be added and changed', async () => {
  const { url } = await uploadImage(new File(['x'], 'poster.png', { type: 'image/png' }));
  expect(url).toMatch(/^data:image\/png/);
  await expect(uploadImage(new File(['x'], 'a.txt', { type: 'text/plain' }))).rejects.toMatchObject(
    { code: 'VALIDATION_FAILED' },
  );
  const movie = await addMovie({
    title: 'King',
    synopsis: '',
    genres: ['Drama'],
    language: 'Tamil',
    subtitles: [],
    durationMin: 100,
    releaseDate: today(),
    originCountry: 'IN',
    status: 'showing',
    posterUrl: url,
    cast: [],
    featured: false,
  });
  expect(movie.slug).toMatch(/^king-/);
  await updateMovie(movie.id, { featured: true });
  expect((await getAdminMovies()).items.find(({ id }) => id === movie.id)?.featured).toBe(true);
  expect((await getMovies({ language: 'Tamil', origin: 'local' })).items).toEqual([]);

  const offer = await addOffer({
    title: 'New',
    description: '',
    valueLabel: '',
    howItApplies: '',
    membersOnly: false,
  });
  expect(offer.state).toBe('live');
  const ended = await updateOffer(offer.id, { endsAt: new Date(Date.now() - 1000).toISOString() });
  expect(ended.state).toBe('ended');
  expect((await getAdminOffers()).items.map(({ state }) => state)).toContain('ended');
});

test('points need a reason and never go below zero', async () => {
  expect((await findMembers('0042 118')).items[0]?.name).toBe('Nadeesha P.');
  await expect(changePoints('mem-1', { change: 5, reason: ' ' })).rejects.toMatchObject({
    code: 'VALIDATION_FAILED',
  });
  await expect(changePoints('mem-1', { change: -900, reason: 'Fix' })).rejects.toMatchObject({
    code: 'POINTS_NOT_ENOUGH',
  });
  const member = await changePoints('mem-1', { change: 50, reason: 'Sorry for the delay' });
  expect(member.points).toBe(690);
  expect(member.pointsHistory[0]).toMatchObject({ change: 50, balance: 690 });
});

test('roles are enforced, and one manager always stays', async () => {
  const person = await inviteStaff({ name: 'New', email: 'new@example.com', role: 'kitchen' });
  expect(person.status).toBe('invited');
  await updateStaff(person.id, { role: 'marketing' });
  expect((await getStaff()).items).toHaveLength(6);
  await expect(updateStaff('staff-1', { role: 'kitchen' })).rejects.toMatchObject({
    code: 'NOT_ALLOWED',
  });

  db().session.staffId = 'staff-4';
  expect((await getStaffMe()).role).toBe('kitchen');
  await getAdminFood();
  await expect(getStaff()).rejects.toMatchObject({ code: 'NOT_ALLOWED', status: 403 });
  db().session.staffId = undefined;
  await expect(getStaffMe()).rejects.toMatchObject({ code: 'NOT_SIGNED_IN', status: 401 });

  expect(canUse('manager', 'staff')).toBe(true);
  expect(canUse('box_office', 'bookings')).toBe(true);
  expect(canUse('box_office', 'members')).toBe(false);
});
