import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { networkService } from '@/services/networkService';

export const networkKeys = {
  substations: ['substations'],
  feeders: (substation) => ['feeders', substation],
  dts: (feederId) => ['dts', feederId],
};

export const useSubstations = () =>
  useQuery({ queryKey: networkKeys.substations, queryFn: networkService.getSubstations, staleTime: 5 * 60_000 });

export const useFeeders = (substation) =>
  useQuery({
    queryKey: networkKeys.feeders(substation),
    queryFn: () => networkService.getFeeders(substation),
    enabled: !!substation,
  });

export const useDts = (feederId) =>
  useQuery({
    queryKey: networkKeys.dts(feederId),
    queryFn: () => networkService.getDts(feederId),
    enabled: !!feederId,
  });

export function useCreateDt(feederId) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: networkService.createDt,
    onSuccess: () => qc.invalidateQueries({ queryKey: networkKeys.dts(feederId) }),
  });
}

export function useDeleteDt(feederId) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: networkService.deleteDt,
    onSuccess: () => qc.invalidateQueries({ queryKey: networkKeys.dts(feederId) }),
  });
}
