import { useEffect } from 'react';
import clsx from 'clsx';
import { X } from 'lucide-react';

export default function Drawer({ open, onClose, title, subtitle, children, width = 'max-w-lg' }) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  return (
    <div className={clsx('fixed inset-0 z-50', !open && 'pointer-events-none')}>
      <div className={clsx('absolute inset-0 bg-black/60 backdrop-blur-sm transition', open ? 'opacity-100' : 'opacity-0')} onClick={onClose} />
      <aside
        className={clsx(
          'absolute inset-y-0 right-0 flex w-full flex-col border-l border-line/[0.06] bg-ink-900 shadow-2xl transition-transform duration-300',
          width,
          open ? 'translate-x-0' : 'translate-x-full',
        )}
      >
        <header className="flex items-start justify-between gap-4 border-b border-line/[0.06] px-6 py-4">
          <div>
            <h2 className="text-base font-semibold text-ink-50">{title}</h2>
            {subtitle && <p className="text-xs text-ink-400">{subtitle}</p>}
          </div>
          <button onClick={onClose} className="rounded-lg p-1.5 text-ink-400 hover:bg-line/[0.05] hover:text-ink-50" aria-label="Close">
            <X className="h-4 w-4" />
          </button>
        </header>
        <div className="flex-1 overflow-y-auto p-6">{open && children}</div>
      </aside>
    </div>
  );
}
