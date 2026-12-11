import { useQuery } from '@tanstack/react-query';
import { statsService } from '@/services/statsService';

const options = { refetchInterval: 60_000 };

export const useTotalConsumers = () => useQuery({ queryKey: ['stats', 'total'], queryFn: statsService.getTotal, ...options });
export const useCompletedConsumers = () => useQuery({ queryKey: ['stats', 'completed'], queryFn: statsService.getCompleted, ...options });
export const usePendingConsumers = () => useQuery({ queryKey: ['stats', 'pending'], queryFn: statsService.getPending, ...options });
