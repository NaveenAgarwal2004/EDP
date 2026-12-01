import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { adminApi, type AdminQueryParams } from '../services/adminApi';
import type { ReportReason } from '../types/admin.types';

export const useAdminUsers = (params?: AdminQueryParams) => {
  return useQuery({
    queryKey: ['admin-users', params],
    queryFn: () => adminApi.getUsers(params),
  });
};

export const useAdminListings = (params?: AdminQueryParams) => {
  return useQuery({
    queryKey: ['admin-listings', params],
    queryFn: () => adminApi.getListings(params),
  });
};

export const useAdminDemands = (params?: AdminQueryParams) => {
  return useQuery({
    queryKey: ['admin-demands', params],
    queryFn: () => adminApi.getDemands(params),
  });
};

export const useAdminReports = (params?: AdminQueryParams) => {
  return useQuery({
    queryKey: ['admin-reports', params],
    queryFn: () => adminApi.getReports(params),
  });
};

export const useToggleUserActive = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (userId: string) => adminApi.toggleUserActive(userId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-users'] });
    },
  });
};

export const useToggleUserVerified = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (userId: string) => adminApi.toggleUserVerified(userId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-users'] });
    },
  });
};

export const useAdminDeleteListing = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, hard }: { id: string; hard?: boolean }) =>
      adminApi.deleteListing(id, hard),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-listings'] });
    },
  });
};

export const useResolveReport = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, status }: { id: string; status: 'resolved' | 'dismissed' }) =>
      adminApi.resolveReport(id, status),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-reports'] });
    },
  });
};

export const useReportListing = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      listingId,
      reason,
      details,
    }: {
      listingId: string;
      reason: ReportReason;
      details?: string;
    }) => adminApi.reportListing(listingId, reason, details),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-reports'] });
    },
  });
};

export const useAdminAnalytics = (enabled = true, campus?: string) => {
  return useQuery({
    queryKey: ['admin-analytics', campus],
    queryFn: () => adminApi.getAnalytics(campus),
    enabled,
  });
};

export const useAdminAuditLogs = (
  enabled = true,
  params?: { campus?: string; action?: string; page?: number; limit?: number }
) => {
  return useQuery({
    queryKey: ['admin-audit-logs', params],
    queryFn: () => adminApi.getAuditLogs(params),
    enabled,
  });
};
