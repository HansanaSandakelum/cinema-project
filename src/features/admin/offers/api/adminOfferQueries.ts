import { useAdminMutation, useAdminQuery } from '../../common/adminQueries';
import type { OfferInput, OfferUpdate } from '../model/schemas';
import { addOffer, getAdminOffers, updateOffer } from './adminOffersApi';

export const useAdminOffers = () => useAdminQuery(['offers'], getAdminOffers);
export const useAddOffer = () => useAdminMutation((input: OfferInput) => addOffer(input));
export const useUpdateOffer = () =>
  useAdminMutation(({ id, changes }: { id: string; changes: OfferUpdate }) =>
    updateOffer(id, changes),
  );
