import { useEffect, useState } from 'react';
import { useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { Pencil, Search, UserSearch } from 'lucide-react';
import Card from '@/components/ui/Card';
import Button from '@/components/ui/Button';
import Drawer from '@/components/ui/Drawer';
import PageHeader from '@/components/ui/PageHeader';
import { EmptyState, ErrorState, Skeleton } from '@/components/ui/States';
import { useConsumer } from '../hooks/useConsumers';
import ConsumerProfile from '../components/ConsumerProfile';
import ConsumerUpdateForm from '../components/ConsumerUpdateForm';

export default function ConsumerDetailsPage() {
  const navigate = useNavigate();
  const { consumerNumber = '' } = useParams();
  const [params] = useSearchParams();
  const dtFromList = params.get('dt') ?? '';
  const [input, setInput] = useState(consumerNumber);
  const [editing, setEditing] = useState(false);
  const consumer = useConsumer(consumerNumber, dtFromList);

  useEffect(() => setInput(consumerNumber), [consumerNumber]);

  const search = (e) => {
    e.preventDefault();
    const value = input.trim();
    if (value) navigate(`/consumers/search/${encodeURIComponent(value)}`);
  };

  return (
    <>
      <PageHeader
        eyebrow="Consumers"
        title="Consumer Details"
        description="Look up a consumer by number, check their details and update the survey."
        actions={
          consumer.data && (
            <Button icon={Pencil} onClick={() => setEditing(true)}>
              Update consumer
            </Button>
          )
        }
      />

      <Card className="mb-3" bodyClassName="p-3 sm:p-4">
        <form onSubmit={search} className="flex flex-col gap-3 sm:flex-row">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-400" />
            <input
              className="field pl-9 font-mono"
              type="search"
              enterKeyHint="search"
              autoComplete="off"
              aria-label="Consumer number"
              placeholder="Consumer number, e.g. 32510017002"
              value={input}
              onChange={(e) => setInput(e.target.value)}
            />
          </div>
          <Button type="submit" icon={Search} className="justify-center">
            Search
          </Button>
        </form>
        {dtFromList && <p className="mt-3 text-xs text-ink-400">Mapping to DT <span className="font-medium text-brand-400">{dtFromList}</span></p>}
      </Card>

      {!consumerNumber && (
        <Card>
          <EmptyState icon={UserSearch} title="Search for a consumer" message="Enter a consumer number above, or open one from the Consumer List." />
        </Card>
      )}
      {consumerNumber && consumer.isLoading && (
        <div className="space-y-3" role="status" aria-label="Loading consumer">
          <div className="panel space-y-2 px-4 py-3">
            <Skeleton className="h-2.5 w-28" />
            <Skeleton className="h-6 w-56" />
            <Skeleton className="h-3 w-40" />
          </div>
          <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="panel grid grid-cols-2 gap-3 px-4 py-3.5">
                <Skeleton className="col-span-2 h-3 w-28" />
                {Array.from({ length: 4 }).map((__, j) => (
                  <div key={j} className="space-y-1.5">
                    <Skeleton className="h-2.5 w-16" />
                    <Skeleton className="h-4 w-24" />
                  </div>
                ))}
              </div>
            ))}
          </div>
        </div>
      )}
      {consumerNumber && consumer.isError && (
        <Card>
          <ErrorState error={consumer.error} onRetry={consumer.refetch} />
        </Card>
      )}
      {consumerNumber && consumer.isSuccess && !consumer.data && (
        <Card>
          <EmptyState icon={UserSearch} title="Consumer not found" message={`No consumer with number ${consumerNumber}.`} />
        </Card>
      )}
      {consumer.data && <ConsumerProfile consumer={consumer.data} />}

      <Drawer open={editing} onClose={() => setEditing(false)} title="Update consumer" subtitle={consumerNumber} width="max-w-2xl" variant="modal">
        {consumer.data && <ConsumerUpdateForm consumer={consumer.data} dtFromList={dtFromList} onDone={() => setEditing(false)} />}
      </Drawer>
    </>
  );
}
