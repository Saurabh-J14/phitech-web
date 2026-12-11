import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { consumerService } from '@/services/consumerService';
import { statsService } from '@/services/statsService';
import { consumerFields as f } from '../consumerFields';

export const consumerKeys = {
  byFeeder: (feederId) => ['consumers', 'feeder', feederId],
  byNumber: (number, dtcName) => ['consumers', 'number', number, dtcName ?? ''],
};

export const useConsumersByFeeder = (feederId) =>
  useQuery({
    queryKey: consumerKeys.byFeeder(feederId),
    queryFn: () => consumerService.getByFeeder(feederId),
    enabled: !!feederId,
  });

// The lookup API only returns a consumer when the matching DT name is sent with the number.
// Try the DT we were given first (same as the mobile app); if there is none, or it does not
// match, take the consumer's DT from the full consumer list (shared with the dashboard) and retry.
export async function findConsumer(qc, consumerNumber, dtcName) {
  const number = String(consumerNumber).trim();
  if (dtcName) {
    const found = await consumerService.getByNumber(number, dtcName);
    if (found) return found;
  }

  const all = await qc.fetchQuery({ queryKey: ['stats', 'total'], queryFn: statsService.getTotal, staleTime: 60_000 });
  const match = all.items.find((c) => f.number(c).trim() === number);
  const actualDt = match ? f.dtName(match) : '';
  if (!actualDt || actualDt === dtcName) return null;
  return consumerService.getByNumber(number, actualDt);
}

export const useConsumer = (consumerNumber, dtcName) => {
  const qc = useQueryClient();
  return useQuery({
    queryKey: consumerKeys.byNumber(consumerNumber, dtcName),
    queryFn: () => findConsumer(qc, consumerNumber, dtcName),
    enabled: !!consumerNumber,
  });
};

export function useUpdateConsumer(consumerNumber) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ fields, image }) => consumerService.update(consumerNumber, fields, image),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['consumers', 'number', consumerNumber] });
      qc.invalidateQueries({ queryKey: ['stats'] });
    },
  });
}
