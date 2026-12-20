import { Component } from "react";

// Catches render errors anywhere below it, so one broken component shows a friendly
// page instead of a blank white screen. (Error boundaries must be class components.)
export default class ErrorBoundary extends Component {
  state = { error: null };

  static getDerivedStateFromError(error) {
    return { error };
  }

  componentDidCatch(error, info) {
    // Hook for a logging service (Sentry etc.) later
    console.error("UI crashed:", error, info?.componentStack);
  }

  render() {
    if (!this.state.error) return this.props.children;

    const isDev = import.meta.env.DEV;
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-white px-4 text-center">
        <h1 className="text-2xl font-semibold text-gray-800">Something went wrong</h1>
        <p className="mt-2 max-w-md text-gray-500">
          An unexpected error happened. Please reload the page. If it keeps happening, contact support.
        </p>
        {isDev && (
          <pre className="mt-4 max-w-2xl overflow-auto rounded bg-gray-100 p-3 text-left text-xs text-red-600">
            {String(this.state.error?.stack || this.state.error)}
          </pre>
        )}
        <div className="mt-6 flex gap-3">
          <button
            onClick={() => window.location.reload()}
            className="rounded-md bg-sky-500 px-5 py-2 text-white hover:bg-sky-600"
          >
            Reload page
          </button>
          <button
            onClick={() => {
              window.location.href = "/";
            }}
            className="rounded-md border border-gray-300 px-5 py-2 text-gray-700 hover:bg-gray-50"
          >
            Go to home
          </button>
        </div>
      </div>
    );
  }
}
