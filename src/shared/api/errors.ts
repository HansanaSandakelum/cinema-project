import * as z from 'zod';

/** Codes the API can send. The interface handles every one of them. */
export const apiErrorCodes = [
  'VALIDATION_FAILED',
  'NOT_SIGNED_IN',
  'NOT_ALLOWED',
  'NOT_FOUND',
  'SEAT_TAKEN',
  'SEAT_LIMIT',
  'HOLD_EXPIRED',
  'SHOWTIME_STARTED',
  'PROMO_INVALID',
  'POINTS_NOT_ENOUGH',
  'PAYMENT_FAILED',
  'SCHEDULE_CLASH',
  'RATE_LIMITED',
] as const;
export type ApiErrorCode = (typeof apiErrorCodes)[number];

/** Problems this app finds by itself: no connection, a bad answer, or an unknown code. */
export type ErrorCode = ApiErrorCode | 'NETWORK' | 'BAD_RESPONSE' | 'UNKNOWN';

export const errorBodySchema = z.object({
  error: z.object({
    code: z.string(),
    message: z.string(),
    requestId: z.string(),
    fieldErrors: z.record(z.string(), z.string()).default({}),
  }),
});
export type ErrorBody = z.input<typeof errorBodySchema>;

interface ApiErrorDetails {
  status: number;
  code: ErrorCode;
  message: string;
  requestId?: string | undefined;
  fieldErrors?: Record<string, string>;
  cause?: unknown;
}

/** Every failed request becomes one of these. */
export class ApiError extends Error {
  readonly status: number;
  readonly code: ErrorCode;
  readonly requestId: string | undefined;
  readonly fieldErrors: Record<string, string>;

  constructor({ status, code, message, requestId, fieldErrors = {}, cause }: ApiErrorDetails) {
    super(message, { cause });
    this.name = 'ApiError';
    this.status = status;
    this.code = code;
    this.requestId = requestId;
    this.fieldErrors = fieldErrors;
  }
}

export const toErrorCode = (code: string): ErrorCode =>
  apiErrorCodes.find((known) => known === code) ?? 'UNKNOWN';
