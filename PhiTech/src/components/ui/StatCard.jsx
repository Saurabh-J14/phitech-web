import clsx from 'clsx';
import { formatNumber } from '@/utils/format';
import { Skeleton } from './States';

const TONES = {
  cyan: 'from-cyan-400/20 text-cyan-300',
  green: 'from-emerald-400/20 text-emerald-300',
  amber: 'from-amber-400/20 text-amber-300',
  violet: 'from-indigo-400/20 text-indigo-300',
};

export default function StatCard({ label, value, hint, icon: Icon, tone = 'cyan', loading }) {
  return (
    <div className="panel group relative h-full overflow-hidden px-3.5 py-3 sm:px-5 sm:py-4">
      <div className={clsx('pointer-events-none absolute -right-8 -top-8 h-28 w-28 rounded-full bg-gradient-to-br to-transparent blur-2xl', TONES[tone])} />
      <div className="relative flex items-start justify-between gap-2">
        <div className="min-w-0">
          <p className="text-[10px] font-medium uppercase tracking-wider text-ink-400 sm:text-xs">{label}</p>
          {loading ? (
            <Skeleton className="mt-2 h-7 w-20" />
          ) : (
            <p className="mt-1.5 font-mono text-2xl font-medium sm:text-[1.7rem] leading-tight tracking-tight text-ink-50">{formatNumber(value)}</p>
          )}
          {hint && <p className="mt-1 text-[11px] leading-snug text-ink-400 sm:text-xs">{hint}</p>}
        </div>
        {Icon && (
          <div className={clsx('flex h-8 w-8 shrink-0 items-center justify-center rounded-xl sm:h-9 sm:w-9 border border-line/[0.06] bg-ink-850', TONES[tone].split(' ')[1])}>
            <Icon className="h-[18px] w-[18px]" />
          </div>
        )}
      </div>
    </div>
  );
}
