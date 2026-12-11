import { useState } from 'react';
import { Cable, Plus } from 'lucide-react';
import toast from 'react-hot-toast';
import Card from '@/components/ui/Card';
import Button from '@/components/ui/Button';
import PageHeader from '@/components/ui/PageHeader';
import DataTable from '@/components/ui/DataTable';
import HoldToDelete from '@/components/rare/HoldToDelete';
import { EmptyState, ErrorState, Spinner } from '@/components/ui/States';
import NetworkPicker from '../components/NetworkPicker';
import { useCreateDt, useDeleteDt, useDts } from '../hooks/useNetwork';

export default function DtManagementPage() {
  const [net, setNet] = useState({ substation: '', feederId: '', dtName: '' });
  const [newDt, setNewDt] = useState('');
  const dts = useDts(net.feederId);
  const createDt = useCreateDt(net.feederId);
  const deleteDt = useDeleteDt(net.feederId);

  const add = (e) => {
    e.preventDefault();
    const name = newDt.trim();
    if (!name) return toast.error('Enter a DT name');
    createDt.mutate(
      { dtcName: name, feederId: net.feederId, feederName: net.feederId, substationName: net.substation },
      {
        onSuccess: (message) => {
          toast.success(message || `DT "${name}" added`);
          setNewDt('');
        },
        onError: (err) => toast.error(err.message),
      },
    );
  };

  const remove = (name) => {
    deleteDt.mutate(name, {
      onSuccess: (message) => toast.success(message || `DT "${name}" deleted`),
      onError: (err) => toast.error(err.message),
    });
  };

  return (
    <>
      <PageHeader eyebrow="Network" title="DT Management" description="Add or remove distribution transformers (DTC) on a feeder." />

      <Card className="mb-4 sm:mb-6">
        <NetworkPicker value={net} onChange={setNet} />
      </Card>

      <div className="grid grid-cols-1 gap-4 sm:gap-6 xl:grid-cols-[minmax(0,1fr)_340px]">
        <Card title="Transformers" subtitle={net.feederId ? `Feeder ${net.feederId}` : 'Select a feeder'} icon={Cable} bodyClassName="p-0">
          {!net.feederId && <EmptyState icon={Cable} title="No feeder selected" message="Pick a substation and feeder above." />}
          {net.feederId && dts.isLoading && <Spinner label="Loading DTs…" />}
          {net.feederId && dts.isError && <ErrorState error={dts.error} onRetry={dts.refetch} />}
          {net.feederId && dts.isSuccess && (
            <DataTable
              rows={dts.data}
              searchPlaceholder="Search DTs…"
              columns={[
                {
                  key: 'name',
                  header: 'DT Name',
                  render: (name) => (
                    <span className="inline-flex items-center gap-2 font-medium text-ink-50">
                      <Cable className="h-4 w-4 text-brand-400" /> {name}
                    </span>
                  ),
                },
                { key: 'feeder', header: 'Feeder', render: () => <span className="font-mono text-xs">{net.feederId}</span> },
                {
                  key: 'actions',
                  header: '',
                  render: (name) => (
                    <div className="flex justify-end">
                      <HoldToDelete
                        label="Hold to delete"
                        holdingLabel="Keep holding..."
                        confirmedLabel="Deleting..."
                        autoResetMs={2500}
                        disabled={deleteDt.isPending}
                        onConfirm={() => remove(name)}
                      />
                    </div>
                  ),
                },
              ]}
            />
          )}
        </Card>

        <Card title="Add new DT" subtitle="Creates a DT on the selected feeder" icon={Plus} className="order-first xl:order-none">
          <form onSubmit={add} className="space-y-4">
            <div className="rounded-lg border border-line/[0.06] bg-ink-850/60 p-3 text-xs text-ink-400">
              <p>
                Substation: <span className="text-ink-100">{net.substation || '—'}</span>
              </p>
              <p className="mt-1">
                Feeder: <span className="font-mono text-ink-100">{net.feederId || '—'}</span>
              </p>
            </div>
            <label className="block">
              <span className="label">DT Name</span>
              <input className="field" disabled={!net.feederId} autoCapitalize="characters" autoCorrect="off" spellCheck={false} enterKeyHint="done" value={newDt} onChange={(e) => setNewDt(e.target.value)} placeholder="e.g. ALIBAG4" />
            </label>
            <Button type="submit" icon={Plus} className="w-full justify-center" disabled={!net.feederId} loading={createDt.isPending}>
              Add DT
            </Button>
          </form>
        </Card>
      </div>
    </>
  );
}
