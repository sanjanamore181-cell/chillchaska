import { Component } from 'react';

export default class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, info) {
    if (typeof this.props.onError === 'function') {
      this.props.onError(error, info);
    } else if (import.meta.env.DEV) {
      console.error('UI ErrorBoundary caught an error:', error, info);
    }
  }

  handleReset = () => {
    this.setState({ hasError: false, error: null });
    this.props.onReset?.();
  };

  render() {
    if (this.state.hasError) {
      if (this.props.fallback) {
        return typeof this.props.fallback === 'function'
          ? this.props.fallback({ error: this.state.error, reset: this.handleReset })
          : this.props.fallback;
      }

      return (
        <div
          role="alert"
          className="flex min-h-[60vh] flex-col items-center justify-center gap-4 bg-[#07070A] px-6 py-20 text-center text-[#F4EFE6]"
        >
          <p className="text-[11px] font-bold uppercase tracking-[0.26em] text-[#E090A4]">
            ChillChaska
          </p>
          <h1 className="font-serif text-4xl leading-none">
            Something spilled.
          </h1>
          <p className="max-w-md text-sm leading-relaxed text-[#F4EFE6]/65">
            {this.state.error?.message || 'An unexpected error occurred while rendering this view.'}
          </p>
          <button
            type="button"
            onClick={this.handleReset}
            className="mt-2 rounded-full border border-[#F4EFE6]/25 px-6 py-2.5 text-[11px] font-bold uppercase tracking-[0.18em] text-[#F4EFE6] transition hover:bg-[#F4EFE6] hover:text-[#07070A]"
          >
            Try again
          </button>
        </div>
      );
    }

    return this.props.children;
  }
}
