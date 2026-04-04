import React from 'react';

export class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    console.error('ErrorBoundary caught an error', error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-slate-950 p-6 text-center">
          <div className="max-w-md w-full p-8 rounded-3xl border border-red-500/20 bg-slate-900/50 backdrop-blur-xl shadow-2xl space-y-6">
            <div className="text-6xl">⚠️</div>
            <h1 className="text-2xl font-display font-bold text-white uppercase tracking-tight">
              Clinical Module Crash
            </h1>
            <p className="text-slate-400 text-sm leading-relaxed">
              A runtime error occurred in the screening interface. This usually happens due to stale session data or a missing dependency.
            </p>
            <div className="p-4 rounded-xl bg-black/40 border border-white/5 text-left overflow-auto max-h-32">
              <code className="text-[10px] text-red-400 font-mono break-all">
                {this.state.error?.message || 'Unknown Error'}
              </code>
            </div>
            <button
              onClick={() => {
                localStorage.clear();
                window.location.reload();
              }}
              className="w-full py-3 rounded-xl bg-gradient-to-r from-blue-600 to-violet-600 text-white font-bold text-xs uppercase tracking-widest shadow-lg hover:brightness-110 transition-all"
            >
              Clear Session & Restart
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
