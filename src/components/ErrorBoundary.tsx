import React from 'react';
import { AlertTriangle, RefreshCw } from 'lucide-react';
import { EL01Button, EL05Card, EL14IconTile } from './glass';

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    const raw = error?.message || 'An unexpected error occurred.';
    let friendly = raw;
    try {
      const parsed = JSON.parse(raw) as {
        error?: string;
        operationType?: string;
        path?: string;
      };
      if (parsed && parsed.error && parsed.operationType) {
        friendly = `Cloud sync failed (${parsed.operationType}): ${parsed.error}`;
      }
    } catch {
      // plain error message
    }
    return {
      hasError: true,
      message: friendly,
    };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div
          className="min-h-dvh flex items-center justify-center p-5"
          style={{ background: 'var(--bg)', color: 'var(--t)' }}
        >
          <EL05Card padding="lg" className="max-w-[420px] w-full text-center flex flex-col items-center gap-4">
            <EL14IconTile
              className="w-12 h-12 rounded-[16px]"
              style={{ background: 'var(--danger)', color: '#FFFFFF' }}
            >
              <AlertTriangle size={22} strokeWidth={2} />
            </EL14IconTile>
            <div className="flex flex-col gap-1.5">
              <h1 className="section text-[var(--t)]">
                Something went wrong
              </h1>
              <p className="text-[14px] text-[var(--t2)] break-words leading-relaxed">
                {this.state.message}
              </p>
            </div>
            <EL01Button
              variant="primary"
              fullWidth
              startIcon={<RefreshCw size={16} strokeWidth={2} />}
              onClick={() => window.location.reload()}
            >
              Reload App
            </EL01Button>
          </EL05Card>
        </div>
      );
    }

    return this.props.children;
  }
}