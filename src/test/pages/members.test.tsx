import { act, fireEvent, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, expect, test, vi } from 'vitest';
import { accountLayout, detailsPage, pointsPage, ticketsPage } from '@/features/account';
import { signInPage } from '@/features/auth';
import { emptyCheckout, useCheckout } from '@/features/booking/model/checkout';
import { useBookingStore } from '@/features/booking/model/store';
import { rewardsPage } from '@/features/rewards';
import { db } from '@/mocks/db/store';
import { forceNext } from '@/mocks/force';
import { startMockServer } from '@/test/mockServer';
import { renderRoutes } from '@/test/renderPage';

startMockServer();
afterEach(() => vi.useRealTimers());

const slow = { timeout: 5000 };
const address = () => screen.getByTestId('address').textContent;
const open = (path: string) =>
  renderRoutes(
    [
      { path: '/sign-in', lazy: signInPage },
      { path: '/rewards', lazy: rewardsPage },
      {
        path: '/account',
        lazy: accountLayout,
        children: [
          { path: 'tickets', lazy: ticketsPage },
          { path: 'points', lazy: pointsPage },
          { path: 'details', lazy: detailsPage },
        ],
      },
    ],
    path,
  );
const signedIn = () => {
  const member = db().members[0]!;
  db().session.memberId = member.id;
  return member;
};
/** The coming booking of the first member, moved to a time that does not depend on the clock. */
function nextBooking(hoursFromNow: number) {
  const booking = db().bookings.findLast(({ memberId }) => memberId === 'mem-1')!;
  const showtime = db().showtimes.find(({ id }) => id === booking.showtimeId)!;
  const start = Date.now() + hoursFromNow * 3_600_000;
  showtime.startsAt = new Date(start).toISOString();
  showtime.endsAt = new Date(start + 2 * 3_600_000).toISOString();
  return booking;
}
async function sendNumber(number: string) {
  await userEvent.type(await screen.findByLabelText('Mobile number', {}, slow), number);
  await userEvent.click(screen.getByRole('button', { name: 'Text me a code' }));
}
async function sendCode(code: string) {
  await userEvent.type(await screen.findByLabelText('6-digit code', {}, slow), code);
  await userEvent.click(screen.getByRole('button', { name: 'Sign in' }));
}

test('sign in: a guest who opens the account signs in and comes back to the same tab', async () => {
  open('/account/points');
  await sendNumber('077 000');
  expect(await screen.findByText('Enter all 10 digits, starting with 0.')).toBeInTheDocument();
  expect(address()).toBe('/sign-in');
  await userEvent.type(screen.getByLabelText('Mobile number'), ' 0001{Enter}');
  const code = await screen.findByLabelText('6-digit code', {}, slow);
  expect(code).toHaveFocus();
  expect(screen.getByText('We sent it to 077 000 0001.')).toBeInTheDocument();
  await sendCode('111 111');
  expect(await screen.findByText(/^This code is not right/)).toBeInTheDocument();
  await userEvent.clear(code);
  await sendCode('123 456');
  await waitFor(() => expect(address()).toBe('/account/points'), slow);
  expect(await screen.findByText('points, worth Rs 640', {}, slow)).toBeInTheDocument();
}, 15_000);

test('sign in: a new code can be asked for after 30 seconds, and the number can change', async () => {
  vi.useFakeTimers({ shouldAdvanceTime: true });
  open('/sign-in');
  fireEvent.change(await screen.findByLabelText('Mobile number', {}, slow), {
    target: { value: '0771112223' },
  });
  fireEvent.click(screen.getByRole('button', { name: 'Text me a code' }));
  expect(await screen.findByText(/^No text yet\? You can ask again in /, {}, slow)).toBeVisible();
  expect(screen.queryByRole('button', { name: 'Send a new code' })).toBeNull();
  await act(() => vi.advanceTimersByTimeAsync(31_000));
  fireEvent.click(screen.getByRole('button', { name: 'Send a new code' }));
  expect((await screen.findAllByText('We sent a new code.', {}, slow)).length).toBeGreaterThan(0);
  expect(db().codeRequests['+94771112223']).toHaveLength(2);
  fireEvent.click(screen.getByRole('button', { name: 'Change number' }));
  expect(await screen.findByLabelText('Mobile number')).toHaveValue('077 111 2223');
}, 15_000);

test('sign in: a new number makes an account, which starts with the name', async () => {
  open('/sign-in');
  await sendNumber('0771112223');
  await sendCode('123456');
  await waitFor(() => expect(address()).toBe('/account/details'), slow);
  expect(await screen.findByText('Welcome. Add your name to finish your account.')).toBeVisible();
  await userEvent.click(screen.getByRole('button', { name: 'Save details' }));
  expect(await screen.findByText('Enter your full name.')).toBeInTheDocument();
  await userEvent.type(screen.getByLabelText('Full name'), 'New Person');
  await userEvent.click(screen.getByRole('button', { name: 'Save details' }));
  await waitFor(() => expect(db().members.at(-1)).toMatchObject({ name: 'New Person' }), slow);
  expect(screen.queryByText(/^Welcome/)).toBeNull();
}, 15_000);

test('tickets: the next visit, past visits and the way to the ticket', async () => {
  signedIn();
  const { reference } = nextBooking(30);
  open('/account/tickets');
  const next = await screen.findByRole('region', { name: 'Your next visit' }, slow);
  expect(
    await within(next).findByText(/^Seats F7 and F8\. Food is ready from/, {}, slow),
  ).toBeInTheDocument();
  expect(screen.getByRole('link', { name: 'Show ticket' })).toHaveAttribute(
    'href',
    `/tickets/${reference}`,
  );
  const visits = await screen.findByRole('group', { name: 'Past visits' });
  expect(within(visits).getAllByRole('link')).toHaveLength(2);
  expect(within(visits).getByText(/, 3 seats$/)).toBeInTheDocument();
});

test('tickets: cancelling says what happens, gives the seats back, and moves the focus', async () => {
  signedIn();
  const booking = nextBooking(30);
  open('/account/tickets');
  await userEvent.click(await screen.findByRole('button', { name: 'Cancel this booking' }, slow));
  const dialog = await screen.findByRole('dialog', {}, slow);
  expect(within(dialog).getByText(/goes back to the card you paid with\.$/)).toBeInTheDocument();
  expect(within(dialog).getByText(/Seats F7 and F8 go back on sale/)).toBeInTheDocument();
  expect(booking.status).toBe('paid');
  await userEvent.click(within(dialog).getByRole('button', { name: 'Cancel booking' }));
  expect(await screen.findByText('Nothing booked', {}, slow)).toBeInTheDocument();
  expect(booking.status).toBe('cancelled');
  expect(screen.getByRole('link', { name: /Cancelled$/ })).toHaveAttribute(
    'href',
    `/tickets/${booking.reference}`,
  );
  await waitFor(() => expect(screen.getByRole('heading', { level: 1 })).toHaveFocus());
}, 15_000);

test('tickets: when it is too late, the dialog says so and the ticket stays', async () => {
  signedIn();
  const booking = nextBooking(1);
  open('/account/tickets');
  await userEvent.click(await screen.findByRole('button', { name: 'Cancel this booking' }, slow));
  await userEvent.click(await screen.findByRole('button', { name: 'Cancel booking' }, slow));
  expect(await screen.findByText(/^This booking can no longer be cancelled here/)).toBeVisible();
  expect(screen.queryByRole('button', { name: 'Cancel booking' })).toBeNull();
  await userEvent.click(screen.getByRole('button', { name: 'Keep my ticket' }));
  expect(booking.status).toBe('paid');
}, 15_000);

test('tickets: a member without bookings is told what will be here', async () => {
  db().session.memberId = 'mem-1';
  db().bookings = [];
  open('/account/tickets');
  expect(await screen.findByText('Nothing booked', {}, slow)).toBeInTheDocument();
  expect(screen.getByText('No visits yet')).toBeInTheDocument();
  expect(screen.getByRole('link', { name: 'Book tickets' })).toHaveAttribute('href', '/movies');
});

test('points: the history can fail and be loaded again, and long lists come in parts', async () => {
  const member = signedIn();
  const first = db().points[member.id]![0]!;
  const many = Array.from({ length: 25 }, (_, index) => ({
    ...first,
    id: `many-${index}`,
    description: `Entry ${index + 1}`,
  }));
  Object.assign(db().points, { [member.id]: 'broken' });
  open('/account/points');
  const again = await screen.findByRole('button', { name: 'Try again' }, slow);
  Object.assign(db().points, { [member.id]: many });
  await userEvent.click(again);
  expect(await screen.findByText('Entry 20', {}, slow)).toBeInTheDocument();
  expect(screen.queryByText('Entry 21')).toBeNull();
  await userEvent.click(screen.getByRole('button', { name: 'Show older points' }));
  expect(await screen.findByText('Entry 25', {}, slow)).toBeInTheDocument();
  expect(screen.queryByRole('button', { name: 'Show older points' })).toBeNull();
}, 15_000);

test('details: changes are checked and saved, and the mobile number is fixed', async () => {
  const member = signedIn();
  open('/account/details');
  const email = await screen.findByLabelText('Email', {}, slow);
  expect(screen.queryByLabelText('Mobile number')).toBeNull();
  await userEvent.clear(email);
  await userEvent.click(screen.getByRole('button', { name: 'Save details' }));
  expect(await screen.findByText(/^Enter a full email address/)).toBeInTheDocument();
  await userEvent.type(email, 'new@example.com');
  fireEvent.change(screen.getByLabelText('Birthday'), { target: { value: '1995-05-24' } });
  await userEvent.click(screen.getByRole('button', { name: 'Save details' }));
  expect((await screen.findAllByText('Your details are saved.', {}, slow)).length).toBeGreaterThan(
    0,
  );
  expect(member).toMatchObject({ email: 'new@example.com', birthday: '1995-05-24' });
}, 15_000);

test('details: signing out goes home and leaves nothing behind', async () => {
  signedIn();
  useBookingStore.setState({ tokens: { YC1: 'secret' } });
  useCheckout.setState({ contact: { name: 'A', mobile: 'B', email: 'C' } });
  open('/account/details');
  await userEvent.click(await screen.findByRole('button', { name: 'Sign out' }, slow));
  await waitFor(() => expect(address()).toBe('/'), slow);
  expect(db().session.memberId).toBeUndefined();
  expect(useBookingStore.getState().tokens).toEqual({});
  expect(useCheckout.getState()).toEqual(emptyCheckout);
}, 15_000);

test('account: a session that has ended asks to sign in again', async () => {
  signedIn();
  open('/account/tickets');
  await screen.findByText(/^Seats F7/, {}, slow);
  db().session.memberId = undefined;
  await userEvent.click(screen.getByRole('link', { name: 'Points' }));
  await waitFor(() => expect(address()).toBe('/sign-in'), slow);
});

test('account: one failed request does not stop the page', async () => {
  signedIn();
  vi.spyOn(console, 'error').mockImplementation(() => undefined);
  forceNext('fail');
  open('/account/tickets');
  // The client tries again by itself, so the page arrives without help.
  expect(await screen.findByText(/^Seats F7/, {}, slow)).toBeInTheDocument();
});

test('rewards: the slider changes the points, and the button fits the visitor', async () => {
  open('/rewards');
  const slider = await screen.findByRole('slider', {}, slow);
  expect(slider).toHaveAttribute('aria-valuetext', 'Rs\u00a06,000, 180 points');
  fireEvent.change(slider, { target: { value: '30000' } });
  expect(slider).toHaveAttribute('aria-valuetext', 'Rs\u00a030,000, 900 points');
  expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(/^Spend Rs 30,000,/);
  expect(await screen.findByRole('link', { name: 'Join free' }, slow)).toHaveAttribute(
    'href',
    '/sign-in',
  );
});

test('rewards: a member goes to their points', async () => {
  signedIn();
  open('/rewards');
  expect(await screen.findByRole('link', { name: 'See my points' }, slow)).toHaveAttribute(
    'href',
    '/account/points',
  );
});
