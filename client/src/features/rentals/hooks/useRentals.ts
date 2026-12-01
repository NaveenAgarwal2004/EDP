import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  rentalApi,
  type CreateRentalPayload,
  type TransitionRentalPayload,
} from '../services/rentalApi';

export const useMyRentals = (enabled = true) => {
  return useQuery({
    queryKey: ['my-rentals'],
    queryFn: () => rentalApi.getMyRentals(),
    enabled,
  });
};

export const useCreateRental = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: CreateRentalPayload) => rentalApi.createRental(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['my-rentals'] });
    },
  });
};

export const useTransitionRental = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: TransitionRentalPayload }) =>
      rentalApi.transitionStatus(id, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['my-rentals'] });
      queryClient.invalidateQueries({ queryKey: ['my-exchanges'] });
      queryClient.invalidateQueries({ queryKey: ['platform-stats'] });
      queryClient.invalidateQueries({ queryKey: ['listings'] });
    },
  });
};

export const useAdminRentals = (enabled = true, params?: { status?: string; campus?: string }) => {
  return useQuery({
    queryKey: ['admin-rentals', params],
    queryFn: () => rentalApi.adminGetRentals(params),
    enabled,
  });
};

export const useAdminResolveRentalDispute = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      id,
      outcome,
      notes,
    }: {
      id: string;
      outcome: 'resolved_completed' | 'resolved_cancelled';
      notes: string;
    }) => rentalApi.adminResolveDispute(id, { outcome, notes }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-rentals'] });
      queryClient.invalidateQueries({ queryKey: ['my-rentals'] });
    },
  });
};

