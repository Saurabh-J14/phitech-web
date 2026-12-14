import clsx from 'clsx';

export default function Card({ title, subtitle, icon: Icon, actions, className, bodyClassName, children }) {
  return (
    <section className={clsx('panel', className)}>
      {(title || actions) && (
        <header className="flex items-center justify-between gap-3 border-b border-line/[0.06] px-4 py-3 sm:px-5">
          <div className="flex min-w-0 items-center gap-3">
            {Icon && (
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-brand-500/10 text-brand-400">
                <Icon className="h-4 w-4" />
              </div>
            )}
            <div className="min-w-0">
              <h2 className="truncate text-sm font-semibold text-ink-100">{title}</h2>
              {subtitle && <p className="truncate text-xs text-ink-400">{subtitle}</p>}
            </div>
          </div>
          {actions && <div className="flex shrink-0 items-center gap-2">{actions}</div>}
        </header>
      )}
      <div className={clsx('p-4 sm:p-5', bodyClassName)}>{children}</div>
    </section>
  );
}
