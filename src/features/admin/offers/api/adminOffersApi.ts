import { apiRequest } from '@/shared/api/client';
import { listOf } from '@/shared/api/list';
import { adminOfferSchema, type OfferInput, type OfferUpdate } from '../model/schemas';

export const getAdminOffers = (signal?: AbortSignal) =>
  apiRequest('/admin/offers', { schema: listOf(adminOfferSchema), signal });

export const addOffer = (input: OfferInput) =>
  apiRequest('/admin/offers', { method: 'POST', body: input, schema: adminOfferSchema });

/** To end an offer now, set `endsAt` to this moment. */
export const updateOffer = (id: string, changes: OfferUpdate) =>
  apiRequest(`/admin/offers/${encodeURIComponent(id)}`, {
    method: 'PATCH',
    body: changes,
    schema: adminOfferSchema,
  });
