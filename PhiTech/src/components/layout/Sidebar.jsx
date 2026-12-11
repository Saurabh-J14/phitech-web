import { useState } from 'react';
import clsx from 'clsx';
import { NavLink } from 'react-router-dom';
import { Cable, ChevronDown, LayoutDashboard, Network, UserSearch, Users } from 'lucide-react';
import AppIcon from '@/components/ui/AppIcon';
import Wordmark from '@/components/ui/Wordmark';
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

const COLLAPSED_KEY = 'phitech-nav-collapsed';

function useCollapsedGroups() {
  const [collapsed, setCollapsed] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem(COLLAPSED_KEY)) ?? {};
    } catch {
      return {};
    }
  });
  const toggle = (section) =>
    setCollapsed((prev) => {
      const next = { ...prev, [section]: !prev[section] };
      localStorage.setItem(COLLAPSED_KEY, JSON.stringify(next));
      return next;
    });
  return [collapsed, toggle];
}

export default function Sidebar({ open, onClose }) {
  const status = useApiStatus();
  const [collapsed, toggleGroup] = useCollapsedGroups();
  return (
    <>
      <div
        className={clsx('fixed inset-0 z-30 bg-black/60 backdrop-blur-sm transition lg:hidden', open ? 'opacity-100' : 'pointer-events-none opacity-0')}
        onClick={onClose}
      />
      <aside
        className={clsx(
          'fixed inset-y-0 left-0 z-40 flex w-[min(16rem,85vw)] flex-col lg:w-64 border-r border-line/[0.06] bg-ink-900/95 backdrop-blur-xl transition-transform lg:translate-x-0',
          open ? 'translate-x-0' : '-translate-x-full',
        )}
      >
        <div className="flex h-16 items-center gap-3 border-b border-line/[0.06] px-5">
          <AppIcon />
          <div>
            <p className="leading-none">
              <Wordmark className="text-lg" />
            </p>
            <p className="mt-1 text-xs font-semibold">
              <span className="text-mark-red">UtilityNet</span> <span className="text-mark-blue">Web</span>
            </p>
          </div>
        </div>

        <nav className="flex-1 space-y-3 overflow-y-auto px-3 py-5">
          {NAV.map((group) => (
            <div key={group.section}>
              <button
                type="button"
                onClick={() => toggleGroup(group.section)}
                aria-expanded={!collapsed[group.section]}
                className="flex min-h-8 w-full items-center justify-between rounded-md px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[0.2em] text-ink-400/70 transition hover:text-ink-300"
              >
                {group.section}
                <ChevronDown className={clsx('h-3.5 w-3.5 transition-transform duration-200', collapsed[group.section] && '-rotate-90')} />
              </button>
              <div className={clsx('grid transition-[grid-template-rows] duration-200 ease-out', collapsed[group.section] ? 'grid-rows-[0fr]' : 'grid-rows-[1fr]')}>
              <ul className="space-y-0.5 overflow-hidden pt-1">
                {group.items.map(({ to, label, icon: Icon, end }) => (
                  <li key={to}>
                    <NavLink
                      to={to}
                      end={end ?? to === '/network'}
                      onClick={onClose}
                      className={({ isActive }) =>
                        clsx(
                          'group relative flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm transition lg:py-2',
                          isActive ? 'bg-brand-500/10 text-ink-50' : 'text-ink-300 hover:bg-line/[0.04] hover:text-ink-50',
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
            </div>
          ))}
        </nav>

        <div className="m-3 mb-[max(0.75rem,env(safe-area-inset-bottom))] rounded-xl border border-line/[0.06] bg-ink-850/80 p-3">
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
