import { useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight, Search } from 'lucide-react';
import { humanize } from '@/utils/format';
import { EmptyState } from './States';

export default function DataTable({ rows, columns, onRowClick, pageSize = 12, searchPlaceholder = 'Search…', toolbar, fill = false }) {
  const [query, setQuery] = useState('');
  const [page, setPage] = useState(0);

  const cols = useMemo(() => {
    if (columns) return columns;
    const sample = rows.find((r) => r && typeof r === 'object');
    if (!sample) return [{ key: '__value', header: 'Value', render: (r) => String(r) }];
    return Object.keys(sample)
      .filter((k) => typeof sample[k] !== 'object' || sample[k] === null)
      .slice(0, 8)
      .map((key) => ({ key }));
  }, [rows, columns]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return rows;
    return rows.filter((r) =>
      (typeof r === 'object' ? Object.values(r ?? {}) : [r]).some((v) => String(v ?? '').toLowerCase().includes(q)),
    );
  }, [rows, query]);

  const pages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const current = Math.min(page, pages - 1);
  const visible = filtered.slice(current * pageSize, current * pageSize + pageSize);

  return (
    <div className={fill ? 'flex min-h-0 flex-1 flex-col' : undefined}>
      <div className="flex shrink-0 flex-wrap items-center gap-x-3 gap-y-2 border-b border-line/[0.06] px-3 py-2 sm:px-5">
        <div className="relative w-full sm:max-w-xs">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-400" />
          <input
            className="field h-10 pl-9 sm:h-8"
            type="search"
            enterKeyHint="search"
            autoComplete="off"
            placeholder={searchPlaceholder}
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setPage(0);
            }}
          />
        </div>
        <span className="text-xs text-ink-400">{filtered.length} records</span>
        <div className="ml-auto flex items-center gap-2">{toolbar}</div>
      </div>

      {visible.length === 0 ? (
        <EmptyState title="No matching records" message="Try a different search or filter." />
      ) : (
        <div className={fill ? 'min-h-0 flex-1 overflow-auto overscroll-contain' : 'overflow-x-auto'}>
          {/* Phones: one card per row, label/value pairs. */}
          <ul className="divide-y divide-line/[0.05] md:hidden">
            {visible.map((row, i) => {
              // Column options: `mobileTitle` picks the card heading, `hideOnMobile` drops a column from cards.
              const first = cols.find((c) => c.mobileTitle) ?? cols[0];
              const rest = cols.filter((c) => c !== first && !c.hideOnMobile);
              const labelled = rest.filter((c) => (c.header ?? c.key) !== '');
              const actions = rest.filter((c) => (c.header ?? c.key) === '');
              const Tag = onRowClick ? 'button' : 'div';
              return (
                <li key={i}>
                  <Tag
                    {...(onRowClick ? { type: 'button', onClick: () => onRowClick(row) } : {})}
                    className={`block w-full px-4 py-3 text-left ${onRowClick ? 'transition active:bg-brand-500/[0.06]' : ''}`}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0 text-sm font-medium text-ink-50 [overflow-wrap:anywhere]">{first.render ? first.render(row) : String(row?.[first.key] ?? '—')}</div>
                      {actions.length > 0 && !onRowClick && (
                        <div className="shrink-0">{actions.map((c) => <div key={c.key}>{c.render ? c.render(row) : null}</div>)}</div>
                      )}
                      {onRowClick && <ChevronRight className="mt-0.5 h-4 w-4 shrink-0 text-ink-400" aria-hidden="true" />}
                    </div>
                    {labelled.length > 0 && (
                      <dl className="mt-2 grid grid-cols-2 gap-x-4 gap-y-2 text-xs">
                        {labelled.map((c) => (
                          <div key={c.key} className="min-w-0">
                            <dt className="text-[10px] font-medium uppercase tracking-wider text-ink-400">{c.header ?? humanize(c.key)}</dt>
                            <dd className="mt-0.5 text-ink-300 [overflow-wrap:anywhere]">{c.render ? c.render(row) : String(row?.[c.key] ?? '—')}</dd>
                          </div>
                        ))}
                      </dl>
                    )}
                  </Tag>
                </li>
              );
            })}
          </ul>

          <table className="hidden w-full text-left text-sm md:table">
            <thead className={fill ? 'sticky top-0 z-10 bg-ink-900' : undefined}>
              <tr className="border-b border-line/[0.06] text-xs uppercase tracking-wider text-ink-400">
                {cols.map((c) => (
                  <th key={c.key} className={`whitespace-nowrap px-5 py-2 font-medium ${c.align === 'center' ? 'text-center' : ''}`}>
                    {c.header ?? humanize(c.key)}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {visible.map((row, i) => (
                <tr
                  key={i}
                  onClick={onRowClick ? () => onRowClick(row) : undefined}
                  className={`border-b border-line/[0.04] transition last:border-0 ${onRowClick ? 'cursor-pointer hover:bg-brand-500/[0.05]' : ''}`}
                >
                  {cols.map((c) => (
                    <td key={c.key} className={`whitespace-nowrap px-5 text-ink-300 ${fill ? 'py-1.5' : 'py-2'} ${c.align === 'center' ? 'text-center' : ''}`}>
                      {c.render ? c.render(row) : String(row?.[c.key] ?? '—')}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {pages > 1 && (
        <div className="flex shrink-0 items-center justify-between border-t border-line/[0.06] px-3 py-2 text-xs text-ink-400 sm:px-5">
          <span>
            Page {current + 1} of {pages}
          </span>
          <div className="flex gap-1">
            <button className="flex h-10 w-10 items-center justify-center rounded-md hover:bg-line/[0.05] disabled:opacity-30 sm:h-8 sm:w-8" aria-label="Previous page" disabled={current === 0} onClick={() => setPage(current - 1)}>
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button className="flex h-10 w-10 items-center justify-center rounded-md hover:bg-line/[0.05] disabled:opacity-30 sm:h-8 sm:w-8" aria-label="Next page" disabled={current >= pages - 1} onClick={() => setPage(current + 1)}>
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
