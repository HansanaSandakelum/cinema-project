export { enterGiveaway, getOffers } from './api/offersApi';
export { offerSchema, type Offer } from './model/schemas';

export const offersPage = async () => ({
  Component: (await import('./pages/OffersPage')).OffersPage,
});
export const offersSection = async () => ({
  Component: (await import('./components/OffersSection')).OffersSection,
});
