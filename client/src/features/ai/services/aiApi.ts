import api from '@/lib/axios';
import type { ApiResponse } from '@/types/api.types';
import type {
  ListingAssistSuggestion,
  MentorMatchAssistSuggestion,
  SearchAssistSuggestion,
} from '@/types/ai.types';

export const aiApi = {
  assistListing: async (payload: {
    rawTitle?: string;
    filenameHint?: string;
    ocrText?: string;
    isbn?: string;
    condition?: 'new' | 'like_new' | 'good' | 'fair';
    mrp?: number;
  }): Promise<ApiResponse<ListingAssistSuggestion>> => {
    const res = await api.post('/ai/listing-assist', payload);
    return res.data;
  },

  assistSearch: async (payload: {
    query: string;
  }): Promise<ApiResponse<SearchAssistSuggestion>> => {
    const res = await api.post('/ai/search-assist', payload);
    return res.data;
  },

  assistMentorMatch: async (payload: {
    goalText: string;
  }): Promise<ApiResponse<MentorMatchAssistSuggestion>> => {
    const res = await api.post('/ai/mentor-assist', payload);
    return res.data;
  },
};

