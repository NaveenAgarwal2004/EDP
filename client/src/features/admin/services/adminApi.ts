import api from '@/lib/axios';
import type { ApiResponse, PaginatedResponse } from '@/types/api.types';
import type {
  AdminUser,
  AdminListing,
  AdminDemand,
  AdminReport,
  AdminAnalyticsData,
  AdminAuditEntry,
  ReportReason,
} from '../types/admin.types';

export interface AdminQueryParams {
  page?: number;
  limit?: number;
  q?: string;
  campus?: string;
  status?: string;
}

export const adminApi = {
  getUsers: async (params?: AdminQueryParams): Promise<PaginatedResponse<AdminUser>> => {
    const response = await api.get<PaginatedResponse<AdminUser>>('/admin/users', { params });
    return response.data;
  },

  toggleUserActive: async (id: string): Promise<ApiResponse<AdminUser>> => {
    const response = await api.patch<ApiResponse<AdminUser>>(`/admin/users/${id}/toggle`);
    return response.data;
  },

  toggleUserVerified: async (id: string): Promise<ApiResponse<AdminUser>> => {
    const response = await api.patch<ApiResponse<AdminUser>>(`/admin/users/${id}/verify`);
    return response.data;
  },

  getListings: async (params?: AdminQueryParams): Promise<PaginatedResponse<AdminListing>> => {
    const response = await api.get<PaginatedResponse<AdminListing>>('/admin/listings', { params });
    return response.data;
  },

  deleteListing: async (id: string, hard: boolean = false): Promise<ApiResponse<null>> => {
    const response = await api.delete<ApiResponse<null>>(`/admin/listings/${id}`, {
      params: { hard: hard ? 'true' : 'false' },
    });
    return response.data;
  },

  getDemands: async (params?: AdminQueryParams): Promise<PaginatedResponse<AdminDemand>> => {
    const response = await api.get<PaginatedResponse<AdminDemand>>('/admin/demands', { params });
    return response.data;
  },

  getReports: async (params?: AdminQueryParams): Promise<PaginatedResponse<AdminReport>> => {
    const response = await api.get<PaginatedResponse<AdminReport>>('/admin/reports', { params });
    return response.data;
  },

  resolveReport: async (
    id: string,
    status: 'resolved' | 'dismissed'
  ): Promise<ApiResponse<AdminReport>> => {
    const response = await api.patch<ApiResponse<AdminReport>>(`/admin/reports/${id}/resolve`, {
      status,
    });
    return response.data;
  },

  reportListing: async (
    listingId: string,
    reason: ReportReason,
    details?: string
  ): Promise<ApiResponse<AdminReport>> => {
    const response = await api.post<ApiResponse<AdminReport>>(`/listings/${listingId}/report`, {
      reason,
      details,
    });
    return response.data;
  },

  getAnalytics: async (campus?: string): Promise<ApiResponse<AdminAnalyticsData>> => {
    const response = await api.get<ApiResponse<AdminAnalyticsData>>('/admin/analytics', {
      params: campus ? { campus } : undefined,
    });
    return response.data;
  },

  getAuditLogs: async (params?: {
    campus?: string;
    action?: string;
    page?: number;
    limit?: number;
  }): Promise<PaginatedResponse<AdminAuditEntry>> => {
    const response = await api.get<PaginatedResponse<AdminAuditEntry>>('/admin/audit-logs', {
      params,
    });
    return response.data;
  },
};
