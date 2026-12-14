import { useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import clsx from 'clsx';
import { Building2, Cable, ChevronRight, GitBranch, Search, Users } from 'lucide-react';
import Card from '@/components/ui/Card';
import PageHeader from '@/components/ui/PageHeader';
import { EmptyState, ErrorState, Skeleton } from '@/components/ui/States';
import { useDts, useFeeders, useSubstations } from '../hooks/useNetwork';

function FeederCard({ substation, feederId, onOpen }) {
  const dts = useDts(feederId);
  return (
    <div className="surface lift p-3.5">
      <div className="flex items-center gap-2">
        <GitBranch className="h-4 w-4 text-brand-400" />
        <p className="font-mono text-sm text-ink-50">{feederId}</p>
      </div>
      <div className="mt-3 flex flex-wrap gap-1.5">
        {dts.isLoading && <Skeleton className="h-5 w-24" />}
        {dts.data?.slice(0, 6).map((dt) => (
          <span key={dt} className="inline-flex items-center gap-1 rounded-md border border-line/[0.06] bg-ink-800 px-2 py-0.5 text-[11px] text-ink-300">
            <Cable className="h-3 w-3 text-ink-400" /> {dt}
          </span>
        ))}
        {dts.data?.length > 6 && <span className="text-[11px] text-ink-400">+{dts.data.length - 6} more</span>}
        {dts.isSuccess && dts.data.length === 0 && <span className="text-xs text-ink-400">No DTs yet</span>}
      </div>
      <button
        onClick={() => onOpen({ substation, feederId })}
        className="-mx-2 mt-2 inline-flex min-h-10 items-center gap-1.5 rounded-lg px-2 text-xs font-medium text-ink-300 hover:text-brand-400"
      >
        <Users className="h-3.5 w-3.5" /> View consumers
      </button>
    </div>
  );
}

export default function NetworkPage() {
  const navigate = useNavigate();
  const substations = useSubstations();
  const [selected, setSelected] = useState('');
  const [query, setQuery] = useState('');
  const feeders = useFeeders(selected);
  const feedersRef = useRef(null);

  // On phones the feeder list sits below the substations, so bring it into view.
  const pick = (name) => {
    setSelected(name);
    if (window.matchMedia('(max-width: 1023px)').matches) {
      requestAnimationFrame(() => feedersRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }));
    }
  };

  const list = useMemo(() => {
    const q = query.trim().toLowerCase();
    return (substations.data ?? []).filter((n) => n.toLowerCase().includes(q));
  }, [substations.data, query]);

  return (
    <>
      <PageHeader eyebrow="Network" title="Substations & Feeders" description="Browse the network: substation → feeder → distribution transformer." />

      <div className="grid grid-cols-1 gap-3 sm:gap-4 lg:grid-cols-[340px_minmax(0,1fr)]">
        <Card title="Substations" subtitle={`${substations.data?.length ?? 0} total`} icon={Building2} bodyClassName="p-0">
          <div className="border-b border-line/[0.06] p-3">
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-400" />
              <input className="field h-10 pl-9 sm:h-9" type="search" enterKeyHint="search" autoComplete="off" aria-label="Filter substations" placeholder="Filter substations…" value={query} onChange={(e) => setQuery(e.target.value)} />
            </div>
          </div>
          <div className="max-h-72 overflow-y-auto overscroll-contain p-2 lg:max-h-[560px]">
            {substations.isLoading && Array.from({ length: 6 }).map((_, i) => <Skeleton key={i} className="my-2 h-9 w-full" />)}
            {substations.isError && <ErrorState error={substations.error} onRetry={substations.refetch} />}
            {list.map((name) => (
              <button
                key={name}
                onClick={() => pick(name)}
                className={clsx(
                  'flex w-full items-center justify-between rounded-lg px-3 py-2.5 text-left text-sm transition',
                  selected === name ? 'bg-brand-500/10 text-ink-50 ring-1 ring-brand-500/30' : 'text-ink-300 hover:bg-line/[0.04]',
                )}
              >
                <span className="truncate">{name}</span>
                <ChevronRight className={clsx('h-4 w-4', selected === name ? 'text-brand-400' : 'text-ink-600')} />
              </button>
            ))}
            {substations.isSuccess && list.length === 0 && <EmptyState title="No substations found" />}
          </div>
        </Card>

        <div ref={feedersRef} className="min-w-0 scroll-mt-20">
        <Card title={selected || 'Feeders'} subtitle={selected ? `${feeders.data?.length ?? 0} feeders` : 'Select a substation'} icon={GitBranch}>
          {!selected && <EmptyState icon={GitBranch} title="No substation selected" message="Choose a substation to load its feeders and DTs." />}
          {selected && feeders.isLoading && (
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3" role="status" aria-label="Loading feeders">
              {Array.from({ length: 6 }).map((_, i) => (
                <div key={i} className="surface space-y-3 p-3.5">
                  <Skeleton className="h-4 w-32" />
                  <Skeleton className="h-5 w-full" />
                  <Skeleton className="h-3 w-24" />
                </div>
              ))}
            </div>
          )}
          {selected && feeders.isError && <ErrorState error={feeders.error} onRetry={feeders.refetch} />}
          {selected && feeders.isSuccess && feeders.data.length === 0 && <EmptyState title="No feeders on this substation" />}
          {selected && feeders.isSuccess && feeders.data.length > 0 && (
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">
              {feeders.data.map((f) => (
                <FeederCard key={f} substation={selected} feederId={f} onOpen={(state) => navigate('/consumers', { state })} />
              ))}
            </div>
          )}
        </Card>
        </div>
      </div>
    </>
  );
}
