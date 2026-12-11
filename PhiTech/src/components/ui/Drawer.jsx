import { useEffect } from 'react';
import clsx from 'clsx';
import { X } from 'lucide-react';

export default function Drawer({ open, onClose, title, subtitle, children, width = 'max-w-lg' }) {
  // Stop the page behind the panel from scrolling (matters on phones).
  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prev;
    };
  }, [open]);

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
        role="dialog"
        aria-modal="true"
        aria-hidden={!open}
        className={clsx(
          'absolute inset-y-0 right-0 flex w-full flex-col border-l border-line/[0.06] bg-ink-900 shadow-2xl transition-transform duration-300',
          width,
          open ? 'translate-x-0' : 'translate-x-full',
        )}
      >
        <header className="flex items-start justify-between gap-3 border-b border-line/[0.06] px-4 py-3 sm:px-6 sm:py-4">
          <div className="min-w-0">
            <h2 className="break-words text-base font-semibold text-ink-50">{title}</h2>
            {subtitle && <p className="text-xs text-ink-400">{subtitle}</p>}
          </div>
          <button onClick={onClose} className="-mr-1 flex h-10 w-10 shrink-0 items-center justify-center rounded-lg text-ink-400 hover:bg-line/[0.05] hover:text-ink-50" aria-label="Close">
            <X className="h-5 w-5" />
          </button>
        </header>
        <div className="flex-1 overflow-y-auto overscroll-contain p-4 pb-[max(1rem,env(safe-area-inset-bottom))] sm:p-6">{open && children}</div>
      </aside>
    </div>
  );
}
