import { fireEvent, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { expect, test } from 'vitest';
import { AdminLayout } from '@/app/layouts/AdminLayout';
import {
  bookingsPage,
  foodPage,
  membersPage,
  moviesPage,
  offersPage,
  schedulePage,
  staffPage,
  todayPage,
} from '@/features/admin';
import { db } from '@/mocks/db/store';
import { forceNext } from '@/mocks/force';
import { addDays, formatLongDate, formatTime, toCinemaDate } from '@/shared/lib/dates';
import { startMockServer } from '@/test/mockServer';
import { renderRoutes } from '@/test/renderPage';

startMockServer();

const slow = { timeout: 5000 };
const user = userEvent.setup({ delay: null });
const address = () => screen.getByTestId('address').textContent;
const today = () => toCinemaDate(new Date());
const open = (path: string) =>
  renderRoutes(
    [
      {
        path: '/admin',
        element: <AdminLayout />,
        children: [
          { index: true, lazy: todayPage },
          { path: 'schedule', lazy: schedulePage },
          { path: 'movies', lazy: moviesPage },
          { path: 'bookings', lazy: bookingsPage },
          { path: 'food', lazy: foodPage },
          { path: 'offers', lazy: offersPage },
          { path: 'members', lazy: membersPage },
          { path: 'staff', lazy: staffPage },
        ],
      },
    ],
    path,
  );
const button = (name: string | RegExp) => screen.findByRole('button', { name }, slow);
const press = async (name: string | RegExp) => user.click(await button(name));
const field = (name: string | RegExp) => screen.findByLabelText(name, {}, slow);
const fill = async (name: string | RegExp, value: string) =>
  fireEvent.change(await field(name), { target: { value } });
const dialog = (name: string | RegExp) => screen.findByRole('dialog', { name }, slow);

test('roles: the menu shows only what the role may use, and the other address is closed', async () => {
  db().session.staffId = 'staff-4';
  open('/admin/members');
  expect(
    await screen.findByRole('heading', { level: 1, name: 'Not part of your role' }, slow),
  ).toBeVisible();
  const menu = within(screen.getByRole('navigation', { name: 'Admin' }));
  expect(menu.getAllByRole('link').map((link) => link.textContent)).toEqual([
    'Your Cinema',
    'Today',
    'Food and prices',
  ]);
  expect(menu.getByText('Kitchen')).toBeVisible();

  await user.click(screen.getByRole('link', { name: 'Go to today' }));
  expect(await screen.findByText('Caramel popcorn is running low', {}, slow)).toBeVisible();
  expect(screen.getByRole('link', { name: 'Update stock' })).toBeVisible();
  // The kitchen cannot open bookings or the schedule, so there are no links to them.
  expect(screen.queryByRole('link', { name: 'Review refunds' })).toBeNull();
  expect(screen.queryByRole('link', { name: 'Add a showing' })).toBeNull();
});

test('somebody who is not staff sees a way back, and no menu', async () => {
  db().session.staffId = undefined;
  open('/admin/bookings');
  expect(
    await screen.findByRole('heading', { level: 1, name: 'For staff only' }, slow),
  ).toBeVisible();
  expect(screen.queryByRole('link', { name: 'Bookings' })).toBeNull();
});

test('today: what needs attention opens the right list', async () => {
  open('/admin');
  await user.click(await screen.findByRole('link', { name: 'Review refunds' }, slow));
  await waitFor(
    () => expect(address()).toBe('/admin/bookings?status=refund_requested&date=all'),
    slow,
  );
  expect(await screen.findAllByRole('row', {}, slow)).toHaveLength(2);
  expect(screen.getByText('Refund asked', { selector: 'span' })).toBeVisible();
}, 15_000);

test('schedule: a clash is named before saving, and a free time is saved', async () => {
  open('/admin/schedule');
  const day = addDays(today(), 1);
  await press(`Add a showing on ${formatLongDate(day)}`);
  expect(screen.getByRole('heading', { name: 'New showing' })).toHaveFocus();

  await user.selectOptions(await field('Movie'), 'mov-sokari');
  const form = screen.getByRole('form', { name: 'New showing' });
  const save = within(form).getByRole('button', { name: 'Add a showing' });
  await fill('Starts', '13:00');
  expect(
    (await screen.findAllByText(/^Overlaps .+ minutes of cleaning/, {}, slow))[0],
  ).toBeVisible();
  const before = db().showtimes.length;
  await user.click(save);
  expect(db().showtimes).toHaveLength(before);
  expect(screen.getByLabelText('Starts')).toHaveFocus();

  // Five in the morning is always free.
  await fill('Day', day);
  await fill('Starts', '05:00');
  await waitFor(() => expect(screen.queryByText(/^Overlaps/)).toBeNull(), slow);
  expect(screen.getByLabelText('Hall free again')).toHaveValue('7:10\u00a0am');
  await user.click(save);
  expect(await screen.findByText(/Showing saved/, {}, slow)).toBeVisible();
  expect(db().showtimes).toHaveLength(before + 1);
  await waitFor(() => expect(address()).toMatch(/open=st-/), slow);
}, 20_000);

test('schedule: removing a showing says how many people it touches', async () => {
  open('/admin/schedule');
  const showtime = db().showtimes.find(({ startsAt }) => toCinemaDate(startsAt) === today())!;
  const title = db().movies.find(({ id }) => id === showtime.movieId)!.title;
  await press(
    new RegExp(
      `^${title} ${formatTime(showtime.startsAt).replace(/\s/, '\\s')} to .+, ${formatLongDate(today())}`,
    ),
  );
  await press('Remove showing');
  const box = within(await dialog('Remove this showing?'));
  expect(
    box.getByText(/^\d+ people have tickets\. Removing this showing refunds all of them\.$/),
  ).toBeVisible();
  await user.click(box.getByRole('button', { name: 'Remove showing' }));
  expect(
    await screen.findByText(/^Showing removed\. \d+ bookings are refunded/, {}, slow),
  ).toBeVisible();
  expect(db().showtimes.find(({ id }) => id === showtime.id)?.removed).toBe(true);
}, 15_000);

test('schedule: a week is copied, and what does not fit is reported', async () => {
  open('/admin/schedule');
  await waitFor(async () => expect(await button('Copy to next week')).toBeEnabled(), slow);
  await press('Copy to next week');
  await user.click(
    within(await dialog('Copy to next week')).getByRole('button', { name: /^Copy \d+ showings$/ }),
  );
  expect(await screen.findByText(/^\d+ showings copied\.$/, {}, slow)).toBeVisible();
  await press('Copy to next week');
  await user.click(
    within(await dialog('Copy to next week')).getByRole('button', { name: /^Copy \d+ showings$/ }),
  );
  expect(await screen.findByText(/they would overlap others/, {}, slow)).toBeVisible();
}, 15_000);

test('bookings: typed reference, check in once, then the ticket is used', async () => {
  open('/admin/bookings?scan=1');
  const scan = within(await dialog('Scan a ticket'));
  await user.type(scan.getByLabelText(/^Reference/), 'hello');
  await user.click(scan.getByRole('button', { name: 'Find booking' }));
  expect(scan.getByText(/not one of our tickets/)).toBeVisible();
  await user.clear(scan.getByLabelText(/^Reference/));
  await user.type(scan.getByLabelText(/^Reference/), 'yc 4827');
  await user.click(scan.getByRole('button', { name: 'Find booking' }));

  const panel = within(await screen.findByRole('region', { name: 'Booking YC4827' }, slow));
  await user.click(await panel.findByRole('button', { name: 'Check in 2 people' }, slow));
  expect(await panel.findByText(/cannot be used again/, {}, slow)).toBeVisible();
  expect(panel.queryByRole('button', { name: /^Check in/ })).toBeNull();
  // Names and numbers never go into the address.
  await user.type(screen.getByLabelText('Reference, name or mobile'), 'Ruwan');
  await waitFor(() => expect(screen.getAllByRole('row')).toHaveLength(2), slow);
  expect(address()).not.toMatch(/Ruwan/i);
}, 15_000);

test('bookings: seats are moved, and a refund shows its exact effect', async () => {
  open('/admin/bookings?open=YC4827');
  await press('Move seats');
  const move = within(await dialog('Move Nadeesha P.'));
  const save = await move.findByRole('button', { name: 'Move to these seats' }, slow);
  expect(save).toBeDisabled();
  const free = await move.findAllByRole('button', { name: /^Row .*Rs/, pressed: false }, slow);
  await user.click(free[0]!);
  await user.click(free[1]!);
  await user.click(save);
  expect(await screen.findByText(/^Moved to/, {}, slow)).toBeVisible();
  const seats = db().bookings.find(({ reference }) => reference === 'YC4827')!.seats;
  expect(seats.map(({ id }) => id)).not.toContain('F7');

  await press('Refund booking');
  const refund = within(await dialog('Refund YC4827?'));
  expect(refund.getByText(/Rs\s4,150 goes back to Nadeesha P\./)).toBeVisible();
  // It stays open when it fails, and can be tried again.
  forceNext('fail');
  await user.click(refund.getByRole('button', { name: /^Refund Rs/ }));
  expect(await refund.findByRole('alert', {}, slow)).toHaveTextContent(/Something failed/);
  await user.click(refund.getByRole('button', { name: /^Refund Rs/ }));
  await waitFor(
    () =>
      expect(db().bookings.find(({ reference }) => reference === 'YC4827')?.status).toBe(
        'refunded',
      ),
    slow,
  );
}, 20_000);

test('food: a wrong price is explained, and only what changed is saved', async () => {
  open('/admin/food?open=caramel-popcorn');
  await fill('Price, Rs', 'free');
  await press('Save item');
  expect(await screen.findByText('Enter the price in rupees, like 850.', {}, slow)).toBeVisible();
  expect(screen.getByLabelText('Price, Rs')).toHaveFocus();
  await fill('Price, Rs', '1,000');
  await fill('Stock', '0');
  await press('Save item');
  expect(await screen.findByText('Caramel popcorn is saved.', {}, slow)).toBeVisible();
  const row = screen.getByRole('row', { name: /Caramel popcorn/ });
  expect(row).toHaveTextContent('Sold out');
  expect(row).toHaveTextContent('Rs 1,000');
}, 15_000);

test('unsaved changes: leaving asks first, and saving does not', async () => {
  open('/admin/food?open=caramel-popcorn');
  await fill('Name', 'Honey popcorn');
  await user.click(screen.getByRole('link', { name: 'Offers' }));
  const ask = await dialog('Leave without saving?');
  await user.click(within(ask).getByRole('button', { name: 'Keep editing' }));
  expect(address()).toBe('/admin/food?open=caramel-popcorn');
  expect(screen.getByLabelText('Name')).toHaveValue('Honey popcorn');

  await press('Save item');
  expect(await screen.findByText('Honey popcorn is saved.', {}, slow)).toBeVisible();
  await user.click(screen.getByRole('link', { name: 'Offers' }));
  expect(await screen.findByRole('heading', { level: 1, name: 'Offers' }, slow)).toBeVisible();
}, 15_000);

test('movies: a new one needs its facts, and keeps an uploaded poster', async () => {
  open('/admin/movies?open=new');
  const form = await screen.findByRole('form', { name: 'Add a movie' }, slow);
  const save = within(form).getByRole('button', { name: 'Add a movie' });
  await user.click(save);
  expect(await within(form).findByText('Enter the title.', {}, slow)).toBeVisible();
  await fill('Title', 'Gaadi');
  await fill('Language', 'Sinhala');
  await fill('Genres', 'Drama, History');
  await fill('Length, minutes', '125');
  await fill('Trailer link', 'http://example.com');
  await fill('Cast', 'Dinara, Tikiri\nSajitha');
  await user.upload(
    within(form).getByLabelText('Poster'),
    new File(['x'], 'poster.png', { type: 'image/png' }),
  );
  await waitFor(() => expect(form.querySelector('img[src^="data:image/png"]')).toBeTruthy(), slow);
  await user.click(save);
  expect(await within(form).findByText(/starts with https/, {}, slow)).toBeVisible();
  await fill('Trailer link', '');
  await user.click(save);
  expect(await screen.findByText('Gaadi is saved.', {}, slow)).toBeVisible();
  const movie = db().movies.at(-1)!;
  expect(movie).toMatchObject({
    title: 'Gaadi',
    genres: ['Drama', 'History'],
    durationMin: 125,
    originCountry: 'LK',
    cast: [
      { name: 'Dinara', role: 'Tikiri' },
      { name: 'Sajitha', role: '' },
    ],
  });
  expect(movie.posterUrl).toMatch(/^data:image\/png/);
  expect(movie).not.toHaveProperty('trailerUrl');
}, 20_000);

test('offers: one is scheduled, and a live one is ended after a question', async () => {
  open('/admin/offers?open=new');
  await fill('Name', 'New year');
  await fill('What people get', 'A free tea');
  await fill('How it applies', 'Ask at the counter');
  await fill('First day', addDays(today(), 10));
  await fill('Last day', addDays(today(), 5));
  const form = screen.getByRole('form', { name: 'Add an offer' });
  await user.click(within(form).getByRole('button', { name: 'Add an offer' }));
  expect(await screen.findByText(/not before the first/, {}, slow)).toBeVisible();
  await fill('Last day', addDays(today(), 12));
  await user.click(within(form).getByRole('button', { name: 'Add an offer' }));
  expect(await screen.findByRole('row', { name: /New year.*Scheduled/ }, slow)).toBeVisible();

  await press('Edit Family of four');
  await press('End offer now');
  await user.click(
    within(await dialog('End Family of four?')).getByRole('button', { name: 'End offer now' }),
  );
  expect(await screen.findByRole('row', { name: /Family of four.*Ended/ }, slow)).toBeVisible();
}, 20_000);

test('members: points need a reason, and the effect is shown before it happens', async () => {
  open('/admin/members');
  await user.type(await field('Name, mobile or card number'), '0042 118');
  await waitFor(() => expect(screen.getAllByRole('row')).toHaveLength(2), slow);
  await press('Open Nadeesha P.');
  await user.selectOptions(await field('What to do'), 'take');
  await user.type(screen.getByLabelText('Points'), '700');
  await press('Check the change');
  expect(await screen.findByText(/Say why/, {}, slow)).toBeVisible();
  await user.type(screen.getByLabelText('Reason'), 'Counted twice');
  await press('Check the change');
  expect(await screen.findByText(/has 640 points/, {}, slow)).toBeVisible();
  await fill('Points', '40');
  await press('Check the change');
  const ask = within(await dialog('Change points'));
  expect(
    ask.getByText('Nadeesha P. goes from 640 to 600 points. Reason: Counted twice'),
  ).toBeVisible();
  expect(db().members[0]?.points).toBe(640);
  await user.click(ask.getByRole('button', { name: 'Take away 40 points' }));
  expect(await screen.findByText('600 points', {}, slow)).toBeVisible();
  expect(screen.getByLabelText('Points')).toHaveValue('');
}, 20_000);

test('staff: somebody is invited, access is turned off, and the last manager stays', async () => {
  open('/admin/staff?open=new');
  await fill('Name', 'Nimal D.');
  await fill('Email', 'ishara@example.com');
  await press('Send invitation');
  expect(await screen.findByText('This person already has access.', {}, slow)).toBeVisible();
  await fill('Email', 'nimal@example.com');
  await press('Send invitation');
  expect(await screen.findByRole('row', { name: /Nimal D\..*Invited/ }, slow)).toBeVisible();

  await press('Edit Malith G.');
  await press('Turn off access');
  await user.click(
    within(await dialog('Turn off access for Malith G.?')).getByRole('button', {
      name: 'Turn off access',
    }),
  );
  expect(await screen.findByRole('row', { name: /Malith G\..*Access is off/ }, slow)).toBeVisible();

  await press('Edit Ishara F.');
  expect(await screen.findByText(/This is the only manager/, {}, slow)).toBeVisible();
}, 20_000);
