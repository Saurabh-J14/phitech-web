import clsx from 'clsx';
import TechLabsCredit from '@/components/ui/TechLabsCredit';
import { STATUS_DOT, useApiStatus } from './useApiStatus';

export default function Footer() {
  const status = useApiStatus();
  return (
    <footer className="mx-auto flex w-full max-w-[1400px] flex-col gap-1 border-t border-line/[0.06] px-4 py-2 pb-[max(0.5rem,env(safe-area-inset-bottom))] text-xs text-ink-400 sm:flex-row sm:items-center sm:justify-between sm:py-2.5 lg:px-8">
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 sm:gap-x-5">
        <p>
          © {new Date().getFullYear()} PhiTech<span className="hidden sm:inline"> · UtilityNet Web</span>
        </p>
        <TechLabsCredit size="h-5" />
      </div>
      {/* Live API check: green only after the API has actually answered. */}
      <span className="flex items-center gap-2" role="status" aria-live="polite">
        <span className="relative flex h-2 w-2">
          {status.tone === 'up' && <span className={clsx('absolute inline-flex h-full w-full animate-ping rounded-full opacity-60', STATUS_DOT.up)} />}
          <span className={clsx('relative inline-flex h-2 w-2 rounded-full', STATUS_DOT[status.tone])} />
        </span>
        {status.label}
      </span>
    </footer>
  );
}
