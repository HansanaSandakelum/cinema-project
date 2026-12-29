import { setupServer } from 'msw/node';
import { afterAll, beforeAll, beforeEach } from 'vitest';
import { resetDb } from '@/mocks/db/store';
import { forceNext } from '@/mocks/force';
import { handlers } from '@/mocks/handlers';

/** Runs the mock API for one test file, with new data for every test. */
export function startMockServer() {
  const server = setupServer(...handlers);
  beforeAll(() => server.listen({ onUnhandledFrame: 'error' }));
  beforeEach(() => {
    sessionStorage.clear();
    resetDb();
    forceNext('none');
  });
  afterAll(() => server.close());
}
