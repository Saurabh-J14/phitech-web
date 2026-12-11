import { useState } from 'react';
import clsx from 'clsx';
import { useNavigate } from 'react-router-dom';
import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts';
import { CheckCircle2, Clock3, Pencil, RefreshCw, Users, Zap } from 'lucide-react';
import Card from '@/components/ui/Card';
import StatCard from '@/components/ui/StatCard';
import PageHeader from '@/components/ui/PageHeader';
import Button from '@/components/ui/Button';
import DataTable from '@/components/ui/DataTable';
import Drawer from '@/components/ui/Drawer';
import { ErrorState, Skeleton, Spinner } from '@/components/ui/States';
import { formatNumber } from '@/utils/format';
import { useAuthStore } from '@/core/auth/authStore';
import { useSubstations } from '@/features/network/hooks/useNetwork';
import ConsumerProfile from '@/features/consumers/components/ConsumerProfile';
import PhaseBadge from '@/features/consumers/components/PhaseBadge';
import { consumerFields as f, formatDate } from '@/features/consumers/consumerFields';
import { useCompletedConsumers, usePendingConsumers, useTotalConsumers } from '../hooks/useStats';

const COLUMNS = [
  { key: 'number', header: 'Consumer No.', render: (r) => <span className="font-mono text-xs text-brand-400">{f.number(r)}</span> },
  { key: 'meter', header: 'Meter No.', render: (r) => <span className="font-mono text-xs">{f.meter(r) || '—'}</span> },
  { key: 'substation', header: 'Substation', render: (r) => f.substation(r) || '—' },
  { key: 'feeder', header: 'Feeder', render: (r) => <span className="font-mono text-xs">{f.feederId(r) || '—'}</span> },
  { key: 'dt', header: 'DT', render: (r) => f.dtName(r) || '—' },
  { key: 'phase', header: 'Phase', render: (r) => <PhaseBadge phase={f.phase(r)} /> },
  { key: 'date', header: 'Updated', render: (r) => <span className="text-xs">{formatDate(f.createdOn(r))}</span> },
];

const greeting = () => {
  const h = new Date().getHours();
  return h < 12 ? 'Good morning' : h < 17 ? 'Good afternoon' : 'Good evening';
};

export default function DashboardPage() {
  const navigate = useNavigate();
  const firstName = (useAuthStore((s) => s.user?.name) ?? 'there').split(/\s+/)[0];
  const total = useTotalConsumers();
  const completed = useCompletedConsumers();
  const pending = usePendingConsumers();
  const substations = useSubstations();
  const [tab, setTab] = useState('completed');
  const [selected, setSelected] = useState(null);

  const tabs = {
    total: { label: 'All consumers', query: total },
    completed: { label: 'Completed', query: completed },
    pending: { label: 'Pending', query: pending },
  };
  const active = tabs[tab].query;

  const totalCount = total.data?.total ?? 0;
  const doneCount = completed.data?.total ?? 0;
  const pendingCount = pending.data?.total ?? 0;
  const percent = totalCount ? Math.round((doneCount / totalCount) * 100) : 0;
  const loadingCounts = total.isLoading || completed.isLoading || pending.isLoading;

  const chart = [
    { name: 'Completed', value: doneCount, color: '#34d399' },
    { name: 'Pending', value: pendingCount, color: '#fbbf24' },
  ];

  const refresh = () => [total, completed, pending].forEach((q) => q.refetch());

  return (
    <>
      <PageHeader
        eyebrow={`${greeting()} · ${new Date().toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}`}
        title={`Welcome back, ${firstName}`}
        description={
          loadingCounts
            ? "Here's what's happening across the network today."
            : `${formatNumber(pendingCount)} consumers are still pending. ${percent}% of the survey is complete.`
        }
        actions={
          <Button variant="secondary" icon={RefreshCw} loading={total.isFetching || completed.isFetching || pending.isFetching} onClick={refresh}>
            Refresh
          </Button>
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <button className="text-left" onClick={() => setTab('total')}>
          <StatCard label="Total Consumers" value={totalCount} icon={Users} tone="cyan" loading={total.isLoading} hint="All registered consumers" />
        </button>
        <button className="text-left" onClick={() => setTab('completed')}>
          <StatCard label="Completed" value={doneCount} icon={CheckCircle2} tone="green" loading={completed.isLoading} hint={`${percent}% surveyed`} />
        </button>
        <button className="text-left" onClick={() => setTab('pending')}>
          <StatCard label="Pending" value={pendingCount} icon={Clock3} tone="amber" loading={pending.isLoading} hint="Waiting for field update" />
        </button>
        <button className="text-left" onClick={() => navigate('/network')}>
          <StatCard label="Substations" value={substations.data?.length ?? 0} icon={Zap} tone="violet" loading={substations.isLoading} hint="Across the network" />
        </button>
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-[1fr_320px]">
        <Card bodyClassName="p-0">
          <div className="flex items-center gap-1 border-b border-line/[0.06] px-3 pt-3">
            {Object.entries(tabs).map(([key, t]) => (
              <button
                key={key}
                onClick={() => setTab(key)}
                className={clsx(
                  'relative rounded-t-lg px-4 py-2.5 text-sm transition',
                  tab === key ? 'text-ink-50' : 'text-ink-400 hover:text-ink-100',
                )}
              >
                {t.label}
                <span className="ml-2 rounded-md bg-line/[0.06] px-1.5 py-0.5 font-mono text-[11px]">{t.query.data?.total ?? '…'}</span>
                {tab === key && <span className="absolute inset-x-3 -bottom-px h-0.5 rounded-full bg-brand-400" />}
              </button>
            ))}
          </div>
          {active.isLoading && <Spinner label="Loading consumers…" />}
          {active.isError && <ErrorState error={active.error} onRetry={active.refetch} />}
          {active.isSuccess && (
            <DataTable key={tab} rows={active.data.items} columns={COLUMNS} pageSize={10} onRowClick={setSelected} searchPlaceholder="Search number, meter, DT…" />
          )}
        </Card>

        <Card title="Survey progress" subtitle="Completed vs pending">
          {loadingCounts ? (
            <Skeleton className="h-64 w-full" />
          ) : (
            <>
              <div className="relative h-52">
                <ResponsiveContainer>
                  <PieChart>
                    <Pie data={chart} dataKey="value" innerRadius={66} outerRadius={88} paddingAngle={3} stroke="none" startAngle={90} endAngle={-270}>
                      {chart.map((c) => (
                        <Cell key={c.name} fill={c.color} />
                      ))}
                    </Pie>
                    <Tooltip contentStyle={{ background: 'var(--color-ink-900)', border: '1px solid var(--color-ink-700)', borderRadius: 8 }} itemStyle={{ color: 'var(--color-ink-100)' }} />
                  </PieChart>
                </ResponsiveContainer>
                <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
                  <span className="font-mono text-3xl text-ink-50">{percent}%</span>
                  <span className="text-xs text-ink-400">complete</span>
                </div>
              </div>
              <div className="mt-4 space-y-4">
                {chart.map((c) => (
                  <div key={c.name}>
                    <div className="mb-1.5 flex items-center justify-between text-sm">
                      <span className="flex items-center gap-2 text-ink-300">
                        <span className="h-2 w-2 rounded-full" style={{ background: c.color }} /> {c.name}
                      </span>
                      <span className="font-mono text-ink-50">{formatNumber(c.value)}</span>
                    </div>
                    <div className="h-1.5 overflow-hidden rounded-full bg-line/[0.05]">
                      <div className="h-full rounded-full transition-all duration-700" style={{ width: `${totalCount ? (c.value / totalCount) * 100 : 0}%`, background: c.color }} />
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}
        </Card>
      </div>

      <Drawer
        open={!!selected}
        onClose={() => setSelected(null)}
        title="Consumer"
        subtitle={selected ? f.number(selected) : ''}
        width="max-w-3xl"
      >
        {selected && (
          <>
            <ConsumerProfile consumer={selected} />
            <div className="mt-4 flex justify-end">
              <Button icon={Pencil} onClick={() => navigate(`/consumers/search/${encodeURIComponent(f.number(selected))}`)}>
                Open &amp; update
              </Button>
            </div>
          </>
        )}
      </Drawer>
    </>
  );
}
