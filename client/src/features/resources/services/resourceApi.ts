import api from '@/lib/axios';
import type { ApiResponse, PaginatedResponse } from '@/types/api.types';
import type {
  AcademicResource,
  ResourceAccessLevel,
  ResourceBookmarkItem,
  ResourceCategory,
  ResourceReportItem,
  ResourceReportReason,
  ResourceSharingRights,
  ResourceSourceType,
} from '@/types/resource.types';

export interface ResourcesQueryParams {
  page?: number;
  limit?: number;
  category?: string;
  course?: string;
  semester?: string;
  accessLevel?: string;
  q?: string;
}

export interface SubmitResourcePayload {
  title: string;
  description: string;
  course: string;
  semester?: string;
  subject: string;
  category: ResourceCategory;
  accessLevel: ResourceAccessLevel;
  sourceType: ResourceSourceType;
  storagePublicId?: string;
  storageUrl?: string;
  externalUrl?: string;
  fileName?: string;
  fileSizeBytes?: number;
  attribution: string;
  sharingRights: ResourceSharingRights;
  copyrightConfirmed: true;
}

export const resourceApi = {
  getResources: async (
    params?: ResourcesQueryParams
  ): Promise<PaginatedResponse<AcademicResource>> => {
    const response = await api.get<PaginatedResponse<AcademicResource>>('/resources', { params });
    return response.data;
  },

  getResourceById: async (id: string): Promise<ApiResponse<AcademicResource>> => {
    const response = await api.get<ApiResponse<AcademicResource>>(`/resources/${id}`);
    return response.data;
  },

  getMyResources: async (): Promise<ApiResponse<AcademicResource[]>> => {
    const response = await api.get<ApiResponse<AcademicResource[]>>('/resources/mine');
    return response.data;
  },

  getSavedResources: async (): Promise<ApiResponse<ResourceBookmarkItem[]>> => {
    const response = await api.get<ApiResponse<ResourceBookmarkItem[]>>('/resources/saved');
    return response.data;
  },

  uploadPdf: async (
    formData: FormData
  ): Promise<
    ApiResponse<{
      storagePublicId: string;
      storageUrl: string;
      fileName: string;
      fileSizeBytes: number;
    }>
  > => {
    const response = await api.post('/upload/resource', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return response.data;
  },

  submitResource: async (
    payload: SubmitResourcePayload
  ): Promise<ApiResponse<AcademicResource>> => {
    const response = await api.post<ApiResponse<AcademicResource>>('/resources', payload);
    return response.data;
  },

  requestAccess: async (
    id: string
  ): Promise<
    ApiResponse<{
      accessPath: string;
      expiresAt: string;
      sourceType: ResourceSourceType;
      fileName?: string;
    }>
  > => {
    const response = await api.post(`/resources/${id}/access`);
    return response.data;
  },

  toggleBookmark: async (
    id: string
  ): Promise<ApiResponse<{ saved: boolean; resourceId: string }>> => {
    const response = await api.post(`/resources/${id}/bookmark`);
    return response.data;
  },

  reportResource: async (
    id: string,
    payload: { reason: ResourceReportReason; details: string }
  ): Promise<ApiResponse<ResourceReportItem>> => {
    const response = await api.post(`/resources/${id}/report`, payload);
    return response.data;
  },

  adminGetResources: async (params?: {
    status?: string;
    campus?: string;
  }): Promise<ApiResponse<AcademicResource[]>> => {
    const response = await api.get<ApiResponse<AcademicResource[]>>('/admin/resources', { params });
    return response.data;
  },

  adminReviewResource: async (
    id: string,
    payload: {
      status: 'approved' | 'rejected' | 'taken_down';
      moderationNote?: string;
      takedownReason?: string;
    }
  ): Promise<ApiResponse<AcademicResource>> => {
    const response = await api.patch(`/admin/resources/${id}/review`, payload);
    return response.data;
  },

  adminGetReports: async (params?: { status?: string }): Promise<ApiResponse<ResourceReportItem[]>> => {
    const response = await api.get<ApiResponse<ResourceReportItem[]>>('/admin/resource-reports', {
      params,
    });
    return response.data;
  },

  adminResolveReport: async (
    id: string,
    payload: { status: 'taken_down' | 'dismissed'; resolutionNote: string }
  ): Promise<ApiResponse<ResourceReportItem>> => {
    const response = await api.patch(`/admin/resource-reports/${id}/resolve`, payload);
    return response.data;
  },
};

