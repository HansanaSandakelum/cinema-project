import { setupWorker } from 'msw/browser';
import { createLogger } from '@/shared/lib/logger';
import { handlers } from './handlers';

const worker = setupWorker(...handlers);

/** Answers every /api/v1 request in the browser. Pictures and pages pass through. */
export async function startMockApi() {
  await worker.start({ quiet: true, onUnhandledFrame: 'bypass' });
  createLogger('mocks').info('The mock API is on. No booking or payment is real.');
}
