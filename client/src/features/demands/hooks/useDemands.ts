import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { demandApi, type DemandsQueryParams } from '../services/demandApi';
import type { CreateDemandPayload } from '@/types/demand.types';

export const useDemands = (params?: DemandsQueryParams) => {
  return useQuery({
    queryKey: ['demands', params],
    queryFn: () => demandApi.getDemands(params),
  });
};

export const useMyDemands = () => {
  return useQuery({
    queryKey: ['my-demands'],
    queryFn: () => demandApi.getMyDemands(),
  });
};

export const useCreateDemand = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: CreateDemandPayload) => demandApi.createDemand(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['demands'] });
      queryClient.invalidateQueries({ queryKey: ['my-demands'] });
    },
  });
};

export const useFulfillDemand = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => demandApi.fulfillDemand(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['demands'] });
      queryClient.invalidateQueries({ queryKey: ['my-demands'] });
    },
  });
};

export const useDeleteDemand = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => demandApi.deleteDemand(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['demands'] });
      queryClient.invalidateQueries({ queryKey: ['my-demands'] });
    },
  });
};
