import { act, fireEvent, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import {
  bookingLayout,
  createHold,
  foodPage,
  paymentPage,
  returnPage,
  seatsPage,
  ticketPage,
} from '@/features/booking';
import { db } from '@/mocks/db/store';
import { leaveTo } from '@/shared/lib/leaveTo';
import { rupees } from '@/shared/lib/money';
import { startMockServer } from '@/test/mockServer';
import { renderRoutes } from '@/test/renderPage';
import { useCheckout, emptyCheckout } from '@/features/booking/model/checkout';
import { tellAboutSeats } from '@/features/booking/model/seatNotice';
import { useBookingStore } from '@/features/booking/model/store';

vi.mock('@/shared/lib/leaveTo', () => ({ leaveTo: vi.fn() }));
startMockServer();

const slow = { timeout: 5000 };
const address = () => screen.getByTestId('address').textContent;
/** The top bar and the phone bar are both in the page, and only CSS hides one of them. */
const bar = () => within(screen.getAllByRole('banner').at(-1)!);
const seat = (id: string) => document.querySelector<HTMLElement>(`[data-seat="${id}"]`)!;

const open = (path: string) =>
  renderRoutes(
    [
      {
        path: '/book/:showtimeId',
        lazy: bookingLayout,
        children: [
          { path: 'seats', lazy: seatsPage },
          { path: 'food', lazy: foodPage },
          { path: 'payment', lazy: paymentPage },
        ],
      },
      { path: '/book/return', lazy: returnPage },
      { path: '/tickets/:reference', lazy: ticketPage },
    ],
    path,
  );

/** The last showing of the week, with these seats sold and every other one free. */
function showing(sold: string[] = []) {
  const one = [...db().showtimes].sort((a, b) => a.startsAt.localeCompare(b.startsAt)).at(-1)!;
  one.crowd = sold;
  return one;
}

async function holdSeats(seatIds: string[], food: Record<string, number> = {}) {
  const { id } = showing();
  const hold = await createHold({ showtimeId: id, seatIds });
  useBookingStore.getState().change(id, { seatIds, holdId: hold.id, food });
  return { showtimeId: id, hold };
}

beforeEach(() => {
  useBookingStore.setState({ drafts: {}, tokens: {}, lastPaid: null });
  useCheckout.setState(emptyCheckout);
  tellAboutSeats({ kind: 'hint' });
  vi.mocked(leaveTo).mockClear();
});
afterEach(() => vi.useRealTimers());

test('seats: a number picks the best seats, and each seat can be taken off', async () => {
  open(`/book/${showing().id}/seats`);
  const people = await screen.findByRole('group', { name: 'How many people?' }, slow);
  await userEvent.click(within(people).getByRole('button', { name: '2' }));
  expect(seat('F7')).toHaveAttribute('aria-pressed', 'true');
  expect(seat('F7')).toHaveAccessibleName('Row F seat 7, Standard, Rs\u00a01,200');
  expect(seat('A1')).toHaveAccessibleName(
    'Row A seat 1, wheelchair space, Standard, Rs\u00a01,200',
  );
  expect(bar().getByText('F7, F8')).toBeInTheDocument();
  expect(bar().getByText('Rs 2,400')).toBeInTheDocument();
  await userEvent.click(screen.getByRole('button', { name: 'Remove seat F7' }));
  expect(seat('F7')).toHaveAttribute('aria-pressed', 'false');
  expect(bar().getByText('Rs 1,200')).toBeInTheDocument();
});

test('seats: ten is the limit, taken seats do nothing, and a lonely seat is pointed out', async () => {
  open(`/book/${showing(['C1']).id}/seats`);
  await screen.findByRole('group', { name: 'How many people?' }, slow);
  fireEvent.click(seat('C1'));
  expect(seat('C1')).toHaveAttribute('aria-pressed', 'false');
  expect(seat('C1')).toHaveAccessibleName('Row C seat 1, taken');
  await userEvent.click(bar().getByRole('button', { name: 'Add food' }));
  expect(screen.getByText('Choose at least one seat to carry on.')).toBeInTheDocument();
  fireEvent.click(seat('C3'));
  expect(screen.getByText(/^Seat C2 would be left on its own/)).toBeInTheDocument();
  for (let number = 1; number <= 9; number++) fireEvent.click(seat(`D${number}`));
  fireEvent.click(seat('E1'));
  expect(seat('E1')).toHaveAttribute('aria-pressed', 'false');
  expect(screen.getByText('You can book up to 10 seats at a time.')).toBeInTheDocument();
});

test('seats: the map refreshes by itself, and a seat that somebody took is removed', async () => {
  vi.useFakeTimers({ shouldAdvanceTime: true });
  const one = showing();
  open(`/book/${one.id}/seats`);
  const people = await screen.findByRole('group', { name: 'How many people?' }, slow);
  fireEvent.click(within(people).getByRole('button', { name: '2' }));
  one.crowd = ['F8'];
  await act(() => vi.advanceTimersByTimeAsync(15_100));
  expect(
    await screen.findByText(
      'Someone just took F8. Pick another seat to carry on. F7 is still yours.',
    ),
  ).toBeInTheDocument();
  expect(seat('F8')).toHaveAccessibleName('Row F seat 8, taken');
});

test('seats: going back keeps the seats, and other seats replace the old hold', async () => {
  const { showtimeId, hold } = await holdSeats(['F7', 'F8']);
  open(`/book/${showtimeId}/seats`);
  await screen.findByRole('group', { name: 'How many people?' }, slow);
  await waitFor(() => expect(seat('F7')).toHaveAttribute('aria-pressed', 'true'));
  await userEvent.click(bar().getByRole('button', { name: 'Add food' }));
  await waitFor(() => expect(address()).toBe(`/book/${showtimeId}/food`));
  expect(db().holds.map(({ id }) => id)).toEqual([hold.id]);
  await userEvent.click(bar().getByRole('link', { name: 'Seats' }));
  await waitFor(() => expect(seat('F8')).toBeTruthy());
  await userEvent.click(seat('F8'));
  await userEvent.click(bar().getByRole('button', { name: 'Add food' }));
  await waitFor(() => expect(address()).toBe(`/book/${showtimeId}/food`));
  expect(db().holds.map(({ seatIds }) => seatIds)).toEqual([['F7']]);
});

test('food: the server works out the total, and food is not needed', async () => {
  const { showtimeId } = await holdSeats(['F7', 'F8']);
  open(`/book/${showtimeId}/food`);
  const add = await screen.findByRole('button', { name: 'Add one Salted popcorn' }, slow);
  expect(screen.queryByText('Fish buns')).toBeNull();
  expect(bar().getByRole('button', { name: 'Skip food' })).toBeInTheDocument();
  await userEvent.click(add);
  await userEvent.click(add);
  expect(await bar().findByText('Rs 4,100', {}, slow)).toBeInTheDocument();
  await userEvent.click(screen.getByRole('button', { name: 'Remove one Salted popcorn' }));
  expect(await bar().findByText('Rs 3,250', {}, slow)).toBeInTheDocument();
  await userEvent.click(bar().getByRole('button', { name: 'Continue to pay' }));
  await waitFor(() => expect(address()).toBe(`/book/${showtimeId}/payment`));
});

test('food: an item that sells out says so, and the flow waits until it is taken off', async () => {
  const { showtimeId } = await holdSeats(['F7'], { 'caramel-popcorn': 1 });
  Object.assign(
    db().food.find(({ id }) => id === 'caramel-popcorn')!,
    {
      stock: 0,
      available: false,
    },
  );
  open(`/book/${showtimeId}/food`);
  const strip = await screen.findByRole('group', { name: 'Caramel popcorn' }, slow);
  expect(await screen.findByRole('alert')).toHaveTextContent(/just sold out\. Take it off/);
  await userEvent.click(bar().getByRole('button', { name: 'Continue to pay' }));
  expect(address()).toBe(`/book/${showtimeId}/food`);
  await userEvent.click(within(strip).getByRole('button', { name: 'Remove one Caramel popcorn' }));
  await waitFor(() => expect(screen.queryByText('Caramel popcorn')).toBeNull());
  expect(await bar().findByText('Rs 1,200', {}, slow)).toBeInTheDocument();
});

test('payment: wrong fields say how to fix them, and two presses make one booking', async () => {
  const { showtimeId } = await holdSeats(['F7'], { 'soft-drink': 2 });
  const before = db().bookings.length;
  open(`/book/${showtimeId}/payment`);
  const mobile = await screen.findByLabelText('Mobile number', {}, slow);
  await screen.findByText('2 × Soft drink');
  await userEvent.type(screen.getByLabelText('Full name'), 'Test Person');
  await userEvent.type(mobile, '077 123');
  const pay = bar().getByRole('button', { name: 'Pay now' });
  await userEvent.click(pay);
  expect(await screen.findByText('Enter all 10 digits, starting with 0.')).toBeInTheDocument();
  expect(screen.getByText('Tick this box to carry on.')).toBeInTheDocument();
  await waitFor(() => expect(mobile).toHaveFocus());
  await userEvent.type(mobile, ' 4567');
  await userEvent.type(screen.getByLabelText('Email for your tickets'), 'person@example.com');
  await userEvent.click(screen.getByRole('checkbox'));
  fireEvent.click(pay);
  fireEvent.click(pay);
  await waitFor(() => expect(leaveTo).toHaveBeenCalled(), slow);
  expect(db().bookings).toHaveLength(before + 1);
  const booking = db().bookings.at(-1)!;
  expect(booking.contact.mobile).toBe('+94771234567');
  expect(booking.pickup).toBe('before');
  expect(leaveTo).toHaveBeenCalledWith(`/test-payment/${booking.reference}`);
  const kept = sessionStorage.getItem('booking')!;
  expect(kept).toContain(booking.reference);
  expect(kept).not.toMatch(/Test Person|7123|example/);
});

test('payment: a promo code changes the total only when the server accepts it', async () => {
  const { showtimeId } = await holdSeats(['F7', 'F8']);
  open(`/book/${showtimeId}/payment`);
  const code = await screen.findByLabelText('Promo code', {}, slow);
  await userEvent.type(code, 'NOPE{Enter}');
  expect(await screen.findByText(/This code does not work/)).toBeInTheDocument();
  expect(bar().getByText('Rs 2,400')).toBeInTheDocument();
  await userEvent.clear(code);
  await userEvent.type(code, 'test10{Enter}');
  expect(await bar().findByText('Rs 2,160', {}, slow)).toBeInTheDocument();
  expect(screen.getByText('−Rs 240')).toBeInTheDocument();
  expect(screen.queryByLabelText(/points to use/i)).toBeNull();
  await userEvent.click(screen.getByRole('button', { name: 'Remove code' }));
  expect(await bar().findByText('Rs 2,400', {}, slow)).toBeInTheDocument();
});

test('payment: a member finds their details and can use points', async () => {
  const member = db().members[0]!;
  db().session.memberId = member.id;
  const { showtimeId } = await holdSeats(['F7']);
  open(`/book/${showtimeId}/payment`);
  expect(await screen.findByLabelText('Full name', {}, slow)).toHaveValue(member.name);
  const points = screen.getByLabelText('Points to use');
  await userEvent.type(points, '9999{Enter}');
  expect(await screen.findByText(`You have ${member.points} points.`)).toBeInTheDocument();
  await userEvent.clear(points);
  await userEvent.type(points, '200{Enter}');
  expect(await bar().findByText('Rs 1,000', {}, slow)).toBeInTheDocument();
  expect(screen.getByText('200 points used')).toBeInTheDocument();
});

test('payment: a seat that is lost at the last moment leads back to the map', async () => {
  const { showtimeId, hold } = await holdSeats(['F7', 'F8']);
  Object.assign(db().members[0]!, { email: 'one@example.com' });
  db().session.memberId = db().members[0]!.id;
  open(`/book/${showtimeId}/payment`);
  await userEvent.click(await screen.findByRole('checkbox', {}, slow));
  const { forceNext } = await import('@/mocks/force');
  await bar().findByText('Rs 2,400', {}, slow);
  forceNext('seatTaken');
  await userEvent.click(bar().getByRole('button', { name: 'Pay now' }));
  await waitFor(() => expect(address()).toBe(`/book/${showtimeId}/seats`), slow);
  expect(await screen.findByText(/^Someone just took one of these seats/)).toBeInTheDocument();
  expect(db().holds.some(({ id }) => id === hold.id)).toBe(false);
});

test('hold: the last two minutes count down, then the flow stops and explains', async () => {
  const { showtimeId, hold } = await holdSeats(['F7'], { 'soft-drink': 1 });
  vi.useFakeTimers({ shouldAdvanceTime: true });
  db().holds.find(({ id }) => id === hold.id)!.expiresAt = new Date(
    Date.now() + 130_000,
  ).toISOString();
  open(`/book/${showtimeId}/food`);
  expect(await screen.findByText(/^Your seats are held until/, {}, slow)).toBeInTheDocument();
  await act(() => vi.advanceTimersByTimeAsync(12_000));
  expect(screen.getByText(/^Your seats are held for/)).toBeInTheDocument();
  await act(() => vi.advanceTimersByTimeAsync(120_000));
  expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(
    'Your seats are no longer held',
  );
  expect(screen.getByText('Your food choices are still here.')).toBeInTheDocument();
  expect(bar().queryByRole('button')).toBeNull();
  fireEvent.click(screen.getByRole('button', { name: 'Pick seats again' }));
  await waitFor(() => expect(address()).toBe(`/book/${showtimeId}/seats`));
});

test('a failed payment without a hold leads to the seats, and a paid one to the ticket', async () => {
  const { showtimeId, hold } = await holdSeats(['F7']);
  const reference = 'YC1';
  const booking = {
    reference,
    accessToken: 'secret-token',
    status: 'failed' as const,
    showtimeId,
    contact: { name: 'A', mobile: '+94771234567', email: 'a@example.com' },
    seats: [{ id: 'F7', type: 'standard' as const, price: rupees(1200) }],
    food: [],
    total: rupees(1200),
    pointsUsed: 0,
    pointsEarned: 0,
    createdAt: new Date().toISOString(),
  };
  db().bookings.push(booking);
  db().holds = db().holds.filter(({ id }) => id !== hold.id);
  useBookingStore.getState().sentToPay(showtimeId, { reference, accessToken: 'secret-token' });
  const { unmount } = open('/book/return');
  const again = await screen.findByRole('link', { name: 'Pick seats again' }, slow);
  expect(again).toHaveAttribute('href', `/book/${showtimeId}/seats`);
  unmount();

  Object.assign(booking, { status: 'paid' });
  open('/book/return');
  expect(await screen.findByText('Seat F7', {}, slow)).toBeInTheDocument();
  expect(address()).toBe(`/tickets/${reference}`);
  expect(document.body.textContent).not.toContain('secret-token');
  await waitFor(() => expect(useBookingStore.getState().drafts[showtimeId]).toBeUndefined());
});
