import type { ApiErrorCode } from '@/shared/api/errors';

const statusOf: Record<ApiErrorCode, number> = {
  VALIDATION_FAILED: 422,
  NOT_SIGNED_IN: 401,
  NOT_ALLOWED: 403,
  NOT_FOUND: 404,
  SEAT_TAKEN: 409,
  SEAT_LIMIT: 422,
  HOLD_EXPIRED: 410,
  SHOWTIME_STARTED: 409,
  PROMO_INVALID: 422,
  POINTS_NOT_ENOUGH: 422,
  PAYMENT_FAILED: 402,
  SCHEDULE_CLASH: 409,
  RATE_LIMITED: 429,
};

/** Throw this anywhere in a handler to answer with an API error. */
export class MockError extends Error {
  readonly code: ApiErrorCode;
  readonly status: number;
  readonly fieldErrors: Record<string, string>;

  constructor(code: ApiErrorCode, message: string, fieldErrors: Record<string, string> = {}) {
    super(message);
    this.code = code;
    this.status = statusOf[code];
    this.fieldErrors = fieldErrors;
  }
}
