import api from '@/lib/axios';
import type { ApiResponse, PaginatedResponse } from '@/types/api.types';
import type {
  CampusGuideArticle,
  CampusGuideCategory,
  GuidanceType,
  GuideBookmarkItem,
  GuideCorrectionItem,
} from '@/types/campusGuide.types';

export interface GuidesQueryParams {
  page?: number;
  limit?: number;
  category?: string;
  guidanceType?: string;
  q?: string;
}

export interface SubmitGuidePayload {
  title: string;
  summary: string;
  body: string;
  category: CampusGuideCategory;
  guidanceType: GuidanceType;
  policySourceUrl?: string;
}

export const campusGuideApi = {
  getGuides: async (
    params?: GuidesQueryParams
  ): Promise<PaginatedResponse<CampusGuideArticle>> => {
    const response = await api.get<PaginatedResponse<CampusGuideArticle>>('/campus-guide', {
      params,
    });
    return response.data;
  },

  getGuideById: async (id: string): Promise<ApiResponse<CampusGuideArticle>> => {
    const response = await api.get<ApiResponse<CampusGuideArticle>>(`/campus-guide/${id}`);
    return response.data;
  },

  getSavedGuides: async (): Promise<ApiResponse<GuideBookmarkItem[]>> => {
    const response = await api.get<ApiResponse<GuideBookmarkItem[]>>('/campus-guide/saved');
    return response.data;
  },

  submitGuide: async (payload: SubmitGuidePayload): Promise<ApiResponse<CampusGuideArticle>> => {
    const response = await api.post<ApiResponse<CampusGuideArticle>>('/campus-guide', payload);
    return response.data;
  },

  toggleBookmark: async (
    id: string
  ): Promise<ApiResponse<{ saved: boolean; articleId: string }>> => {
    const response = await api.post(`/campus-guide/${id}/bookmark`);
    return response.data;
  },

  submitFeedback: async (
    id: string,
    payload: {
      feedbackType: 'helpful_vote' | 'correction';
      isHelpful?: boolean;
      correctionNote?: string;
    }
  ): Promise<ApiResponse<{ article: CampusGuideArticle }>> => {
    const response = await api.post(`/campus-guide/${id}/feedback`, payload);
    return response.data;
  },

  adminGetGuides: async (params?: {
    status?: string;
    campus?: string;
  }): Promise<ApiResponse<CampusGuideArticle[]>> => {
    const response = await api.get('/admin/campus-guide', { params });
    return response.data;
  },

  adminReviewGuide: async (
    id: string,
    payload: {
      status: 'approved' | 'rejected' | 'archived';
      guidanceType?: GuidanceType;
      moderationNote?: string;
    }
  ): Promise<ApiResponse<CampusGuideArticle>> => {
    const response = await api.patch(`/admin/campus-guide/${id}/review`, payload);
    return response.data;
  },

  adminGetCorrections: async (params?: {
    status?: string;
  }): Promise<ApiResponse<GuideCorrectionItem[]>> => {
    const response = await api.get('/admin/campus-guide/corrections', { params });
    return response.data;
  },

  adminResolveCorrection: async (
    feedbackId: string,
    payload: { status: 'applied' | 'dismissed'; resolutionNote: string; updatedBody?: string }
  ): Promise<ApiResponse<GuideCorrectionItem>> => {
    const response = await api.patch(
      `/admin/campus-guide/corrections/${feedbackId}/resolve`,
      payload
    );
    return response.data;
  },
};

