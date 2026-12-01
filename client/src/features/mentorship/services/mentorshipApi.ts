import api from '@/lib/axios';
import type { ApiResponse, PaginatedResponse } from '@/types/api.types';
import type {
  MentorApprovalStatus,
  MentorAvailabilitySlot,
  MentorProfile,
  MentorReviewItem,
  MentorshipCategory,
  MentorshipSession,
  SessionAction,
} from '@/types/mentorship.types';

export interface MentorsQueryParams {
  page?: number;
  limit?: number;
  category?: string;
  q?: string;
}

export interface ApplyMentorPayload {
  categories: MentorshipCategory[];
  expertise: string[];
  subjects: string[];
  bio: string;
  experienceSummary: string;
  sessionDurationMinutes: 15 | 30 | 45 | 60;
  shareContactOnAccept: boolean;
  conductAccepted: true;
}

export interface UpdateMentorPayload {
  categories?: MentorshipCategory[];
  expertise?: string[];
  subjects?: string[];
  bio?: string;
  experienceSummary?: string;
  sessionDurationMinutes?: 15 | 30 | 45 | 60;
  isPaused?: boolean;
  shareContactOnAccept?: boolean;
}

export interface RequestSessionPayload {
  mentorProfileId: string;
  availabilityId: string;
  category: MentorshipCategory;
  topic: string;
  notes?: string;
  conductAccepted: true;
}

export const mentorshipApi = {
  getMentors: async (params?: MentorsQueryParams): Promise<PaginatedResponse<MentorProfile>> => {
    const response = await api.get<PaginatedResponse<MentorProfile>>('/mentors', { params });
    return response.data;
  },

  getMentorDetail: async (
    id: string
  ): Promise<
    ApiResponse<{
      mentor: MentorProfile;
      availability: MentorAvailabilitySlot[];
      reviews: MentorReviewItem[];
    }>
  > => {
    const response = await api.get<
      ApiResponse<{
        mentor: MentorProfile;
        availability: MentorAvailabilitySlot[];
        reviews: MentorReviewItem[];
      }>
    >(`/mentors/${id}`);
    return response.data;
  },

  getMyMentorProfile: async (): Promise<
    ApiResponse<{ profile: MentorProfile | null; availability: MentorAvailabilitySlot[] }>
  > => {
    const response = await api.get<
      ApiResponse<{ profile: MentorProfile | null; availability: MentorAvailabilitySlot[] }>
    >('/mentors/me/profile');
    return response.data;
  },

  applyMentor: async (payload: ApplyMentorPayload): Promise<ApiResponse<MentorProfile>> => {
    const response = await api.post<ApiResponse<MentorProfile>>('/mentors/profile', payload);
    return response.data;
  },

  updateMentorProfile: async (payload: UpdateMentorPayload): Promise<ApiResponse<MentorProfile>> => {
    const response = await api.patch<ApiResponse<MentorProfile>>('/mentors/profile', payload);
    return response.data;
  },

  addAvailabilitySlot: async (payload: {
    startTime: string;
    endTime: string;
  }): Promise<ApiResponse<MentorAvailabilitySlot>> => {
    const response = await api.post<ApiResponse<MentorAvailabilitySlot>>(
      '/mentors/availability',
      payload
    );
    return response.data;
  },

  deleteAvailabilitySlot: async (slotId: string): Promise<ApiResponse<null>> => {
    const response = await api.delete<ApiResponse<null>>(`/mentors/availability/${slotId}`);
    return response.data;
  },

  requestSession: async (
    payload: RequestSessionPayload
  ): Promise<ApiResponse<MentorshipSession>> => {
    const response = await api.post<ApiResponse<MentorshipSession>>('/sessions', payload);
    return response.data;
  },

  getMySessions: async (): Promise<ApiResponse<MentorshipSession[]>> => {
    const response = await api.get<ApiResponse<MentorshipSession[]>>('/sessions/mine');
    return response.data;
  },

  transitionSession: async (
    id: string,
    payload: { action: SessionAction; meetingNote?: string; reason?: string }
  ): Promise<ApiResponse<MentorshipSession>> => {
    const response = await api.patch<ApiResponse<MentorshipSession>>(
      `/sessions/${id}/status`,
      payload
    );
    return response.data;
  },

  submitReview: async (
    sessionId: string,
    payload: { rating: number; comment: string }
  ): Promise<ApiResponse<MentorReviewItem>> => {
    const response = await api.post<ApiResponse<MentorReviewItem>>(
      `/sessions/${sessionId}/review`,
      payload
    );
    return response.data;
  },

  adminGetMentors: async (params?: {
    status?: string;
    campus?: string;
  }): Promise<ApiResponse<MentorProfile[]>> => {
    const response = await api.get<ApiResponse<MentorProfile[]>>('/admin/mentors', { params });
    return response.data;
  },

  adminReviewMentor: async (
    id: string,
    payload: { status: Exclude<MentorApprovalStatus, 'pending'>; moderationNote?: string }
  ): Promise<ApiResponse<MentorProfile>> => {
    const response = await api.patch<ApiResponse<MentorProfile>>(
      `/admin/mentors/${id}/review`,
      payload
    );
    return response.data;
  },

  adminGetSessions: async (params?: {
    status?: string;
    campus?: string;
  }): Promise<ApiResponse<MentorshipSession[]>> => {
    const response = await api.get<ApiResponse<MentorshipSession[]>>('/admin/sessions', { params });
    return response.data;
  },

  adminResolveSession: async (
    id: string,
    payload: { outcome: 'resolved_completed' | 'resolved_cancelled'; notes: string }
  ): Promise<ApiResponse<MentorshipSession>> => {
    const response = await api.patch<ApiResponse<MentorshipSession>>(
      `/admin/sessions/${id}/resolve`,
      payload
    );
    return response.data;
  },
};

