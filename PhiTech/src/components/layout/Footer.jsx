import clsx from 'clsx';
import TechLabsCredit from '@/components/ui/TechLabsCredit';
import { STATUS_DOT, useApiStatus } from './useApiStatus';

export default function Footer() {
  const status = useApiStatus();
  return (
    <footer className="mx-auto flex max-w-[1400px] flex-col gap-3 border-t border-line/[0.06] px-4 py-5 text-xs text-ink-400 sm:flex-row sm:items-center sm:justify-between lg:px-8">
      <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
        <p>© {new Date().getFullYear()} PhiTech · UtilityNet Web</p>
        <TechLabsCredit size="h-5" />
      </div>
      <div className="flex items-center gap-5">
        <span className="flex items-center gap-2">
          <span className={clsx('h-2 w-2 rounded-full', STATUS_DOT[status.tone])} />
          {status.label}
        </span>
        <a href="#" className="transition hover:text-brand-400">
          Privacy
        </a>
        <a href="#" className="transition hover:text-brand-400">
          Support
        </a>
      </div>
    </footer>
  );
}
