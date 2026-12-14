import clsx from 'clsx';
import { NavLink } from 'react-router-dom';
import { Cable, LayoutDashboard, Network, UserSearch, Users } from 'lucide-react';
import AppIcon from '@/components/ui/AppIcon';
import Wordmark from '@/components/ui/Wordmark';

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

// open: whether the menu is showing. overlay: phone/tablet style (covers the page, closes after a tap).
export default function Sidebar({ open, overlay, onClose }) {
  return (
    <>
      {overlay && (
        <div
          className={clsx('fixed inset-0 z-30 bg-black/60 backdrop-blur-sm transition', open ? 'opacity-100' : 'pointer-events-none opacity-0')}
          onClick={onClose}
        />
      )}
      <aside
        id="side-menu"
        aria-label="Main menu"
        inert={!open}
        className={clsx(
          'fixed inset-y-0 left-0 z-40 flex w-[min(16rem,85vw)] flex-col lg:w-64 border-r border-line/[0.06] bg-ink-900/95 backdrop-blur-xl transition-transform duration-300 ease-out',
          open ? 'translate-x-0' : '-translate-x-full',
        )}
      >
        <div className="flex h-12 items-center gap-3 border-b border-line/[0.06] px-5 sm:h-13">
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

        <nav className="flex-1 space-y-5 overflow-y-auto px-3 py-5 pb-[max(1.25rem,env(safe-area-inset-bottom))]">
          {NAV.map((group) => (
            <div key={group.section}>
              <p className="px-3 pb-2 text-[10px] font-semibold uppercase tracking-[0.2em] text-ink-400/70">{group.section}</p>
              <ul className="space-y-0.5">
                {group.items.map(({ to, label, icon: Icon, end }) => (
                  <li key={to}>
                    <NavLink
                      to={to}
                      end={end ?? to === '/network'}
                      onClick={overlay ? onClose : undefined}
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
          ))}
        </nav>
      </aside>
    </>
  );
}
