import { Component, useEffect } from 'react';
import { isRouteErrorResponse, useNavigate, useRouteError } from 'react-router-dom';
import { AlertTriangle, Home, RotateCw } from 'lucide-react';
import Button from './Button';

const RELOAD_FLAG = 'phitech-chunk-reload';

// After a new deploy, a tab opened earlier asks for page files that no longer exist.
function isChunkLoadError(error) {
  const message = String(error?.message ?? error ?? '');
  return /dynamically imported module|Importing a module script failed|error loading dynamically imported|Failed to fetch dynamically|ChunkLoadError|Unable to preload CSS/i.test(message);
}

function describe(error) {
  if (isRouteErrorResponse(error)) {
    return error.status === 404 ? 'This page does not exist.' : `${error.status} ${error.statusText || ''}`.trim();
  }
  if (isChunkLoadError(error)) return 'A newer version of the app is available. Reload to continue.';
  if (typeof navigator !== 'undefined' && navigator.onLine === false) return 'You appear to be offline. Check your connection and try again.';
  return 'An unexpected error stopped this screen from loading. Your data is safe.';
}

function ErrorView({ error, onHome, fullPage = false }) {
  const isDev = import.meta.env.DEV;
  return (
    <div
      role="alert"
      className={
        fullPage
          ? 'flex min-h-[100dvh] items-center justify-center bg-ink-950 px-5 py-10'
          : 'flex flex-1 items-center justify-center px-2 py-10'
      }
    >
      <div className="panel w-full max-w-md p-6 text-center sm:p-8">
        <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-2xl border border-rose-500/20 bg-rose-500/10 text-rose-400">
          <AlertTriangle className="h-5 w-5" />
        </div>
        <h1 className="text-lg font-semibold text-ink-50">Something went wrong</h1>
        <p className="mt-2 text-sm text-ink-400">{describe(error)}</p>
        {isDev && error?.message && (
          <pre className="mt-4 max-h-40 overflow-auto rounded-lg bg-ink-850 p-3 text-left text-[11px] text-ink-300">{error.message}</pre>
        )}
        <div className="mt-6 flex flex-col gap-2 sm:flex-row sm:justify-center">
          <Button icon={RotateCw} className="justify-center" onClick={() => window.location.reload()}>
            Reload
          </Button>
          <Button variant="secondary" icon={Home} className="justify-center" onClick={onHome}>
            Go to dashboard
          </Button>
        </div>
      </div>
    </div>
  );
}

/** Router-level error screen (crashes inside a page, or a page that fails to load). */
export function RouteErrorScreen({ fullPage = false }) {
  const error = useRouteError();
  const navigate = useNavigate();

  useEffect(() => {
    if (!isChunkLoadError(error)) return;
    // Reload once to pick up the new build; never loop.
    if (!sessionStorage.getItem(RELOAD_FLAG)) {
      sessionStorage.setItem(RELOAD_FLAG, '1');
      window.location.reload();
    }
  }, [error]);

  useEffect(() => {
    if (import.meta.env.DEV) console.error(error);
  }, [error]);

  return <ErrorView error={error} fullPage={fullPage} onHome={() => navigate('/dashboard', { replace: true })} />;
}

/** Last-resort boundary for anything outside the router. */
export class AppErrorBoundary extends Component {
  state = { error: null };

  static getDerivedStateFromError(error) {
    return { error };
  }

  componentDidCatch(error) {
    if (import.meta.env.DEV) console.error(error);
  }

  render() {
    if (this.state.error) {
      return <ErrorView fullPage error={this.state.error} onHome={() => window.location.assign('/dashboard')} />;
    }
    return this.props.children;
  }
}

/** Clears the one-time reload flag once the app has started fine. */
export function clearChunkReloadFlag() {
  try {
    sessionStorage.removeItem(RELOAD_FLAG);
  } catch {
    /* storage unavailable (private mode) */
  }
}
