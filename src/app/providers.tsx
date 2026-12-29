import { QueryClientProvider } from '@tanstack/react-query';
import { lazy, Suspense, useState, type ReactNode } from 'react';
import { env } from '@/config/env';
import { createQueryClient } from '@/shared/api/queryClient';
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

export function Providers({ children }: { children: ReactNode }) {
  const [queryClient] = useState(createQueryClient);
  return (
    <AppErrorBoundary>
      <QueryClientProvider client={queryClient}>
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
