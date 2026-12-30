import { QueryClientProvider, type QueryClient } from '@tanstack/react-query';
import { lazy, Suspense, type ReactNode } from 'react';
import { env } from '@/config/env';
import { queryClient } from '@/shared/api/queryClient';
import { ToastProvider } from '@/shared/ui/Toast';
import { AppErrorBoundary } from './errors/AppErrorBoundary';

const QueryDevtools = import.meta.env.DEV
  ? lazy(async () => ({
      default: (await import('@tanstack/react-query-devtools')).ReactQueryDevtools,
    }))
  : null;

const DevPanel =
  import.meta.env.DEV && env.useMocks
    ? lazy(async () => ({ default: (await import('@/mocks/DevPanel')).DevPanel }))
    : null;

interface ProvidersProps {
  children: ReactNode;
  /** Tests give each page its own, so that nothing is remembered from the test before. */
  client?: QueryClient;
}

export function Providers({ children, client = queryClient }: ProvidersProps) {
  return (
    <AppErrorBoundary>
      <QueryClientProvider client={client}>
        <ToastProvider>
          {children}
          {DevPanel && (
            <Suspense>
              <DevPanel />
            </Suspense>
          )}
        </ToastProvider>
        {QueryDevtools && (
          <Suspense>
            <div className="max-sm:hidden">
              <QueryDevtools buttonPosition="bottom-left" />
            </div>
          </Suspense>
        )}
      </QueryClientProvider>
    </AppErrorBoundary>
  );
}
