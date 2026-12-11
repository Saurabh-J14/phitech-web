import { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { ArrowUpRight, Hash, Users } from 'lucide-react';
import Card from '@/components/ui/Card';
import PageHeader from '@/components/ui/PageHeader';
import DataTable from '@/components/ui/DataTable';
import { EmptyState, ErrorState, Spinner } from '@/components/ui/States';
import NetworkPicker from '@/features/network/components/NetworkPicker';
import { useConsumersByFeeder } from '../hooks/useConsumers';

export default function ConsumerListPage() {
  const navigate = useNavigate();
  const { state } = useLocation();
  const [net, setNet] = useState({ substation: state?.substation ?? '', feederId: state?.feederId ?? '', dtName: '' });
  const consumers = useConsumersByFeeder(net.feederId);

  const open = (number) => {
    const qs = net.dtName ? `?dt=${encodeURIComponent(net.dtName)}` : '';
    navigate(`/consumers/search/${encodeURIComponent(number)}${qs}`);
  };

  return (
    <>
      <PageHeader
        eyebrow="Consumers"
        title="Consumer List"
        description="Pick substation, feeder and the DT to map. Then open a consumer to update their details."
      />

      <Card className="mb-4 sm:mb-6">
        <NetworkPicker value={net} onChange={setNet} withDt />
        {net.feederId && !net.dtName && (
          <p className="mt-3 text-xs text-amber-300/80">Tip: select a DT. The consumer you open will be mapped to it, like in the mobile app.</p>
        )}
      </Card>

      <Card title="Consumers" subtitle={net.feederId ? `Feeder ${net.feederId}` : 'Select a feeder'} icon={Users} bodyClassName="p-0">
        {!net.feederId && <EmptyState icon={Users} title="No feeder selected" message="Pick a substation and feeder to list its consumers." />}
        {net.feederId && consumers.isLoading && <Spinner label="Loading consumers…" />}
        {net.feederId && consumers.isError && <ErrorState error={consumers.error} onRetry={consumers.refetch} />}
        {net.feederId && consumers.isSuccess && (
          <DataTable
            rows={consumers.data}
            searchPlaceholder="Search consumer number…"
            onRowClick={open}
            columns={[
              { key: 'idx', header: '#', hideOnMobile: true, render: (n) => <span className="text-ink-400">{consumers.data.indexOf(n) + 1}</span> },
              {
                key: 'number',
                header: 'Consumer Number',
                mobileTitle: true,
                render: (n) => (
                  <span className="inline-flex items-center gap-2 font-mono text-sm text-brand-400">
                    <Hash className="h-3.5 w-3.5 text-ink-400" /> {n}
                  </span>
                ),
              },
              { key: 'feeder', header: 'Feeder', render: () => <span className="font-mono text-xs">{net.feederId}</span> },
              {
                key: 'open',
                header: '',
                hideOnMobile: true,
                render: () => (
                  <span className="flex items-center justify-end gap-1 text-xs text-ink-400">
                    Open <ArrowUpRight className="h-3.5 w-3.5" />
                  </span>
                ),
              },
            ]}
          />
        )}
      </Card>
    </>
  );
}
