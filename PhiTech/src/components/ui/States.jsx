import { AlertTriangle, Inbox } from 'lucide-react';
import LoadingSpinner from '@/components/rare/LoadingSpinner';
import Button from './Button';

export function Spinner({ label = 'Loading…' }) {
  return (
    <div className="flex items-center justify-center py-10">
      <LoadingSpinner text={label} />
    </div>
  );
}

export function Skeleton({ className = 'h-4 w-full' }) {
  return <div aria-hidden="true" className={`shimmer rounded-md ${className}`} />;
}

// Shimmer stand-in for a DataTable: search bar, then rows (table on desktop, cards on phones).
const ROW_WIDTHS = ['w-28', 'w-24', 'w-36', 'w-28', 'w-16', 'w-8', 'w-32'];
export function TableSkeleton({ rows = 8 }) {
  return (
    <div className="flex min-h-0 flex-1 flex-col" role="status" aria-label="Loading list">
      <div className="flex items-center gap-3 border-b border-line/[0.06] px-3 py-2 sm:px-5">
        <Skeleton className="h-10 w-full sm:h-8 sm:max-w-xs" />
        <Skeleton className="hidden h-3 w-16 sm:block" />
      </div>
      <div className="hidden border-b border-line/[0.06] px-5 py-3 md:flex md:gap-8">
        {ROW_WIDTHS.map((w, i) => (
          <Skeleton key={i} className={`h-2.5 ${w} opacity-70`} />
        ))}
      </div>
      <ul className="min-h-0 flex-1 divide-y divide-line/[0.04] overflow-hidden">
        {Array.from({ length: rows }, (_, r) => (
          <li key={r} className="px-4 py-3 md:flex md:items-center md:gap-8 md:px-5 md:py-2.5">
            {/* Desktop: one bar per column */}
            {ROW_WIDTHS.map((w, i) => (
              <Skeleton key={i} className={`hidden h-3.5 md:block ${w}`} />
            ))}
            {/* Phones: card-like block */}
            <div className="space-y-2 md:hidden">
              <Skeleton className="h-4 w-40" />
              <div className="grid grid-cols-2 gap-x-4 gap-y-2">
                <Skeleton className="h-3 w-24" />
                <Skeleton className="h-3 w-20" />
                <Skeleton className="h-3 w-28" />
                <Skeleton className="h-3 w-16" />
              </div>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function EmptyState({ icon: Icon = Inbox, title = 'Nothing here yet', message }) {
  return (
    <div className="flex flex-col items-center justify-center px-6 py-12 text-center">
      <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl border border-line/[0.06] bg-ink-850 text-ink-400">
        <Icon className="h-5 w-5" />
      </div>
      <p className="text-sm font-medium text-ink-100">{title}</p>
      {message && <p className="mt-1 max-w-sm text-xs text-ink-400">{message}</p>}
    </div>
  );
}

export function ErrorState({ error, onRetry }) {
  return (
    <div className="flex flex-col items-center justify-center px-6 py-10 text-center">
      <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl border border-rose-500/20 bg-rose-500/10 text-rose-300">
        <AlertTriangle className="h-5 w-5" />
      </div>
      <p className="text-sm font-medium text-ink-100">Couldn't load data</p>
      <p className="mt-1 max-w-sm text-xs text-ink-400">{error?.message ?? 'Something went wrong.'}</p>
      {onRetry && (
        <Button variant="secondary" size="sm" className="mt-4" onClick={onRetry}>
          Try again
        </Button>
      )}
    </div>
  );
}

// Whole-page shimmer shown while a page's code downloads: title, four cards and a large panel.
// Generic page shimmer (page title + one large card), for pages other than the dashboard.
export function ContentSkeleton() {
  return (
    <div className="flex min-h-0 flex-1 flex-col gap-3" role="status" aria-label="Loading page">
      <div className="mb-1 space-y-2">
        <Skeleton className="h-2.5 w-20" />
        <Skeleton className="h-6 w-56" />
        <Skeleton className="h-3.5 w-80 max-w-full" />
      </div>
      <div className="panel flex min-h-[320px] flex-1 flex-col overflow-hidden">
        <TableSkeleton />
      </div>
    </div>
  );
}

// Dashboard-shaped shimmer: title, four stat cards and the list.
export function PageSkeleton() {
  return (
    <div className="flex min-h-0 flex-1 flex-col gap-4" role="status" aria-label="Loading page">
      <div className="space-y-2">
        <Skeleton className="h-6 w-56" />
        <Skeleton className="h-3.5 w-80 max-w-full" />
      </div>
      <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
        {Array.from({ length: 4 }, (_, i) => (
          <div key={i} className="panel space-y-3 px-4 py-4">
            <Skeleton className="h-3 w-24" />
            <Skeleton className="h-7 w-16" />
            <Skeleton className="h-3 w-32 max-w-full" />
          </div>
        ))}
      </div>
      <div className="panel flex min-h-[320px] flex-1 flex-col overflow-hidden">
        <TableSkeleton />
      </div>
    </div>
  );
}
