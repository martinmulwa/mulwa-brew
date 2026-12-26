/**
 * Mulwa Brews — Route Error Boundary for Lazy Page Transitions
 * Developed by MULWA (Kilimani, Nairobi, Kenya)
 */

import React from 'react';

interface RouteErrorBoundaryProps {
  resetKey: string;
  onGoHome: () => void;
  children: React.ReactNode;
}

interface RouteErrorBoundaryState {
  hasError: boolean;
  isModuleLoadError: boolean;
}

function isDynamicImportError(error: unknown): boolean {
  const message = error instanceof Error ? error.message : String(error ?? '');
  return (
    /Failed to fetch dynamically imported module/i.test(message) ||
    /Loading chunk .* failed/i.test(message) ||
    /error loading dynamically imported module/i.test(message)
  );
}

export class RouteErrorBoundary extends React.Component<
  RouteErrorBoundaryProps,
  RouteErrorBoundaryState
> {
  state: RouteErrorBoundaryState = { hasError: false, isModuleLoadError: false };

  static getDerivedStateFromError(error: unknown): RouteErrorBoundaryState {
    return {
      hasError: true,
      isModuleLoadError: isDynamicImportError(error),
    };
  }

  componentDidUpdate(prevProps: RouteErrorBoundaryProps): void {
    if (this.state.hasError && prevProps.resetKey !== this.props.resetKey) {
      this.setState({ hasError: false, isModuleLoadError: false });
    }
  }

  private handleRetry = (): void => {
    if (this.state.isModuleLoadError) {
      window.location.reload();
      return;
    }
    this.setState({ hasError: false, isModuleLoadError: false });
  };

  render(): React.ReactNode {
    if (!this.state.hasError) {
      return this.props.children;
    }

    return (
      <main
        className="min-h-[100dvh] w-full flex flex-col items-center justify-center px-6 py-24 text-center"
        style={{ backgroundColor: '#fff6ea', color: '#2b0d07' }}
      >
        <h1 className="font-display font-extrabold text-3xl sm:text-4xl tracking-tight m-0">
          This page took a breather
        </h1>
        <p className="text-base opacity-80 leading-relaxed mt-4 mb-8 max-w-md">
          We couldn&apos;t finish loading this view right now. Give it another try or head back to
          the bar.
        </p>
        <div className="flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={this.handleRetry}
            className="bb-btn-coral px-7 py-3 text-xs font-display font-bold uppercase tracking-[0.1em] cursor-pointer"
          >
            Try again
          </button>
          <button
            type="button"
            onClick={this.props.onGoHome}
            className="bb-btn-outline px-7 py-3 text-xs font-display font-bold uppercase tracking-[0.1em] cursor-pointer"
          >
            Back to bar
          </button>
        </div>
      </main>
    );
  }
}
