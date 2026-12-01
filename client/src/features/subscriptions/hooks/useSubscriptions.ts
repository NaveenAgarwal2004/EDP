import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { subscriptionApi } from '../services/subscriptionApi';

export const useMembershipPlans = () => {
  return useQuery({
    queryKey: ['membership-plans'],
    queryFn: () => subscriptionApi.getPlans(),
  });
};

export const useMyMembership = (enabled = true) => {
  return useQuery({
    queryKey: ['my-membership'],
    queryFn: () => subscriptionApi.getMyMembership(),
    enabled,
  });
};

export const useAdminSubscriptions = (enabled = true, params?: { campus?: string }) => {
  return useQuery({
    queryKey: ['admin-subscriptions', params],
    queryFn: () => subscriptionApi.adminGetSubscriptions(params),
    enabled,
  });
};

export const useAdminGrantPilot = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: {
      email: string;
      durationDays: number;
      credits: number;
      reason: string;
    }) => subscriptionApi.adminGrantPilot(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-subscriptions'] });
      queryClient.invalidateQueries({ queryKey: ['my-membership'] });
    },
  });
};

export const useAdminRevokePilot = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ membershipId, reason }: { membershipId: string; reason: string }) =>
      subscriptionApi.adminRevokePilot(membershipId, { reason }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-subscriptions'] });
      queryClient.invalidateQueries({ queryKey: ['my-membership'] });
    },
  });
};

