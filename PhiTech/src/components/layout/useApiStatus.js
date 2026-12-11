import { useSubstations } from '@/features/network/hooks/useNetwork';

export function useApiStatus() {
  const q = useSubstations();
  if (q.isLoading) return { tone: 'checking', label: 'Checking connection…' };
  if (q.isError) return { tone: 'down', label: 'API unreachable' };
  return { tone: 'up', label: 'All systems operational' };
}

export const STATUS_DOT = {
  up: 'bg-emerald-400',
  down: 'bg-rose-400',
  checking: 'bg-amber-400',
};
