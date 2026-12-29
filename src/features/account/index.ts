export { useMe } from './api/accountQueries';
export { changeMember } from './api/accountKeys';
export { getMe, getMyBookings, getMyPoints, updateMe } from './api/accountApi';
export {
  memberSchema,
  memberUpdateSchema,
  pointsEntrySchema,
  type Member,
  type MemberUpdate,
  type PointsEntry,
} from './model/schemas';

/** The account loads only when a member opens it. */
export const accountLayout = async () => ({
  Component: (await import('./components/AccountLayout')).AccountLayout,
});
export const ticketsPage = async () => ({
  Component: (await import('./pages/TicketsPage')).TicketsPage,
});
export const pointsPage = async () => ({
  Component: (await import('./pages/PointsPage')).PointsPage,
});
export const detailsPage = async () => ({
  Component: (await import('./pages/DetailsPage')).DetailsPage,
});
