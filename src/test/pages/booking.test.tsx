import { act, cleanup, fireEvent, screen, waitFor, within } from '@testing-library/react';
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
  timesPage,
} from '@/features/booking';
import { getSeatMap } from '@/features/showtimes';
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
      { path: '/movies/:slug/tickets', lazy: timesPage },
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

/** Answers "How many tickets?". The question is asked before the map can be used. */
async function ask(count: number) {
  const dialog = await screen.findByRole('dialog', { name: 'How many tickets?' }, slow);
  for (let more = 1; more < count; more++) {
    fireEvent.click(within(dialog).getByRole('button', { name: 'Add one ticket' }));
  }
  fireEvent.click(within(dialog).getByRole('button', { name: 'Choose seats' }));
  await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
}

async function holdSeats(seatIds: string[], food: Record<string, number> = {}) {
  const { id } = showing();
  const hold = await createHold({ showtimeId: id, seatIds });
  useBookingStore.getState().change(id, { seatIds, holdId: hold.id, food });
  return { showtimeId: id, hold };
}

/** Large titles are split into words, so their text is compared as a whole. */
const titleIs = (text: string) =>
  waitFor(() => expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(text), slow);

/** On a narrow screen the order opens from the total. */
const openOrder = async () => {
  await userEvent.click(bar().getByRole('button', { name: /See your order/ }));
  return within(await screen.findByRole('dialog', { name: 'Your order' }));
};

beforeEach(() => {
  useBookingStore.setState({ drafts: {}, tokens: {}, lastPaid: null });
  useCheckout.setState(emptyCheckout);
  tellAboutSeats({ kind: 'hint' });
  vi.mocked(leaveTo).mockClear();
});
afterEach(() => vi.useRealTimers());

test('seats: a number picks the best seats, and each seat can be taken off', async () => {
  open(`/book/${showing().id}/seats`);
  await ask(2);
  expect(seat('F7')).toHaveAttribute('aria-pressed', 'true');
  expect(seat('F7')).toHaveAccessibleName('Row F seat 7, Standard, Rs\u00a01,200');
  expect(seat('A1')).toHaveAccessibleName(
    'Row A seat 1, wheelchair space, Standard, Rs\u00a01,200',
  );
  expect(bar().getByText('F7, F8')).toBeInTheDocument();
  expect(bar().getByText('Rs 2,400')).toBeInTheDocument();
  await userEvent.click(seat('F7'));
  expect(seat('F7')).toHaveAttribute('aria-pressed', 'false');
  expect(bar().getByText('Rs 1,200')).toBeInTheDocument();
});

test('seats: ten is the limit, taken seats do nothing, and a lonely seat is pointed out', async () => {
  open(`/book/${showing(['C1']).id}/seats`);
  const dialog = await screen.findByRole('dialog', {}, slow);
  await userEvent.click(within(dialog).getByRole('button', { name: 'Close' }));
  fireEvent.click(seat('C1'));
  expect(seat('C1')).toHaveAttribute('aria-pressed', 'false');
  expect(seat('C1')).toHaveAccessibleName('Row C seat 1, taken');
  await userEvent.click(bar().getByRole('button', { name: 'Continue' }));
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
  await ask(2);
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
  await waitFor(() => expect(seat('F7')).toHaveAttribute('aria-pressed', 'true'), slow);
  expect(screen.queryByRole('dialog')).toBeNull();
  await userEvent.click(bar().getByRole('button', { name: 'Continue' }));
  await waitFor(() => expect(address()).toBe(`/book/${showtimeId}/food`));
  expect(db().holds.map(({ id }) => id)).toEqual([hold.id]);
  await userEvent.click(bar().getByRole('link', { name: 'Seats' }));
  await waitFor(() => expect(seat('F8')).toBeTruthy());
  await userEvent.click(seat('F8'));
  await userEvent.click(bar().getByRole('button', { name: 'Continue' }));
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
  await userEvent.click(bar().getByRole('button', { name: 'Continue' }));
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
  await userEvent.click(bar().getByRole('button', { name: 'Continue' }));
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
  await bar().findByText('Rs 2,100', {}, slow);
  await userEvent.type(screen.getByLabelText('Full name'), 'Test Person');
  await userEvent.type(mobile, '077 123');
  const pay = bar().getByRole('button', { name: /^Pay Rs/ });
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

test('payment: it says that the sale is final before anybody pays', async () => {
  const { showtimeId } = await holdSeats(['F7']);
  open(`/book/${showtimeId}/payment`);
  const box = await screen.findByRole('checkbox', {}, slow);
  expect(box).toHaveAccessibleName(/all sales are final.*cannot be cancelled, changed or refunded/);
  expect(
    screen.getByText('All sales are final. Tickets cannot be cancelled, changed or refunded.'),
  ).toBeInTheDocument();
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
  await openOrder();
  expect(screen.getByText('−Rs 240')).toBeInTheDocument();
  await userEvent.keyboard('{Escape}');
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
  await openOrder();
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
  await userEvent.click(bar().getByRole('button', { name: /^Pay Rs/ }));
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

test('tickets: the number can change beside the map, and the seats stay together', async () => {
  open(`/book/${showing().id}/seats`);
  await ask(2);
  const pressed = () =>
    [...document.querySelectorAll<HTMLElement>('[data-seat][aria-pressed="true"]')].map(
      ({ dataset }) => dataset.seat,
    );
  const count = screen.getByRole('group', { name: 'ticket' });
  await userEvent.click(within(count).getByRole('button', { name: 'Add one ticket' }));
  expect(pressed()).toEqual(['F7', 'F8', 'F9']);
  await userEvent.click(within(count).getByRole('button', { name: 'Remove one ticket' }));
  expect(pressed()).toEqual(['F7', 'F8']);
});

test('tickets: when that many are not free together, it says so and opens the map', async () => {
  const one = showing();
  open(`/book/${one.id}/seats`);
  await screen.findByRole('dialog', {}, slow);
  one.crowd = [...document.querySelectorAll<HTMLElement>('[data-seat]')].flatMap(({ dataset }) =>
    Number(dataset.seat!.slice(1)) % 2 ? [dataset.seat!] : [],
  );
  cleanup();
  open(`/book/${one.id}/seats`);
  await ask(2);
  expect(screen.getByText('No 2 seats together. Please choose on the map.')).toBeInTheDocument();
});

test('order: it opens from the total, and each finished part can be changed', async () => {
  const { showtimeId } = await holdSeats(['F7', 'F8'], { 'soft-drink': 2 });
  const { slug } = db().movies.find(({ id }) => id === showing().movieId)!;
  open(`/book/${showtimeId}/payment`);
  await screen.findByLabelText('Full name', {}, slow);
  await bar().findByText('Rs 3,300', {}, slow);
  const order = await openOrder();
  expect(order.getByText('2 × Soft drink')).toBeInTheDocument();
  expect(order.getByRole('link', { name: 'Change, Time' })).toHaveAttribute(
    'href',
    `/movies/${slug}/tickets`,
  );
  expect(order.getByRole('link', { name: 'Change, Seats' })).toBeInTheDocument();
  await userEvent.click(order.getByRole('link', { name: 'Change, Food' }));
  await waitFor(() => expect(address()).toBe(`/book/${showtimeId}/food`));
  expect(screen.queryByRole('dialog')).toBeNull();
});

test('times: one press on a time carries on, and a sold-out time cannot be pressed', async () => {
  const one = showing();
  const { slug } = db().movies.find(({ id }) => id === one.movieId)!;
  open(`/movies/${slug}/tickets`);
  const days = await screen.findByRole('group', { name: 'Day' }, slow);
  await userEvent.click(within(days).getAllByRole('button').at(-1)!);
  const times = screen.getByRole('list', { name: 'Times' });
  expect(times).toHaveTextContent('From Rs');
  await userEvent.click(within(times).getAllByRole('link').at(-1)!);
  await waitFor(() => expect(address()).toBe(`/book/${one.id}/seats`), slow);
  expect(await screen.findByRole('dialog', { name: 'How many tickets?' }, slow)).toBeVisible();
  cleanup();

  one.crowd = (await getSeatMap(one.id)).rows.flatMap(({ seats }) => seats.map(({ id }) => id));
  open(`/movies/${slug}/tickets`);
  const again = await screen.findByRole('group', { name: 'Day' }, slow);
  await userEvent.click(within(again).getAllByRole('button').at(-1)!);
  expect(screen.getByText('Sold out')).toBeInTheDocument();
  expect(document.querySelector(`a[href="/book/${one.id}/seats"]`)).toBeNull();
}, 15_000);

test('times: a movie without showings, one that comes later, one that is gone, and a failure', async () => {
  const { slug, id } = db().movies.find(({ id }) => id === showing().movieId)!;
  const showtimes = db().showtimes;
  db().showtimes = showtimes.filter(({ movieId }) => movieId !== id);
  open(`/movies/${slug}/tickets`);
  expect(
    await screen.findByText('There are no showings in the next seven days.', {}, slow),
  ).toBeInTheDocument();
  cleanup();

  open(`/movies/${db().movies.find(({ status }) => status === 'coming_soon')!.slug}/tickets`);
  await titleIs('Tickets are not on sale yet');
  cleanup();

  open('/movies/nothing/tickets');
  await titleIs('This movie is not here');
  cleanup();

  Object.assign(db(), { showtimes: null });
  open(`/movies/${slug}/tickets`);
  const retry = await screen.findByRole('button', { name: 'Try again' }, slow);
  db().showtimes = showtimes;
  await userEvent.click(retry);
  expect(await screen.findByRole('group', { name: 'Day' }, slow)).toBeInTheDocument();
}, 20_000);

test('time: changing it gives the old seats back and keeps the food and the number', async () => {
  const { showtimeId, hold } = await holdSeats(['F7', 'F8'], { 'soft-drink': 1 });
  const { movieId } = showing();
  const { slug } = db().movies.find(({ id }) => id === movieId)!;
  const other = {
    ...showing(),
    id: 'other-time',
    crowd: [],
    startsAt: new Date(Date.parse(showing().startsAt) - 4 * 3_600_000).toISOString(),
  };
  db().showtimes.push(other);
  open(`/book/${showtimeId}/food`);
  await screen.findByRole('button', { name: 'Add one Salted popcorn' }, slow);
  await userEvent.click(bar().getByRole('link', { name: 'Time' }));
  expect(address()).toBe(`/movies/${slug}/tickets`);
  expect(await screen.findByText(/^You keep your food/, {}, slow)).toBeInTheDocument();
  expect(await screen.findByText('Your time now', {}, slow)).toBeInTheDocument();
  await userEvent.click(document.querySelector('a[href="/book/other-time/seats"]')!);
  await waitFor(
    () => expect(document.querySelectorAll('[data-seat][aria-pressed="true"]')).toHaveLength(2),
    slow,
  );
  expect(screen.queryByRole('dialog')).toBeNull();
  await waitFor(() => expect(db().holds.some(({ id }) => id === hold.id)).toBe(false));
  expect(useBookingStore.getState().drafts).toMatchObject({
    'other-time': { food: { 'soft-drink': 1 } },
  });
}, 15_000);

test.each([
  ['cancelled', 'The cinema cancelled this showing', 'Rs 1,200 is on its way back to you'],
  ['refunded', 'This booking was refunded', 'Rs 1,200 was paid back'],
] as const)('ticket: a booking that is %s explains the money', async (status, title, money) => {
  const { showtimeId } = await holdSeats(['F7']);
  db().bookings.push({
    reference: 'YC2',
    accessToken: 'secret-token',
    status,
    showtimeId,
    contact: { name: 'A', mobile: '+94771234567', email: 'a@example.com' },
    seats: [{ id: 'F7', type: 'standard', price: rupees(1200) }],
    food: [],
    total: rupees(1200),
    pointsUsed: 0,
    pointsEarned: 0,
    createdAt: new Date().toISOString(),
  });
  useBookingStore.setState({ tokens: { YC2: 'secret-token' } });
  open('/tickets/YC2');
  await titleIs(title);
  expect(screen.getByText(new RegExp(money))).toBeInTheDocument();
  expect(screen.getByText('Your reference is YC2.')).toBeInTheDocument();
  expect(screen.getByRole('link', { name: 'See other times' })).toBeInTheDocument();
});

test('seats: the view shows the selected seat, and another free seat only while pointing', async () => {
  open(`/book/${showing(['D1']).id}/seats`);
  await ask(2);
  expect(screen.getByText('View from F7')).toBeInTheDocument();
  await userEvent.hover(seat('B3'));
  expect(screen.getByText('View from B3')).toBeInTheDocument();
  await userEvent.hover(seat('D1'));
  expect(screen.getByText('View from F7')).toBeInTheDocument();
  await userEvent.click(seat('F9'));
  await userEvent.unhover(seat('F9'));
  fireEvent.blur(seat('F9'));
  expect(screen.getByText('View from F9')).toBeInTheDocument();
  await userEvent.click(seat('F9'));
  await userEvent.hover(seat('D1'));
  expect(screen.getByText('View from F7')).toBeInTheDocument();
});

test('food: tabs and the search find an item, and what was added stays', async () => {
  const { showtimeId } = await holdSeats(['F7']);
  open(`/book/${showtimeId}/food`);
  const tabs = within(await screen.findByRole('group', { name: 'Kind of food' }, slow));
  const names = () => screen.getAllByRole('heading', { level: 3 }).map((one) => one.textContent);
  expect(names().length).toBeGreaterThan(12);
  await userEvent.click(tabs.getByRole('button', { name: 'Popcorn' }));
  expect(names()).toHaveLength(4);
  await userEvent.click(screen.getByRole('button', { name: 'Add one Butter popcorn' }));

  // The search looks through the whole menu, whatever tab is open.
  const search = screen.getByRole('searchbox', { name: 'Search food and drinks' });
  await userEvent.type(search, 'coffee');
  expect(names()).toEqual(['Iced coffee']);
  await userEvent.type(search, 'xyz');
  expect(screen.getByText('Nothing matches your search')).toBeInTheDocument();
  await userEvent.click(screen.getByRole('button', { name: 'Show all food' }));
  expect(
    within(screen.getByRole('group', { name: 'Butter popcorn' })).getByRole('status'),
  ).toHaveTextContent('1');
  expect(await bar().findByText('Rs 2,150', {}, slow)).toBeInTheDocument();
}, 15_000);
