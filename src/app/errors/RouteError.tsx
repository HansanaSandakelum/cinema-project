import { useEffect } from 'react';
import { isRouteErrorResponse, useRevalidator, useRouteError } from 'react-router';
import { createLogger } from '@/shared/lib/logger';
import { ErrorState } from '@/shared/ui/ErrorState';
import { NotFoundPage } from '../pages/NotFoundPage';

const log = createLogger('route');

/**
 * Shown in place of a page, or of a whole layout, that failed.
 * Because it sits inside the layout, a broken page never takes the menu down.
 */
export function RouteError() {
  const error = useRouteError();
  const revalidator = useRevalidator();
  const missing = isRouteErrorResponse(error) && error.status === 404;

  useEffect(() => {
    if (!missing) log.error(error instanceof Error ? error.message : 'Route failed');
  }, [error, missing]);

  if (missing) return <NotFoundPage />;
  return (
    <main className="side-padding pt-28">
      <ErrorState
        error={error}
        onRetry={() => void revalidator.revalidate()}
        retrying={revalidator.state === 'loading'}
      />
    </main>
  );
}
