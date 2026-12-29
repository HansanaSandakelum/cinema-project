import { MockError } from '../server/MockError';
import { route } from '../server/route';
import { accountHandlers } from './account';
import { adminBookingsHandlers } from './adminBookings';
import { adminDayHandlers } from './adminDay';
import { adminMoviesHandlers } from './adminMovies';
import { adminPeopleHandlers } from './adminPeople';
import { adminSalesHandlers } from './adminSales';
import { bookingHandlers } from './booking';
import { contentHandlers } from './content';

const notFound = () => {
  throw new MockError('NOT_FOUND', 'The mock API has no such address');
};

export const handlers = [
  ...contentHandlers,
  ...bookingHandlers,
  ...accountHandlers,
  ...adminDayHandlers,
  ...adminBookingsHandlers,
  ...adminMoviesHandlers,
  ...adminSalesHandlers,
  ...adminPeopleHandlers,
  // Last: an address that no handler above knows.
  ...(['get', 'post', 'patch', 'delete'] as const).map((method) => route(method, '/*', notFound)),
];
