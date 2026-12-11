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
    <div className="panel group relative overflow-hidden p-5">
      <div className={clsx('pointer-events-none absolute -right-8 -top-8 h-28 w-28 rounded-full bg-gradient-to-br to-transparent blur-2xl', TONES[tone])} />
      <div className="relative flex items-start justify-between">
        <div>
          <p className="text-xs font-medium uppercase tracking-wider text-ink-400">{label}</p>
          {loading ? (
            <Skeleton className="mt-3 h-8 w-24" />
          ) : (
            <p className="mt-2 font-mono text-3xl font-medium tracking-tight text-ink-50">{formatNumber(value)}</p>
          )}
          {hint && <p className="mt-1.5 text-xs text-ink-400">{hint}</p>}
        </div>
        {Icon && (
          <div className={clsx('flex h-10 w-10 items-center justify-center rounded-xl border border-line/[0.06] bg-ink-850', TONES[tone].split(' ')[1])}>
            <Icon className="h-5 w-5" />
          </div>
        )}
      </div>
    </div>
  );
}
