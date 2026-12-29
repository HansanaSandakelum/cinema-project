export interface Example {
  method: 'GET' | 'POST' | 'PATCH' | 'DELETE';
  /** The path as the backend defines it. */
  path: string;
  /** The path to call for the example. {name} takes a value saved by an earlier example. */
  call?: string;
  note: string;
  body?: Record<string, unknown>;
  headers?: Record<string, string>;
  errors?: string;
  /** Saves fields of the answer for later examples. */
  save?: Record<string, string>;
  /** Not shown. A step the next example needs. */
  hidden?: boolean;
  /** Sends a picture in place of JSON. */
  upload?: boolean;
}
export interface Group {
  title: string;
  examples: Example[];
}

const contact = { name: 'Nadeesha P.', mobile: '+94770000001', email: 'nadeesha@example.com' };
const day = '2026-12-29';
const price = (amount: number) => ({ amount, currency: 'LKR' });

const browse: Example[] = [
  {
    method: 'GET',
    path: '/movies',
    call: '/movies?origin=local',
    note: 'Filters, all optional: `status`, `language`, `genre`, `origin` (`local` or `international`), `q`. Without `status`, ended movies are left out. Local means `originCountry` is `LK`.',
  },
  {
    method: 'GET',
    path: '/movies/:slug',
    call: '/movies/eda-raa',
    note: 'One movie.',
    errors: '`NOT_FOUND`',
  },
  {
    method: 'GET',
    path: '/showtimes',
    call: `/showtimes?from=${day}&to=${day}`,
    note: 'Showings from the first to the last Colombo day, both included, in time order. `movieId` is optional. Started showings are included.',
    save: { showtime: 'items.4.id' },
  },
  {
    method: 'GET',
    path: '/showtimes/:id',
    call: '/showtimes/{showtime}',
    note: 'One showing. `endsAt` is the end of the movie, without cleaning.',
    errors: '`NOT_FOUND`',
  },
  {
    method: 'GET',
    path: '/showtimes/:id/seats',
    call: '/showtimes/{showtime}/seats',
    note: 'The seat map. The row nearest the screen comes first. `gapBefore` marks an aisle, and `accessible` a wheelchair space. The browser asks again every 15 seconds.',
    errors: '`NOT_FOUND`',
  },
  { method: 'GET', path: '/halls', note: 'One hall for now.' },
  { method: 'GET', path: '/offers', note: 'Offers that have not ended.' },
  {
    method: 'GET',
    path: '/food',
    note: 'Food that is sold online. `available` is false when it is sold out.',
  },
  {
    method: 'GET',
    path: '/pages/:slug',
    call: '/pages/refunds',
    note: 'Slugs: `about`, `terms`, `privacy`, `refunds`. Plain text, never HTML.',
    errors: '`NOT_FOUND`',
  },
  {
    method: 'POST',
    path: '/reminders',
    body: { movieId: 'mov-narnia', mobile: contact.mobile },
    note: 'Asks for an SMS when tickets go on sale. Asking twice changes nothing.',
    errors: '`VALIDATION_FAILED`, `NOT_FOUND`, `RATE_LIMITED`',
  },
];

const booking: Example[] = [
  {
    method: 'POST',
    path: '/holds',
    body: { showtimeId: '{showtime}', seatIds: ['{seat1}', '{seat2}'] },
    note: 'Holds seats for a short time.',
    errors: '`SEAT_TAKEN`, `SEAT_LIMIT`, `SHOWTIME_STARTED`, `NOT_FOUND`',
    save: { hold: 'id' },
  },
  {
    method: 'GET',
    path: '/holds/:id',
    call: '/holds/{hold}',
    note: 'The hold, while it lasts.',
    errors: '`HOLD_EXPIRED`',
  },
  {
    method: 'POST',
    path: '/quotes',
    body: { holdId: '{hold}', food: [{ id: 'salted-popcorn', quantity: 1 }], promoCode: 'TEST10' },
    note: 'The price of a booking. `promoCode` and `pointsToUse` are optional. `discount` is a positive amount that is taken off. The mock knows one code, `TEST10`.',
    errors:
      '`HOLD_EXPIRED`, `PROMO_INVALID`, `POINTS_NOT_ENOUGH`, `NOT_SIGNED_IN`, `VALIDATION_FAILED`',
  },
  {
    method: 'POST',
    path: '/bookings',
    headers: { 'Idempotency-Key': '5f0c7a4e' },
    body: {
      holdId: '{hold}',
      food: [{ id: 'salted-popcorn', quantity: 1 }],
      pickup: 'before',
      contact,
    },
    note: 'Makes a pending booking and a payment. The browser then goes to `paymentRedirectUrl`. `pickup` is `before` or `interval`.',
    errors: 'The same as `/quotes`, and `PAYMENT_FAILED`',
    save: { reference: 'reference', token: 'accessToken' },
  },
  {
    method: 'POST',
    path: '/test-payments',
    call: '/test-payments/{reference}/pay',
    note: '',
    hidden: true,
  },
  {
    method: 'GET',
    path: '/bookings/:reference',
    call: '/bookings/{reference}',
    headers: { 'X-Booking-Token': '{token}' },
    note: 'For the member who made it, or a guest with the token. `qrPayload` exists once it is paid.',
    errors: '`NOT_ALLOWED`, `NOT_FOUND`',
  },
  {
    method: 'POST',
    path: '/bookings/:reference/cancel',
    call: '/bookings/{reference}/cancel',
    headers: { 'X-Booking-Token': '{token}' },
    note: 'Cancels and refunds, up to [2 hours] before the movie.',
    errors: '`NOT_ALLOWED`, `NOT_FOUND`',
  },
  {
    method: 'DELETE',
    path: '/holds/:id',
    call: '/holds/{hold}',
    note: 'Gives the seats back. Returns nothing.',
  },
];

const account: Example[] = [
  {
    method: 'POST',
    path: '/auth/code',
    body: { mobile: contact.mobile },
    note: 'Sends a 6-digit code by SMS. The answer is the same for known and new numbers.',
    errors: '`VALIDATION_FAILED`, `RATE_LIMITED`',
  },
  {
    method: 'POST',
    path: '/auth/verify',
    body: { mobile: contact.mobile, code: '123456' },
    note: 'Signs in, or joins when the number is new. Sets the session cookie. A new member has an empty name.',
    errors: '`VALIDATION_FAILED`, `RATE_LIMITED`',
  },
  { method: 'GET', path: '/me', note: 'Member. The signed-in member.', errors: '`NOT_SIGNED_IN`' },
  {
    method: 'PATCH',
    path: '/me',
    body: { notifyNewTickets: false },
    note: 'Member. Send only what changes: `name`, `email`, `birthday`, `notifyNewTickets`.',
    errors: '`NOT_SIGNED_IN`, `VALIDATION_FAILED`',
  },
  {
    method: 'GET',
    path: '/me/bookings',
    note: 'Member. Newest showing first. Takes `page`.',
    errors: '`NOT_SIGNED_IN`',
  },
  {
    method: 'GET',
    path: '/me/points',
    note: 'Member. Newest first. Takes `page`.',
    errors: '`NOT_SIGNED_IN`',
  },
  {
    method: 'POST',
    path: '/giveaways/:id/entries',
    call: '/giveaways/win-ice-age-seats/entries',
    note: 'Member. Entering twice changes nothing.',
    errors: '`NOT_SIGNED_IN`, `NOT_FOUND`',
  },
  { method: 'POST', path: '/auth/sign-out', note: 'Ends the session.' },
];

const forms: Example[] = [
  {
    method: 'POST',
    path: '/contact',
    body: { ...contact, message: 'Is there parking?' },
    note: 'The contact form.',
    errors: '`VALIDATION_FAILED`, `RATE_LIMITED`',
  },
  {
    method: 'POST',
    path: '/advertise',
    body: { name: contact.name, company: 'Shop', email: contact.email, message: 'A 30-second ad.' },
    note: 'A request for advertising prices.',
    errors: '`VALIDATION_FAILED`, `RATE_LIMITED`',
  },
  {
    method: 'POST',
    path: '/job-applications',
    body: { ...contact, job: 'Front of house', message: 'I can start in January.' },
    note: 'A job application.',
    errors: '`VALIDATION_FAILED`, `RATE_LIMITED`',
  },
];

const clashErrors = '`SCHEDULE_CLASH`, `VALIDATION_FAILED`, `NOT_FOUND`';
const newShowing = {
  movieId: 'mov-king',
  hallId: 'hall-1',
  startsAt: '2027-01-08T04:00:00.000Z',
  format: '2D',
  prices: { standard: price(120000), premium: price(180000) },
};
const adminDay: Example[] = [
  { method: 'GET', path: '/admin/me', note: 'The signed-in staff member and their role.' },
  {
    method: 'GET',
    path: '/admin/today',
    call: '/admin/today?date=2026-12-28',
    note: 'Numbers for one day. `attention` holds data, not sentences: `refund_requests`, `low_stock` or `no_late_show`.',
  },
  {
    method: 'GET',
    path: '/admin/showtimes',
    call: `/admin/showtimes?from=${day}&to=${day}`,
    note: 'The schedule. `hallFreeAt` is when cleaning ends.',
  },
  {
    method: 'POST',
    path: '/admin/showtimes',
    body: newShowing,
    note: 'Adds a showing. The server works out the end from the length of the movie. A clash names the other showing in `fieldErrors.startsAt`.',
    errors: clashErrors,
    save: { added: 'id' },
  },
  {
    method: 'PATCH',
    path: '/admin/showtimes/:id',
    call: '/admin/showtimes/{added}',
    body: { startsAt: '2027-01-08T05:00:00.000Z' },
    note: 'Send only what changes.',
    errors: clashErrors,
  },
  {
    method: 'DELETE',
    path: '/admin/showtimes/:id',
    call: '/admin/showtimes/{added}',
    note: 'Removes a showing and refunds everyone who has a ticket.',
    errors: '`NOT_FOUND`',
  },
  {
    method: 'POST',
    path: '/admin/showtimes/copy-week',
    body: { from: '2026-12-28' },
    note: 'Copies seven days to the week after. Showings that would clash are skipped.',
  },
];

const movieInput = {
  title: 'New movie',
  synopsis: 'A story.',
  genres: ['Drama'],
  language: 'Tamil',
  subtitles: ['English'],
  durationMin: 120,
  releaseDate: '2027-01-15',
  originCountry: 'LK',
  status: 'coming_soon',
  cast: [{ name: 'An Actor', role: 'Lead' }],
  featured: false,
};
const adminMovies: Example[] = [
  {
    method: 'GET',
    path: '/admin/movies',
    note: 'All movies, ended ones included, with `showingsThisWeek`.',
  },
  {
    method: 'POST',
    path: '/admin/movies',
    body: movieInput,
    note: 'Adds a movie. The server makes `id` and a unique `slug`.',
    errors: '`VALIDATION_FAILED`',
    save: { movie: 'id' },
  },
  {
    method: 'PATCH',
    path: '/admin/movies/:id',
    call: '/admin/movies/{movie}',
    body: { featured: true },
    note: 'Send only what changes.',
    errors: '`VALIDATION_FAILED`, `NOT_FOUND`',
  },
  {
    method: 'POST',
    path: '/admin/uploads',
    upload: true,
    note: 'One picture as `multipart/form-data`, in the field `file`. Put the returned address in `posterUrl` or `backdropUrl`. Check the real type and size on the server.',
    errors: '`VALIDATION_FAILED`',
  },
];

const adminBookings: Example[] = [
  {
    method: 'GET',
    path: '/admin/bookings',
    call: '/admin/bookings?q=nadeesha&date=2026-12-28',
    note: '`q` searches reference, name and mobile. `date` is the day of the showing. `status` also takes `checked_in` and `refund_requested`. Takes `page`.',
  },
  {
    method: 'GET',
    path: '/admin/bookings/:reference',
    call: '/admin/bookings/YC4827',
    note: 'One booking.',
    errors: '`NOT_FOUND`',
  },
  {
    method: 'POST',
    path: '/admin/bookings/:reference/check-in',
    call: '/admin/bookings/YC4827/check-in',
    note: 'Lets the whole booking in, once.',
    errors: '`NOT_ALLOWED`, `NOT_FOUND`',
  },
  {
    method: 'POST',
    path: '/admin/bookings/:reference/move-seats',
    call: '/admin/bookings/YC4827/move-seats',
    body: { seatIds: ['F7', 'F8'] },
    note: 'Moves the booking to the same number of other seats. The price stays the same.',
    errors: '`SEAT_TAKEN`, `VALIDATION_FAILED`, `NOT_ALLOWED`',
  },
  {
    method: 'POST',
    path: '/admin/bookings/:reference/refund',
    call: '/admin/bookings/YC4827/refund',
    note: 'Refunds the whole booking and frees the seats.',
    errors: '`NOT_ALLOWED`, `NOT_FOUND`',
  },
];

const foodInput = {
  name: 'Tea',
  description: 'With milk',
  price: price(30000),
  category: 'drink',
  stock: 50,
  soldAt: 'both',
  onSale: true,
};
const offerInput = {
  title: 'Early bird',
  description: 'Before 10 am.',
  valueLabel: 'Rs 200 off',
  howItApplies: 'Applied for you at checkout',
  startsAt: '2027-01-31T18:30:00.000Z',
  membersOnly: false,
};
const adminSales: Example[] = [
  {
    method: 'GET',
    path: '/admin/food',
    note: '`stock` is null when there is no limit. `soldAt` is `online`, `counter` or `both`.',
  },
  {
    method: 'POST',
    path: '/admin/food',
    body: foodInput,
    note: 'Adds an item. `available` in the answer is worked out from `onSale` and the stock.',
    errors: '`VALIDATION_FAILED`',
    save: { food: 'id' },
  },
  {
    method: 'PATCH',
    path: '/admin/food/:id',
    call: '/admin/food/{food}',
    body: { stock: 0 },
    note: 'Send only what changes.',
    errors: '`VALIDATION_FAILED`, `NOT_FOUND`',
  },
  {
    method: 'GET',
    path: '/admin/offers',
    note: '`state` comes from the dates: `scheduled`, `live` or `ended`.',
  },
  {
    method: 'POST',
    path: '/admin/offers',
    body: offerInput,
    note: 'Adds an offer.',
    errors: '`VALIDATION_FAILED`',
    save: { offer: 'id' },
  },
  {
    method: 'PATCH',
    path: '/admin/offers/:id',
    call: '/admin/offers/{offer}',
    body: { endsAt: '2027-03-31T18:29:00.000Z' },
    note: 'Send only what changes. To end an offer now, set `endsAt` to this moment.',
    errors: '`VALIDATION_FAILED`, `NOT_FOUND`',
  },
];

const adminPeople: Example[] = [
  {
    method: 'GET',
    path: '/admin/members',
    call: '/admin/members?q=ruwan',
    note: '`q` searches name, mobile and card number. Takes `page`.',
  },
  {
    method: 'GET',
    path: '/admin/members/:id',
    call: '/admin/members/mem-2',
    note: 'One member with their bookings and points history.',
    errors: '`NOT_FOUND`',
  },
  {
    method: 'POST',
    path: '/admin/members/:id/points',
    call: '/admin/members/mem-2/points',
    body: { change: 50, reason: 'Sorry for the late start' },
    note: 'Adds points, or takes them away with a number below zero. The reason is required. Keep who did it and when.',
    errors: '`VALIDATION_FAILED`, `POINTS_NOT_ENOUGH`',
  },
  { method: 'GET', path: '/admin/staff', note: '`status` is `active`, `invited` or `disabled`.' },
  {
    method: 'POST',
    path: '/admin/staff/invitations',
    body: { name: 'New Person', email: 'new@example.com', role: 'kitchen' },
    note: 'Sends an invitation.',
    errors: '`VALIDATION_FAILED`',
    save: { person: 'id' },
  },
  {
    method: 'PATCH',
    path: '/admin/staff/:id',
    call: '/admin/staff/{person}',
    body: { role: 'box_office' },
    note: 'Changes `role` or `status`. The last active manager cannot be changed.',
    errors: '`NOT_ALLOWED`, `NOT_FOUND`',
  },
];

export const groups: Group[] = [
  { title: 'Browse', examples: browse },
  { title: 'Booking', examples: booking },
  { title: 'Sign-in and account', examples: account },
  { title: 'Forms', examples: forms },
  { title: 'Staff: today and schedule', examples: adminDay },
  { title: 'Staff: movies', examples: adminMovies },
  { title: 'Staff: bookings', examples: adminBookings },
  { title: 'Staff: food and offers', examples: adminSales },
  { title: 'Staff: members and staff access', examples: adminPeople },
];
