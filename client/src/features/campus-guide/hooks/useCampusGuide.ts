import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  campusGuideApi,
  type GuidesQueryParams,
  type SubmitGuidePayload,
} from '../services/campusGuideApi';
import type { GuidanceType } from '@/types/campusGuide.types';

export const useCampusGuides = (params?: GuidesQueryParams) => {
  return useQuery({
    queryKey: ['campus-guides', params],
    queryFn: () => campusGuideApi.getGuides(params),
  });
};

export const useCampusGuideDetail = (id: string | undefined) => {
  return useQuery({
    queryKey: ['campus-guide', id],
    queryFn: () => campusGuideApi.getGuideById(id!),
    enabled: !!id,
  });
};

export const useSavedGuides = (enabled = true) => {
  return useQuery({
    queryKey: ['saved-guides'],
    queryFn: () => campusGuideApi.getSavedGuides(),
    enabled,
  });
};

export const useSubmitGuide = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: SubmitGuidePayload) => campusGuideApi.submitGuide(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['campus-guides'] });
    },
  });
};

export const useToggleGuideBookmark = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => campusGuideApi.toggleBookmark(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['saved-guides'] });
    },
  });
};

export const useSubmitGuideFeedback = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      id,
      feedbackType,
      isHelpful,
      correctionNote,
    }: {
      id: string;
      feedbackType: 'helpful_vote' | 'correction';
      isHelpful?: boolean;
      correctionNote?: string;
    }) => campusGuideApi.submitFeedback(id, { feedbackType, isHelpful, correctionNote }),
    onSuccess: (_, { id }) => {
      queryClient.invalidateQueries({ queryKey: ['campus-guide', id] });
      queryClient.invalidateQueries({ queryKey: ['campus-guides'] });
    },
  });
};

export const useAdminGuides = (enabled = true, params?: { status?: string; campus?: string }) => {
  return useQuery({
    queryKey: ['admin-guides', params],
    queryFn: () => campusGuideApi.adminGetGuides(params),
    enabled,
  });
};

export const useAdminReviewGuide = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      id,
      status,
      guidanceType,
      moderationNote,
    }: {
      id: string;
      status: 'approved' | 'rejected' | 'archived';
      guidanceType?: GuidanceType;
      moderationNote?: string;
    }) => campusGuideApi.adminReviewGuide(id, { status, guidanceType, moderationNote }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-guides'] });
      queryClient.invalidateQueries({ queryKey: ['campus-guides'] });
    },
  });
};

export const useAdminGuideCorrections = (enabled = true, params?: { status?: string }) => {
  return useQuery({
    queryKey: ['admin-guide-corrections', params],
    queryFn: () => campusGuideApi.adminGetCorrections(params),
    enabled,
  });
};

export const useAdminResolveGuideCorrection = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      feedbackId,
      status,
      resolutionNote,
    }: {
      feedbackId: string;
      status: 'applied' | 'dismissed';
      resolutionNote: string;
    }) => campusGuideApi.adminResolveCorrection(feedbackId, { status, resolutionNote }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-guide-corrections'] });
    },
  });
};

