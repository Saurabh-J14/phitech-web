import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useQueryClient } from '@tanstack/react-query';
import clsx from 'clsx';
import { ChevronDown, Hash, LogOut, Phone, UserRound } from 'lucide-react';
import { useAuthStore } from '@/core/auth/authStore';

export default function ProfileMenu() {
  const navigate = useNavigate();
  const qc = useQueryClient();
  const { user, logout } = useAuthStore();
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    if (!open) return;
    const close = (e) => !ref.current?.contains(e.target) && setOpen(false);
    const esc = (e) => e.key === 'Escape' && setOpen(false);
    document.addEventListener('mousedown', close);
    document.addEventListener('keydown', esc);
    return () => {
      document.removeEventListener('mousedown', close);
      document.removeEventListener('keydown', esc);
    };
  }, [open]);

  const signOut = () => {
    logout();
    qc.clear();
    navigate('/login', { replace: true });
  };

  const name = user?.name || '';
  const initials = name
    .split(/\s+/)
    .filter(Boolean)
    .map((p) => p[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();
  const [imageFailed, setImageFailed] = useState(false);
  const showImage = user?.image && !imageFailed;

  const Avatar = ({ size = 'h-9 w-9 text-xs' }) =>
    showImage ? (
      <img
        src={user.image}
        alt={name}
        onError={() => setImageFailed(true)}
        className={clsx('shrink-0 rounded-full object-cover ring-1 ring-line/10', size)}
      />
    ) : (
      <div className={clsx('flex shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-brand-500/40 to-accent-500/40 font-semibold text-ink-50 ring-1 ring-line/10', size)}>
        {initials || <UserRound className="h-1/2 w-1/2" />}
      </div>
    );

  return (
    <div className="relative" ref={ref}>
      <button
        onClick={() => setOpen((v) => !v)}
        className={clsx('flex items-center gap-3 rounded-xl py-1 pl-1 pr-2 transition hover:bg-line/[0.04]', open && 'bg-line/[0.04]')}
        aria-haspopup="menu"
        aria-expanded={open}
      >
        <Avatar />
        <div className="hidden text-left sm:block">
          <p className="text-sm font-medium leading-none text-ink-50">{name}</p>
          <p className="mt-1 text-xs text-ink-400">{user?.role}</p>
        </div>
        <ChevronDown className={clsx('h-4 w-4 text-ink-400 transition', open && 'rotate-180')} />
      </button>

      {open && (
        <div role="menu" className="panel absolute right-0 top-[calc(100%+8px)] z-50 w-72 overflow-hidden bg-ink-900/95 p-0 shadow-2xl">
          <div className="flex items-center gap-3 border-b border-line/[0.06] p-4">
            <Avatar size="h-11 w-11 text-sm" />
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold text-ink-50">{name}</p>
              <p className="text-xs text-ink-400">{user?.role}</p>
            </div>
          </div>
          <dl className="space-y-2.5 border-b border-line/[0.06] p-4 text-sm">
            <div className="flex items-center gap-2.5">
              <Hash className="h-4 w-4 text-ink-400" />
              <dt className="text-ink-400">User ID</dt>
              <dd className="ml-auto font-mono text-ink-100">{user?.id || '—'}</dd>
            </div>
            <div className="flex items-center gap-2.5">
              <Phone className="h-4 w-4 text-ink-400" />
              <dt className="text-ink-400">Mobile</dt>
              <dd className="ml-auto font-mono text-ink-100">{user?.mobile || '—'}</dd>
            </div>
            <div className="flex items-center gap-2.5">
              <UserRound className="h-4 w-4 text-ink-400" />
              <dt className="text-ink-400">Role</dt>
              <dd className="ml-auto text-ink-100">{user?.role || '—'}</dd>
            </div>
          </dl>
          <div className="p-2">
            <button role="menuitem" onClick={signOut} className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-rose-300 transition hover:bg-rose-500/10">
              <LogOut className="h-4 w-4" /> Logout
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
