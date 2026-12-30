export {
  checkIn,
  findBookings,
  getAdminBooking,
  moveSeats,
  refundBooking,
} from './bookings/api/adminBookingsApi';
export {
  bookingFilterSchema,
  moveSeatsInputSchema,
  type AdminBooking,
} from './bookings/model/schemas';
export { addFood, getAdminFood, updateFood } from './food/api/adminFoodApi';
export { foodInputSchema, foodUpdateSchema, type AdminFood } from './food/model/schemas';
export { changePoints, findMembers, getAdminMember } from './members/api/adminMembersApi';
export {
  pointsChangeSchema,
  type AdminMember,
  type AdminMemberDetail,
} from './members/model/schemas';
export { addMovie, getAdminMovies, updateMovie, uploadImage } from './movies/api/adminMoviesApi';
export { movieInputSchema, movieUpdateSchema, type AdminMovie } from './movies/model/schemas';
export { addOffer, getAdminOffers, updateOffer } from './offers/api/adminOffersApi';
export { offerInputSchema, offerUpdateSchema, type AdminOffer } from './offers/model/schemas';
export {
  addShowtime,
  copyWeek,
  getSchedule,
  removeShowtime,
  updateShowtime,
} from './schedule/api/scheduleApi';
export { CLEANING_MINUTES, findClash, hallFreeAt } from './schedule/model/clash';
export {
  copyWeekInputSchema,
  showtimeInputSchema,
  showtimeUpdateSchema,
  type AdminShowtime,
  type ShowtimeInput,
} from './schedule/model/schemas';
export { getStaff, getStaffMe, inviteStaff, updateStaff } from './staff/api/staffApi';
export { canUse, type AdminArea } from './staff/model/access';
export {
  invitationSchema,
  staffRoleSchema,
  staffUpdateSchema,
  type StaffMember,
  type StaffRole,
} from './staff/model/schemas';
export { getToday } from './today/api/todayApi';
export { type AdminToday, type Attention } from './today/model/schemas';
export { useStaffMe } from './staff/api/staffQueries';
export { LOW_STOCK } from './food/model/foodForm';

/** Each page loads only when somebody opens it. */
export const todayPage = async () => ({
  Component: (await import('./today/pages/TodayPage')).TodayPage,
});
export const schedulePage = async () => ({
  Component: (await import('./schedule/pages/SchedulePage')).SchedulePage,
});
export const moviesPage = async () => ({
  Component: (await import('./movies/pages/MoviesPage')).MoviesPage,
});
export const bookingsPage = async () => ({
  Component: (await import('./bookings/pages/BookingsPage')).BookingsPage,
});
export const foodPage = async () => ({
  Component: (await import('./food/pages/FoodPage')).FoodPage,
});
export const offersPage = async () => ({
  Component: (await import('./offers/pages/OffersPage')).OffersPage,
});
export const membersPage = async () => ({
  Component: (await import('./members/pages/MembersPage')).MembersPage,
});
export const staffPage = async () => ({
  Component: (await import('./staff/pages/StaffPage')).StaffPage,
});
