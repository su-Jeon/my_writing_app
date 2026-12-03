import React from 'react';
import { Sprout } from 'lucide-react';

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
    return {
      hasError: true,
      message: error?.message || 'Something unexpected happened.',
    };
  }

  componentDidCatch(error: Error, info: React.ErrorInfo): void {
    console.error('Grow My Words ErrorBoundary:', error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#F6FAF4] flex items-center justify-center p-6">
          <div className="max-w-md w-full bg-white border border-[#D8E5D4] rounded-2xl p-8 text-center shadow-sm">
            <div className="w-12 h-12 rounded-xl bg-[#EAF4E6] text-[#2F7D32] flex items-center justify-center mx-auto mb-4">
              <Sprout className="w-6 h-6" />
            </div>
            <h1 className="text-xl font-bold text-[#1D2B1F] mb-2">
              Oops! Let&apos;s refresh Sprout.
            </h1>
            <p className="text-sm text-[#4B5E4E] mb-6 leading-relaxed">
              Your writing is saved safely on this device. Press the button below to come right back.
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="px-6 py-3 rounded-xl bg-[#2E7D32] hover:bg-[#256628] text-white font-semibold text-sm transition-colors cursor-pointer"
            >
              Reload Grow My Words
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
