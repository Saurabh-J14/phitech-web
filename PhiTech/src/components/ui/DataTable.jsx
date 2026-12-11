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
      <div className="flex shrink-0 flex-wrap items-center gap-3 border-b border-line/[0.06] px-5 py-3">
        <div className="relative w-full max-w-xs">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-400" />
          <input
            className="field h-9 pl-9"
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
        <div className={fill ? 'min-h-0 flex-1 overflow-auto' : 'overflow-x-auto'}>
          <table className="w-full text-left text-sm">
            <thead className={fill ? 'sticky top-0 z-10 bg-ink-900' : undefined}>
              <tr className="border-b border-line/[0.06] text-xs uppercase tracking-wider text-ink-400">
                {cols.map((c) => (
                  <th key={c.key} className="whitespace-nowrap px-5 py-3 font-medium">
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
                    <td key={c.key} className={`whitespace-nowrap px-5 text-ink-300 ${fill ? 'py-2.5' : 'py-3'}`}>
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
        <div className="flex shrink-0 items-center justify-between border-t border-line/[0.06] px-5 py-2.5 text-xs text-ink-400">
          <span>
            Page {current + 1} of {pages}
          </span>
          <div className="flex gap-1">
            <button className="rounded-md p-1.5 hover:bg-line/[0.05] disabled:opacity-30" disabled={current === 0} onClick={() => setPage(current - 1)}>
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button className="rounded-md p-1.5 hover:bg-line/[0.05] disabled:opacity-30" disabled={current >= pages - 1} onClick={() => setPage(current + 1)}>
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
