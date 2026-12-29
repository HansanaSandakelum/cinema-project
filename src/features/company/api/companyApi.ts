import * as z from 'zod';
import { apiRequest } from '@/shared/api/client';
import { contentPageSchema, type AdvertiseInput, type JobApplication } from '../model/schemas';

/** Slugs: about, terms, privacy, refunds. */
export const getPage = (slug: string, signal?: AbortSignal) =>
  apiRequest(`/pages/${encodeURIComponent(slug)}`, { schema: contentPageSchema, signal });

export const askAdPrices = (input: AdvertiseInput) =>
  apiRequest('/advertise', { method: 'POST', body: input, schema: z.undefined() });

export const applyForJob = (input: JobApplication) =>
  apiRequest('/job-applications', { method: 'POST', body: input, schema: z.undefined() });
