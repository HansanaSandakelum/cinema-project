import { Component, type ErrorInfo, type ReactNode } from 'react';
import { createLogger } from '@/shared/lib/logger';
import { ErrorState } from '@/shared/ui/ErrorState';

const log = createLogger('app');

/** The last safety net, for errors outside the router. */
export class AppErrorBoundary extends Component<{ children: ReactNode }, { error?: Error }> {
  override state: { error?: Error } = {};

  static getDerivedStateFromError(error: Error) {
    return { error };
  }

  override componentDidCatch(error: Error, info: ErrorInfo) {
    log.error(error.message, { stack: info.componentStack });
  }

  override render() {
    if (!this.state.error) return this.props.children;
    return (
      <main className="side-padding">
        <ErrorState error={this.state.error} onRetry={() => window.location.reload()} />
      </main>
    );
  }
}
