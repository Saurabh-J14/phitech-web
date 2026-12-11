import clsx from 'clsx';
import { NavLink } from 'react-router-dom';
import { Cable, LayoutDashboard, Network, UserSearch, Users, Zap } from 'lucide-react';
import { STATUS_DOT, useApiStatus } from './useApiStatus';

const NAV = [
  {
    section: 'Overview',
    items: [{ to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard }],
  },
  {
    section: 'Consumers',
    items: [
      { to: '/consumers', label: 'Consumer List', icon: Users, end: true },
      { to: '/consumers/search', label: 'Consumer Details', icon: UserSearch },
    ],
  },
  {
    section: 'Network',
    items: [
      { to: '/network', label: 'Substation & Feeder', icon: Network },
      { to: '/network/dt', label: 'DT Management', icon: Cable },
    ],
  },
];

export default function Sidebar({ open, onClose }) {
  const status = useApiStatus();
  return (
    <>
      <div
        className={clsx('fixed inset-0 z-30 bg-black/60 backdrop-blur-sm transition lg:hidden', open ? 'opacity-100' : 'pointer-events-none opacity-0')}
        onClick={onClose}
      />
      <aside
        className={clsx(
          'fixed inset-y-0 left-0 z-40 flex w-64 flex-col border-r border-white/[0.06] bg-ink-900/95 backdrop-blur-xl transition-transform lg:translate-x-0',
          open ? 'translate-x-0' : '-translate-x-full',
        )}
      >
        <div className="flex h-16 items-center gap-3 border-b border-white/[0.06] px-5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-brand-400 to-accent-500 shadow-lg shadow-brand-500/30">
            <Zap className="h-5 w-5 text-white" fill="currentColor" />
          </div>
          <div>
            <p className="text-base font-semibold leading-none tracking-tight text-white">
              Phi<span className="text-brand-400">Tech</span>
            </p>
            <p className="mt-1 text-[10px] font-medium uppercase tracking-[0.2em] text-ink-400">UtilityNet Web</p>
          </div>
        </div>

        <nav className="flex-1 space-y-6 overflow-y-auto px-3 py-5">
          {NAV.map((group) => (
            <div key={group.section}>
              <p className="mb-2 px-3 text-[10px] font-semibold uppercase tracking-[0.2em] text-ink-400/70">{group.section}</p>
              <ul className="space-y-0.5">
                {group.items.map(({ to, label, icon: Icon, end }) => (
                  <li key={to}>
                    <NavLink
                      to={to}
                      end={end ?? to === '/network'}
                      onClick={onClose}
                      className={({ isActive }) =>
                        clsx(
                          'group relative flex items-center gap-3 rounded-lg px-3 py-2 text-sm transition',
                          isActive ? 'bg-brand-500/10 text-white' : 'text-ink-300 hover:bg-white/[0.04] hover:text-white',
                        )
                      }
                    >
                      {({ isActive }) => (
                        <>
                          {isActive && <span className="absolute inset-y-1.5 left-0 w-0.5 rounded-full bg-brand-400" />}
                          <Icon className={clsx('h-4 w-4', isActive ? 'text-brand-400' : 'text-ink-400 group-hover:text-ink-300')} />
                          {label}
                        </>
                      )}
                    </NavLink>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </nav>

        <div className="m-3 rounded-xl border border-white/[0.06] bg-ink-850/80 p-3">
          <div className="flex items-center gap-2 text-xs text-ink-300">
            <span className="relative flex h-2 w-2">
              <span className={clsx('absolute inline-flex h-full w-full animate-ping rounded-full opacity-60', STATUS_DOT[status.tone])} />
              <span className={clsx('relative inline-flex h-2 w-2 rounded-full', STATUS_DOT[status.tone])} />
            </span>
            {status.tone === 'up' ? 'Connected to field API' : status.label}
          </div>
          <p className="mt-1 text-[11px] text-ink-400">Same data as the mobile app</p>
        </div>
      </aside>
    </>
  );
}
