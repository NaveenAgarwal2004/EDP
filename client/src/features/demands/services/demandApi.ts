import api from '@/lib/axios';
import type { ApiResponse, PaginatedResponse } from '@/types/api.types';
import type { DemandPost, CreateDemandPayload } from '@/types/demand.types';
import type { DemandMatchItem } from '@/types/rental.types';

export interface DemandsQueryParams {
  campus?: string;
  courseCode?: string;
  page?: number;
  limit?: number;
}

export const demandApi = {
  getDemands: async (params?: DemandsQueryParams): Promise<PaginatedResponse<DemandPost>> => {
    const response = await api.get<PaginatedResponse<DemandPost>>('/demands', { params });
    return response.data;
  },

  getMyDemands: async (): Promise<ApiResponse<DemandPost[]>> => {
    const response = await api.get<ApiResponse<DemandPost[]>>('/demands/mine');
    return response.data;
  },

  createDemand: async (payload: CreateDemandPayload): Promise<ApiResponse<DemandPost>> => {
    const response = await api.post<ApiResponse<DemandPost>>('/demands', payload);
    return response.data;
  },

  fulfillDemand: async (id: string): Promise<ApiResponse<DemandPost>> => {
    const response = await api.patch<ApiResponse<DemandPost>>(`/demands/${id}/fulfill`);
    return response.data;
  },

  deleteDemand: async (id: string): Promise<ApiResponse<null>> => {
    const response = await api.delete<ApiResponse<null>>(`/demands/${id}`);
    return response.data;
  },

  getDemandMatches: async (id: string): Promise<ApiResponse<DemandMatchItem[]>> => {
    const response = await api.get<ApiResponse<DemandMatchItem[]>>(`/demands/${id}/matches`);
    return response.data;
  },
};
