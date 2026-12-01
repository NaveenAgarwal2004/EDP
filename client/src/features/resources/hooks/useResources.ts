import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  resourceApi,
  type ResourcesQueryParams,
  type SubmitResourcePayload,
} from '../services/resourceApi';
import type { ResourceReportReason } from '@/types/resource.types';

export const useResources = (params?: ResourcesQueryParams) => {
  return useQuery({
    queryKey: ['resources', params],
    queryFn: () => resourceApi.getResources(params),
  });
};

export const useResourceDetail = (id: string | undefined) => {
  return useQuery({
    queryKey: ['resource', id],
    queryFn: () => resourceApi.getResourceById(id!),
    enabled: !!id,
  });
};

export const useMyResources = (enabled = true) => {
  return useQuery({
    queryKey: ['my-resources'],
    queryFn: () => resourceApi.getMyResources(),
    enabled,
  });
};

export const useSavedResources = (enabled = true) => {
  return useQuery({
    queryKey: ['saved-resources'],
    queryFn: () => resourceApi.getSavedResources(),
    enabled,
  });
};

export const useSubmitResource = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: SubmitResourcePayload) => resourceApi.submitResource(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['resources'] });
      queryClient.invalidateQueries({ queryKey: ['my-resources'] });
    },
  });
};

export const useToggleResourceBookmark = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => resourceApi.toggleBookmark(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['saved-resources'] });
    },
  });
};

export const useRequestResourceAccess = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => resourceApi.requestAccess(id),
    onSuccess: (_, id) => {
      queryClient.invalidateQueries({ queryKey: ['resource', id] });
    },
  });
};

export const useReportResource = () => {
  return useMutation({
    mutationFn: ({
      id,
      reason,
      details,
    }: {
      id: string;
      reason: ResourceReportReason;
      details: string;
    }) => resourceApi.reportResource(id, { reason, details }),
  });
};

export const useAdminResources = (
  enabled = true,
  params?: { status?: string; campus?: string }
) => {
  return useQuery({
    queryKey: ['admin-resources', params],
    queryFn: () => resourceApi.adminGetResources(params),
    enabled,
  });
};

export const useAdminReviewResource = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      id,
      status,
      moderationNote,
      takedownReason,
    }: {
      id: string;
      status: 'approved' | 'rejected' | 'taken_down';
      moderationNote?: string;
      takedownReason?: string;
    }) => resourceApi.adminReviewResource(id, { status, moderationNote, takedownReason }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-resources'] });
      queryClient.invalidateQueries({ queryKey: ['resources'] });
    },
  });
};

export const useAdminResourceReports = (enabled = true, params?: { status?: string }) => {
  return useQuery({
    queryKey: ['admin-resource-reports', params],
    queryFn: () => resourceApi.adminGetReports(params),
    enabled,
  });
};

export const useAdminResolveResourceReport = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      id,
      status,
      resolutionNote,
    }: {
      id: string;
      status: 'taken_down' | 'dismissed';
      resolutionNote: string;
    }) => resourceApi.adminResolveReport(id, { status, resolutionNote }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-resource-reports'] });
      queryClient.invalidateQueries({ queryKey: ['admin-resources'] });
      queryClient.invalidateQueries({ queryKey: ['resources'] });
    },
  });
};

