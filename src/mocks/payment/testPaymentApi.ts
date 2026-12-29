import * as z from 'zod';
import { apiRequest } from '@/shared/api/client';

export type TestPaymentResult = 'pay' | 'fail' | 'leave';

/** Tells the mock server what the "provider" decided. A real provider calls the backend itself. */
export const sendTestPayment = (reference: string, result: TestPaymentResult) =>
  apiRequest(`/test-payments/${encodeURIComponent(reference)}/${result}`, {
    method: 'POST',
    schema: z.undefined(),
  });
