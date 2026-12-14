import { useEffect, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { networkService } from '@/services/networkService';

const CHECK_EVERY_MS = 60_000;

function useOnline() {
  const [online, setOnline] = useState(() => navigator.onLine);
  useEffect(() => {
    const update = () => setOnline(navigator.onLine);
    window.addEventListener('online', update);
    window.addEventListener('offline', update);
    return () => {
      window.removeEventListener('online', update);
      window.removeEventListener('offline', update);
    };
  }, []);
  return online;
}

// Live API check: green ("All systems operational") only while the API is actually answering.
// Re-checks every minute and when the tab is opened again, so it turns red if the server goes down.
export function useApiStatus() {
  const online = useOnline();
  const q = useQuery({
    queryKey: ['api-health'],
    queryFn: networkService.getSubstations,
    refetchInterval: CHECK_EVERY_MS,
    refetchOnWindowFocus: true,
    retry: 1,
    staleTime: 0,
  });

  if (!online) return { tone: 'down', label: 'No internet connection' };
  if (q.isError) return { tone: 'down', label: 'API unreachable' };
  if (q.isSuccess) return { tone: 'up', label: 'All systems operational' };
  return { tone: 'checking', label: 'Checking connection…' };
}

export const STATUS_DOT = {
  up: 'bg-emerald-400',
  down: 'bg-rose-400',
  checking: 'bg-amber-400',
};
