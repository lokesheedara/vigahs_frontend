// test/msw/server.ts
import { afterAll, afterEach, beforeAll } from 'vitest';
import { setupServer } from 'msw/node';
import type { RequestHandler } from 'msw';

/** Same origin + prefix as the configured axios instance. */
export const API_BASE = 'http://localhost:8000/api/v1';

/** Shared mock API server. Handlers are registered per test via `server.use`. */
export const server = setupServer();

/**
 * Wire the mock API server into the current test file: started before the suite,
 * handlers reset between tests, stopped at the end.
 *
 * Unhandled requests fail the test rather than hitting the network, so a missing
 * handler shows up as an explicit error instead of a hanging query.
 */
export function useMockApi(...defaultHandlers: RequestHandler[]): void {
  beforeAll(() => {
    server.listen({ onUnhandledRequest: 'error' });
  });

  afterEach(() => {
    server.resetHandlers(...defaultHandlers);
  });

  afterAll(() => {
    server.close();
  });

  if (defaultHandlers.length > 0) {
    beforeAll(() => {
      server.use(...defaultHandlers);
    });
  }
}
