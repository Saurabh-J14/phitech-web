import { useEffect } from 'react';
import clsx from 'clsx';
import { X } from 'lucide-react';

// variant "side": panel sliding in from the right (forms).
// variant "modal": centred window sized to its content; on phones it slides up from the bottom.
export default function Drawer({ open, onClose, title, subtitle, children, width = 'max-w-lg', variant = 'side' }) {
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

  const modal = variant === 'modal';

  return (
    <div className={clsx('fixed inset-0 z-50', modal && 'flex items-end justify-center sm:items-center sm:p-6', !open && 'pointer-events-none')}>
      <div className={clsx('absolute inset-0 bg-black/60 backdrop-blur-sm transition duration-300', open ? 'opacity-100' : 'opacity-0')} onClick={onClose} />
      <aside
        role="dialog"
        aria-modal="true"
        aria-hidden={!open}
        className={clsx(
          'flex w-full flex-col bg-ink-900 shadow-2xl transition duration-300 ease-out',
          width,
          modal
            ? [
                'relative max-h-[92dvh] rounded-t-2xl border border-line/[0.08] sm:max-h-[calc(100dvh-3rem)] sm:rounded-2xl',
                open ? 'translate-y-0 opacity-100 sm:scale-100' : 'translate-y-full opacity-0 sm:translate-y-0 sm:scale-95',
              ]
            : ['absolute inset-y-0 right-0 border-l border-line/[0.06]', open ? 'translate-x-0' : 'translate-x-full'],
        )}
      >
        <header className={clsx('flex shrink-0 items-center justify-between gap-3 border-b border-line/[0.06]', modal ? 'py-1.5 pl-4 pr-2 sm:pl-5' : 'px-4 py-3 sm:px-6 sm:py-4')}>
          <div className="min-w-0">
            <h2 className="break-words text-base font-semibold text-ink-50">{title}</h2>
            {subtitle && <p className="text-xs text-ink-400">{subtitle}</p>}
          </div>
          <button onClick={onClose} className="-mr-1 flex h-10 w-10 shrink-0 items-center justify-center rounded-lg text-ink-400 hover:bg-line/[0.05] hover:text-ink-50" aria-label="Close">
            <X className="h-5 w-5" />
          </button>
        </header>
        <div className={clsx('overflow-y-auto overscroll-contain', modal ? 'p-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] sm:p-4' : 'flex-1 p-4 pb-[max(1rem,env(safe-area-inset-bottom))] sm:p-6')}>
          {open && children}
        </div>
      </aside>
    </div>
  );
}
