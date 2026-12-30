export {
  createBooking,
  createHold,
  createQuote,
  getBooking,
  getHold,
  releaseHold,
} from './api/bookingApi';
export { bookingKeys } from './api/bookingKeys';
export { foodReadyAt } from './model/foodReady';
export { listOf } from './model/words';
export {
  bookingInputSchema,
  bookingSchema,
  bookingStatusSchema,
  contactSchema,
  holdInputSchema,
  quoteInputSchema,
  type Booking,
  type BookingInput,
  type BookingStatus,
  type Contact,
  type FoodChoice,
  type Hold,
  type HoldInput,
  type Pickup,
  type Quote,
  type QuoteInput,
} from './model/schemas';

/** For signing out. The booking store loads only when it is needed. */
export const forgetBookings = async () => (await import('./model/forget')).forgetEverything();

/** The seat map with its texts, for staff who move somebody to other seats. */
export const seatMapView = async () => {
  await import('./text');
  return { default: (await import('./components/seats/SeatMapView')).SeatMapView };
};

/** The booking steps and the ticket load only when somebody opens them. */
export const bookingLayout = async () => ({
  Component: (await import('./components/flow/BookingLayout')).BookingLayout,
});
export const timesPage = async () => ({ Component: (await import('./pages/TimesPage')).TimesPage });
export const seatsPage = async () => ({ Component: (await import('./pages/SeatsPage')).SeatsPage });
export const foodPage = async () => ({ Component: (await import('./pages/FoodPage')).FoodPage });
export const paymentPage = async () => ({
  Component: (await import('./pages/PaymentPage')).PaymentPage,
});
export const returnPage = async () => ({
  Component: (await import('./pages/ReturnPage')).ReturnPage,
});
export const ticketPage = async () => ({
  Component: (await import('./pages/TicketPage')).TicketPage,
});
