import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { expect, test } from 'vitest';
import { db } from '@/mocks/db/store';
import { addDays, toCinemaDate } from '@/shared/lib/dates';
import { startMockServer } from '@/test/mockServer';
import { renderPage, scrollToSections } from '@/test/renderPage';
import { HomePage } from '@/app/pages/HomePage';
import { moviePage, moviesPage } from '@/features/movies';
import { offersPage } from '@/features/offers';

startMockServer();

const homePage = async () => ({ Component: HomePage });
const today = () => toCinemaDate(new Date());
const address = () => screen.getByTestId('address').textContent;
const slow = { timeout: 4000 };

test('home: the filters go into the address, and another strip changes the button', async () => {
  const tomorrow = addDays(today(), 1);
  renderPage('/', homePage, `/?date=${tomorrow}`);
  const strips = await screen.findByRole('group', { name: 'Showings' }, slow);
  const [first, second] = within(strips).getAllByRole('link');
  expect(first).toHaveAttribute('aria-current', 'true');
  await userEvent.hover(second!);
  expect(second).toHaveAttribute('aria-current', 'true');
  const time = second!.getAttribute('aria-label')!.split(', ')[1]!;
  expect(screen.getByRole('link', { name: new RegExp(`^Book ${time}`) })).toBeInTheDocument();
  await userEvent.click(screen.getByRole('button', { name: 'Previous showing' }));
  expect(first).toHaveAttribute('aria-current', 'true');
  // Before the first one comes the last one.
  await userEvent.click(screen.getByRole('button', { name: 'Previous showing' }));
  expect(within(strips).getAllByRole('link').at(-1)).toHaveAttribute('aria-current', 'true');
  await userEvent.click(screen.getByRole('button', { name: 'International' }));
  expect(address()).toBe(`/?date=${tomorrow}&show=international`);
});

test('home: a day without local movies says so and leads to one that has them', async () => {
  for (const movie of db().movies) if (movie.status === 'coming_soon') movie.originCountry = 'US';
  renderPage('/', homePage, '/?date=soon&show=local');
  expect(await screen.findByText('No local movies coming soon yet', {}, slow)).toBeInTheDocument();
  await userEvent.click(screen.getByRole('button', { name: /^See / }));
  expect(await screen.findByRole('group', { name: 'Showings' })).toBeInTheDocument();
});

test('home: a reminder checks the number, then the button says it is set', async () => {
  renderPage('/', homePage, '/?date=soon');
  await userEvent.click(await screen.findByRole('button', { name: 'Remind me' }, slow));
  const dialog = await screen.findByRole('dialog', {}, slow);
  const mobile = within(dialog).getByLabelText('Mobile number');
  await userEvent.type(mobile, '077 123');
  await userEvent.click(within(dialog).getByRole('button', { name: 'Remind me' }));
  expect(await screen.findByText('Enter all 10 digits, starting with 0.')).toBeInTheDocument();
  await waitFor(() => expect(mobile).toHaveFocus());
  await userEvent.type(mobile, ' 4567');
  await userEvent.click(within(dialog).getByRole('button', { name: 'Remind me' }));
  const set = await screen.findByRole('button', { name: 'Reminder set' }, slow);
  expect(db().reminders).toEqual(['mov-ice-age:+94771234567']);
  await waitFor(() => expect(set).toHaveFocus());
});

test('home: the other pages follow while scrolling, each with a link to its page', async () => {
  renderPage('/', homePage, '/');
  await screen.findByRole('group', { name: 'Showings' }, slow);
  expect(screen.queryByRole('link', { name: 'See all movies' })).toBeNull();
  scrollToSections();
  for (const [name, to] of [
    ['See all movies', '/movies'],
    ['See the hall', '/hall'],
    ['See all offers', '/offers'],
    ['See rewards', '/rewards'],
    ['Plan your visit', '/visit'],
  ] as const)
    expect(await screen.findByRole('link', { name }, slow)).toHaveAttribute('href', to);
  expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1);
  const king = await screen.findByRole('link', { name: 'King, booking options' }, slow);
  const card = king.parentElement!;
  await userEvent.hover(king);
  expect(within(card).getByRole('link', { name: 'Buy ticket' })).toHaveAttribute(
    'href',
    '/movies/king/tickets',
  );
  expect(within(card).queryByRole('link', { name: /^Book / })).toBeNull();
  await userEvent.hover(await screen.findByRole('button', { name: 'Birthday month' }, slow));
  expect(screen.getByText('A free popcorn')).toBeInTheDocument();
  expect(address()).toBe('/');
}, 15_000);

test('home: a section that cannot load leaves the others working', async () => {
  const { offers } = db();
  Object.assign(db(), { offers: null });
  renderPage('/', homePage, '/');
  await screen.findByRole('group', { name: 'Showings' }, slow);
  scrollToSections();
  const again = await screen.findByRole('button', { name: 'Try again' }, { timeout: 8000 });
  expect(await screen.findByRole('link', { name: 'King, booking options' })).toBeInTheDocument();
  expect(screen.getByRole('link', { name: 'Plan your visit' })).toBeInTheDocument();
  Object.assign(db(), { offers });
  await userEvent.click(again);
  expect(await screen.findByRole('button', { name: 'Birthday month' }, slow)).toBeInTheDocument();
}, 15_000);

test('movies: a tap opens the times of a poster, and each time is its own showing', async () => {
  renderPage('/movies', moviesPage, '/movies');
  const card = await screen.findByRole('link', { name: 'King, booking options' }, slow);
  const user = userEvent.setup();
  await user.pointer({ keys: '[TouchA]', target: card });
  expect(card).toHaveAttribute('aria-expanded', 'true');
  expect(address()).toBe('/movies');
  const links = screen
    .getAllByRole('link', { name: /^Book King, / })
    .map((link) => link.getAttribute('href'));
  expect(new Set(links).size).toBe(links.length);
  const kings = db()
    .showtimes.filter(({ movieId }) => movieId === 'mov-king')
    .map(({ id }) => `/book/${id}/seats`);
  links.forEach((link) => expect(kings).toContain(link));
  await user.keyboard('{Escape}');
  expect(card).toHaveAttribute('aria-expanded', 'false');
  await user.pointer({ keys: '[TouchA]', target: card });
  await user.pointer({ keys: '[TouchA]', target: card });
  expect(await screen.findByText('Another page')).toBeInTheDocument();
});

test('movies: search and filters live in the address, and no match offers a way out', async () => {
  renderPage('/movies', moviesPage, '/movies?language=Sinhala');
  await screen.findByRole('link', { name: 'Eda Raa, booking options' }, slow);
  expect(screen.queryByRole('link', { name: 'King, booking options' })).toBeNull();
  const search = screen.getByRole('searchbox', { name: 'Search movies' });
  await userEvent.type(search, 'king');
  expect(address()).toBe('/movies?language=Sinhala&q=king');
  expect(screen.getByText('No movies match these filters')).toBeInTheDocument();
  await userEvent.click(screen.getByRole('button', { name: 'Show all movies' }));
  expect(address()).toBe('/movies');
  expect(search).toHaveValue('');
  expect(screen.getByRole('link', { name: 'King, booking options' })).toBeInTheDocument();
});

test('movie: one press on a time starts the booking, and the button leads to all times', async () => {
  renderPage('/movies/:slug', moviePage, '/movies/king');
  const times = await screen.findByRole('region', { name: 'Days and times' }, slow);
  const links = await within(times).findAllByRole('link');
  expect(links[0]).toHaveAttribute('href', expect.stringMatching(/^\/book\/[^/]+\/seats$/));
  expect(links[0]).toHaveAccessibleName(/^\d+:\d\d\s[ap]m, .+, from Rs/);
  expect(
    within(screen.getByRole('banner')).getByRole('link', { name: 'Buy tickets' }),
  ).toHaveAttribute('href', '/movies/king/tickets');
  expect(screen.queryByRole('button', { name: 'Play the trailer' })).toBeNull();
});

test('movie: the trailer loads only after pressing play', async () => {
  db().movies.find(({ slug }) => slug === 'king')!.trailerUrl = 'https://youtu.be/abc';
  renderPage('/movies/:slug', moviePage, '/movies/king');
  const play = await screen.findByRole('button', { name: 'Play the trailer' }, slow);
  expect(document.querySelector('iframe')).toBeNull();
  await userEvent.click(play);
  expect(screen.getByTitle('Trailer for King')).toHaveAttribute(
    'src',
    expect.stringContaining('youtube-nocookie.com/embed/abc'),
  );
});

test('movie: a coming soon movie has a reminder, and an unknown one leads back', async () => {
  const { unmount } = renderPage('/movies/:slug', moviePage, '/movies/narnia-the-magicians-nephew');
  expect(await screen.findByRole('button', { name: 'Remind me' }, slow)).toBeInTheDocument();
  expect(screen.getByText(/In cinemas 12 February/)).toBeInTheDocument();
  unmount();
  renderPage('/movies/:slug', moviePage, '/movies/nothing');
  expect(await screen.findByText('It may have left the cinema.', {}, slow)).toBeInTheDocument();
});

test('a page that cannot load says so, gives the number for support, and can try again', async () => {
  const { offers } = db();
  Object.assign(db(), { offers: null });
  renderPage('/offers', offersPage, '/offers');
  const again = await screen.findByRole('button', { name: 'Try again' }, { timeout: 8000 });
  expect(screen.getByText(/give this number/)).toBeInTheDocument();
  Object.assign(db(), { offers });
  await userEvent.click(again);
  await userEvent.hover(await screen.findByRole('button', { name: 'Birthday month' }, slow));
  expect(screen.getByText('A free popcorn')).toBeInTheDocument();
  expect(address()).toBe('/offers?offer=birthday-month');
}, 15_000);
