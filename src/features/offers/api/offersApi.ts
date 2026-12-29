import * as z from 'zod';
import { apiRequest } from '@/shared/api/client';
import { listOf } from '@/shared/api/list';
import { offerSchema } from '../model/schemas';

export const getOffers = (signal?: AbortSignal) =>
  apiRequest('/offers', { schema: listOf(offerSchema), signal });

/** Members only. The giveaway id is the id of its offer. */
export const enterGiveaway = (id: string) =>
  apiRequest(`/giveaways/${encodeURIComponent(id)}/entries`, {
    method: 'POST',
    schema: z.undefined(),
  });
