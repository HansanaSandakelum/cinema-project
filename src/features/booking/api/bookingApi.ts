import * as z from 'zod';
import { apiRequest } from '@/shared/api/client';
import {
  bookingCreatedSchema,
  bookingSchema,
  holdSchema,
  quoteSchema,
  type BookingInput,
  type HoldInput,
  type QuoteInput,
} from '../model/schemas';

/** Carries a guest's booking token. Members use their session instead. */
const tokenHeader = (accessToken?: string): Record<string, string> =>
  accessToken ? { 'X-Booking-Token': accessToken } : {};
const bookingPath = (reference: string) => `/bookings/${encodeURIComponent(reference)}`;
const holdPath = (id: string) => `/holds/${encodeURIComponent(id)}`;

export const createHold = (input: HoldInput) =>
  apiRequest('/holds', { method: 'POST', body: input, schema: holdSchema });

export const getHold = (id: string, signal?: AbortSignal) =>
  apiRequest(holdPath(id), { schema: holdSchema, signal });

export const releaseHold = (id: string) =>
  apiRequest(holdPath(id), { method: 'DELETE', schema: z.undefined() });

export const createQuote = (input: QuoteInput, signal?: AbortSignal) =>
  apiRequest('/quotes', { method: 'POST', body: input, schema: quoteSchema, signal });

/** Use one key for one press of "Pay now". Sending it again returns the same booking. */
export const createBooking = (input: BookingInput, idempotencyKey: string) =>
  apiRequest('/bookings', {
    method: 'POST',
    body: input,
    headers: { 'Idempotency-Key': idempotencyKey },
    schema: bookingCreatedSchema,
  });

export const getBooking = (reference: string, accessToken?: string, signal?: AbortSignal) =>
  apiRequest(bookingPath(reference), {
    headers: tokenHeader(accessToken),
    schema: bookingSchema,
    signal,
  });

export const cancelBooking = (reference: string, accessToken?: string) =>
  apiRequest(`${bookingPath(reference)}/cancel`, {
    method: 'POST',
    headers: tokenHeader(accessToken),
    schema: bookingSchema,
  });
