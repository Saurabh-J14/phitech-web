import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { consumerService } from '@/services/consumerService';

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

export const useConsumer = (consumerNumber, dtcName) =>
  useQuery({
    queryKey: consumerKeys.byNumber(consumerNumber, dtcName),
    queryFn: () => consumerService.getByNumber(consumerNumber, dtcName),
    enabled: !!consumerNumber,
  });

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
