import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  mentorshipApi,
  type ApplyMentorPayload,
  type MentorsQueryParams,
  type RequestSessionPayload,
  type UpdateMentorPayload,
} from '../services/mentorshipApi';
import type { MentorApprovalStatus, SessionAction } from '@/types/mentorship.types';

export const useMentors = (params?: MentorsQueryParams) => {
  return useQuery({
    queryKey: ['mentors', params],
    queryFn: () => mentorshipApi.getMentors(params),
  });
};

export const useMentorDetail = (id: string | undefined) => {
  return useQuery({
    queryKey: ['mentor', id],
    queryFn: () => mentorshipApi.getMentorDetail(id!),
    enabled: !!id,
  });
};

export const useMyMentorProfile = (enabled = true) => {
  return useQuery({
    queryKey: ['my-mentor-profile'],
    queryFn: () => mentorshipApi.getMyMentorProfile(),
    enabled,
  });
};

export const useApplyMentor = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: ApplyMentorPayload) => mentorshipApi.applyMentor(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['my-mentor-profile'] });
      queryClient.invalidateQueries({ queryKey: ['mentors'] });
    },
  });
};

export const useUpdateMentorProfile = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: UpdateMentorPayload) => mentorshipApi.updateMentorProfile(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['my-mentor-profile'] });
      queryClient.invalidateQueries({ queryKey: ['mentors'] });
    },
  });
};

export const useAddAvailabilitySlot = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: { startTime: string; endTime: string }) =>
      mentorshipApi.addAvailabilitySlot(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['my-mentor-profile'] });
      queryClient.invalidateQueries({ queryKey: ['mentor'] });
    },
  });
};

export const useDeleteAvailabilitySlot = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (slotId: string) => mentorshipApi.deleteAvailabilitySlot(slotId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['my-mentor-profile'] });
      queryClient.invalidateQueries({ queryKey: ['mentor'] });
    },
  });
};

export const useMySessions = (enabled = true) => {
  return useQuery({
    queryKey: ['my-sessions'],
    queryFn: () => mentorshipApi.getMySessions(),
    enabled,
  });
};

export const useRequestSession = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: RequestSessionPayload) => mentorshipApi.requestSession(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['my-sessions'] });
      queryClient.invalidateQueries({ queryKey: ['mentor'] });
    },
  });
};

export const useTransitionSession = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      id,
      action,
      meetingNote,
      reason,
    }: {
      id: string;
      action: SessionAction;
      meetingNote?: string;
      reason?: string;
    }) => mentorshipApi.transitionSession(id, { action, meetingNote, reason }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['my-sessions'] });
      queryClient.invalidateQueries({ queryKey: ['mentors'] });
      queryClient.invalidateQueries({ queryKey: ['mentor'] });
    },
  });
};

export const useSubmitMentorReview = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      sessionId,
      rating,
      comment,
    }: {
      sessionId: string;
      rating: number;
      comment: string;
    }) => mentorshipApi.submitReview(sessionId, { rating, comment }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['my-sessions'] });
      queryClient.invalidateQueries({ queryKey: ['mentors'] });
      queryClient.invalidateQueries({ queryKey: ['mentor'] });
    },
  });
};

export const useAdminMentors = (enabled = true, params?: { status?: string; campus?: string }) => {
  return useQuery({
    queryKey: ['admin-mentors', params],
    queryFn: () => mentorshipApi.adminGetMentors(params),
    enabled,
  });
};

export const useAdminReviewMentor = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      id,
      status,
      moderationNote,
    }: {
      id: string;
      status: Exclude<MentorApprovalStatus, 'pending'>;
      moderationNote?: string;
    }) => mentorshipApi.adminReviewMentor(id, { status, moderationNote }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-mentors'] });
      queryClient.invalidateQueries({ queryKey: ['mentors'] });
    },
  });
};

export const useAdminSessions = (enabled = true, params?: { status?: string; campus?: string }) => {
  return useQuery({
    queryKey: ['admin-sessions', params],
    queryFn: () => mentorshipApi.adminGetSessions(params),
    enabled,
  });
};

export const useAdminResolveSession = () => {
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
    }) => mentorshipApi.adminResolveSession(id, { outcome, notes }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-sessions'] });
      queryClient.invalidateQueries({ queryKey: ['my-sessions'] });
    },
  });
};

