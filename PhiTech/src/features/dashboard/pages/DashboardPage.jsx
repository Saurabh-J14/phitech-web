import { useEffect, useRef, useState } from 'react';
import clsx from 'clsx';
import AnimatedTabs from '@/components/rare/AnimatedTabs';
import LiquidTooltip from '@/components/rare/LiquidTooltip';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { CheckCircle2, Clock3, Pencil, RefreshCw, Users, Zap } from 'lucide-react';
import StatCard from '@/components/ui/StatCard';
import Button from '@/components/ui/Button';
import DataTable from '@/components/ui/DataTable';
import Drawer from '@/components/ui/Drawer';
import { ErrorState, Skeleton, TableSkeleton } from '@/components/ui/States';
import { formatNumber } from '@/utils/format';
import { useAuthStore } from '@/core/auth/authStore';
import { useSubstations } from '@/features/network/hooks/useNetwork';
import ConsumerProfile from '@/features/consumers/components/ConsumerProfile';
import PhaseBadge from '@/features/consumers/components/PhaseBadge';
import { consumerFields as f, formatDate } from '@/features/consumers/consumerFields';
import SurveyChart, { SERIES } from '../components/SurveyChart';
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

// Shimmer stand-in for the chart: a few columns of different heights on a baseline.
const CHART_BARS = ['h-[45%]', 'h-[75%]', 'h-[30%]', 'h-[60%]', 'h-[85%]', 'h-[40%]', 'h-[55%]'];
function ChartSkeleton() {
  return (
    <div className="flex h-full min-h-[150px] items-end gap-3 px-4 pb-4 pt-6 sm:gap-5" role="status" aria-label="Loading chart">
      {CHART_BARS.map((h, i) => (
        <Skeleton key={i} className={`flex-1 rounded-b-none rounded-t-md ${h}`} />
      ))}
    </div>
  );
}

export default function DashboardPage() {
  const navigate = useNavigate();
  const firstName = (useAuthStore((s) => s.user?.name) ?? '').split(/\s+/)[0];
  const total = useTotalConsumers();
  const completed = useCompletedConsumers();
  const pending = usePendingConsumers();
  const substations = useSubstations();
  const [tab, setTab] = useState('completed');
  const [selected, setSelected] = useState(null);
  const tableRef = useRef(null);

  // On phones and tablets the table sits below the cards, so bring it into view.
  const showTab = (key) => {
    setTab(key);
    if (window.matchMedia('(max-width: 1279px)').matches) {
      requestAnimationFrame(() => tableRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }));
    }
  };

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


  // Fresh page load: keep the shimmer for at least 0.9s so it is seen even when the API is instant.
  // Skipped when coming back to the dashboard with data already loaded.
  const [warmingUp, setWarmingUp] = useState(() => total.data === undefined);
  useEffect(() => {
    if (!warmingUp) return;
    const t = setTimeout(() => setWarmingUp(false), 900);
    return () => clearTimeout(t);
  }, [warmingUp]);

  // Manual refresh: reload everything, keep the shimmer long enough to be seen, then confirm.
  const [manualRefresh, setManualRefresh] = useState(false);
  const shimmer = manualRefresh || warmingUp;
  const refreshing = manualRefresh || total.isFetching || completed.isFetching || pending.isFetching || substations.isFetching;
  const lastUpdated = Math.max(total.dataUpdatedAt, completed.dataUpdatedAt, pending.dataUpdatedAt) || 0;
  const refresh = async () => {
    if (manualRefresh) return;
    setManualRefresh(true);
    const started = Date.now();
    const results = await Promise.all([total, completed, pending, substations].map((q) => q.refetch()));
    await new Promise((r) => setTimeout(r, Math.max(0, 900 - (Date.now() - started))));
    setManualRefresh(false);
    const failed = results.find((r) => r.isError);
    if (failed) toast.error(`Could not refresh: ${failed.error?.message ?? 'please try again'}`);
    else toast.success('Dashboard updated with the latest data');
  };

  return (
    <div className="flex min-h-0 flex-1 flex-col gap-4">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h1 className="text-xl font-semibold tracking-tight text-ink-50">{firstName ? `Welcome back, ${firstName}` : 'Welcome back'}</h1>
          {loadingCounts || shimmer ? (
            <Skeleton className="mt-1.5 h-3.5 w-72 max-w-full" />
          ) : (
            <p className="mt-0.5 text-sm text-ink-400">
              {formatNumber(pendingCount)} consumers are still pending. {percent}% of the survey is complete.
            </p>
          )}
        </div>
        <div className="flex shrink-0 items-center gap-3">
          {lastUpdated > 0 && (
            <span className="hidden text-xs text-ink-400 sm:inline" aria-live="polite">
              {manualRefresh ? 'Refreshing…' : `Updated ${new Date(lastUpdated).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', second: '2-digit' })}`}
            </span>
          )}
        <LiquidTooltip text={refreshing ? 'Refreshing…' : 'Refresh data'} placement="bottom">
          <button
            type="button"
            onClick={refresh}
            disabled={refreshing}
            aria-label="Refresh data"
            aria-busy={refreshing || undefined}
            className="flex h-10 w-10 items-center justify-center rounded-lg border border-line/[0.08] bg-ink-850 text-ink-300 transition hover:border-brand-500/40 hover:text-brand-400 active:scale-95 disabled:cursor-wait"
          >
            <RefreshCw className={clsx('h-4 w-4', refreshing && 'animate-spin text-brand-400')} />
          </button>
        </LiquidTooltip>
        </div>
      </div>

      <div
        aria-busy={manualRefresh || undefined}
        className={clsx('grid shrink-0 grid-cols-1 gap-4 xl:grid-cols-[minmax(0,1fr)_minmax(0,1.35fr)]', manualRefresh && 'pointer-events-none')}
      >
      <div className="grid grid-cols-2 gap-3 sm:gap-4">
        <button className="text-left" onClick={() => showTab('total')}>
          <StatCard label="Total Consumers" value={totalCount} icon={Users} tone="cyan" loading={total.isLoading || shimmer} hint="All registered consumers" />
        </button>
        <button className="text-left" onClick={() => showTab('completed')}>
          <StatCard label="Completed" value={doneCount} icon={CheckCircle2} tone="green" loading={completed.isLoading || shimmer} hint={`${percent}% surveyed`} />
        </button>
        <button className="text-left" onClick={() => showTab('pending')}>
          <StatCard label="Pending" value={pendingCount} icon={Clock3} tone="amber" loading={pending.isLoading || shimmer} hint="Waiting for field update" />
        </button>
        <button className="text-left" onClick={() => navigate('/network')}>
          <StatCard label="Substations" value={substations.data?.length ?? 0} icon={Zap} tone="violet" loading={substations.isLoading || shimmer} hint="Across the network" />
        </button>
      </div>

      <section className="panel flex flex-col">
        <header className="flex flex-wrap items-center justify-between gap-3 px-4 pt-4 sm:px-5">
          <div>
            <h2 className="text-sm font-semibold text-ink-100">Survey progress by substation</h2>
            <p className="text-xs text-ink-400">Completed vs pending consumers</p>
          </div>
          <div className="flex items-center gap-4 text-xs">
            {Object.entries(SERIES).map(([key, item]) => (
              <span key={key} className="flex items-center gap-2 text-ink-300">
                <span className="h-0.5 w-5 rounded-full" style={{ background: `linear-gradient(90deg, ${item.from}, ${item.to})` }} /> {item.label}
              </span>
            ))}
            <span className="rounded-full border border-line/[0.08] px-2.5 py-1 font-mono text-ink-100">{percent}% complete</span>
          </div>
        </header>
        <div className="h-[250px] px-1 pb-2 sm:h-[220px] sm:px-2 xl:h-auto xl:min-h-[170px] xl:flex-1">
          {completed.isLoading || pending.isLoading || shimmer ? (
            <ChartSkeleton />
          ) : (
            <SurveyChart completed={completed.data?.items} pending={pending.data?.items} />
          )}
        </div>
      </section>
      </div>

      <section
        ref={tableRef}
        aria-busy={manualRefresh || undefined}
        className="panel relative flex min-h-[320px] flex-1 scroll-mt-20 flex-col overflow-hidden"
      >
        <div className="flex shrink-0 items-center overflow-x-auto border-b border-line/[0.06] px-3 py-1.5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          <AnimatedTabs
            layoutId="dashboard-tab"
            className="w-max shrink-0 shadow-none"
            activeTab={tab}
            onChange={setTab}
            tabs={Object.entries(tabs).map(([key, t]) => ({
              id: key,
              label: (
                <>
                  {t.label}
                  <span className="rounded-md bg-current/10 px-1.5 py-0.5 font-mono text-[11px]">{t.query.data?.total ?? '…'}</span>
                </>
              ),
            }))}
          />
        </div>
        {(active.isLoading || shimmer) && <TableSkeleton />}
        {!shimmer && active.isError && <ErrorState error={active.error} onRetry={active.refetch} />}
        {!shimmer && active.isSuccess && (
          <DataTable key={tab} fill rows={active.data.items} columns={COLUMNS} pageSize={50} onRowClick={setSelected} searchPlaceholder="Search number, meter, DT…" />
        )}
      </section>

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
    </div>
  );
}
