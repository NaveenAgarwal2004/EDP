import api from '@/lib/axios';
import type { ApiResponse, PaginatedResponse } from '@/types/api.types';
import type { Listing } from '@/types/listing.types';

export interface SearchParams {
  q?: string;
  courseCode?: string;
  condition?: string;
  type?: string;
  semester?: string;
  sort?: string;
  page?: number;
  limit?: number;
}

export const searchApi = {
  search: async (params: SearchParams): Promise<ApiResponse<PaginatedResponse<Listing>>> => {
    const res = await api.get<ApiResponse<PaginatedResponse<Listing>>>('/search', { params });
    return res.data;
  },
};

export default searchApi;
