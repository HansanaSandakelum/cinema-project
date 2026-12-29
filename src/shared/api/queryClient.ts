import { QueryClient } from '@tanstack/react-query';
import { ApiError } from './errors';

/** Trying again helps when the connection or server failed. It does not help a refusal. */
export const shouldRetry = (failures: number, error: Error): boolean =>
  failures < 2 && error instanceof ApiError && (error.code === 'NETWORK' || error.status >= 500);

export const createQueryClient = () =>
  new QueryClient({
    defaultOptions: {
      queries: { staleTime: 60_000, retry: shouldRetry },
      mutations: { retry: false },
    },
  });
