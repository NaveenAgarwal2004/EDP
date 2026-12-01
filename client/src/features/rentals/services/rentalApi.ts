import api from '@/lib/axios';
import type { ApiResponse } from '@/types/api.types';
import type { RentalAction, RentalTransaction } from '@/types/rental.types';

export interface CreateRentalPayload {
  listingId: string;
  startDate: string;
  endDate: string;
  proposedTerms: string;
}

export interface TransitionRentalPayload {
  action: RentalAction;
  agreedTerms?: string;
  conditionNotes?: string;
  photos?: string[];
  damageDescription?: string;
  estimatedCost?: number;
}

export const rentalApi = {
  createRental: async (payload: CreateRentalPayload): Promise<ApiResponse<RentalTransaction>> => {
    const response = await api.post<ApiResponse<RentalTransaction>>('/rentals', payload);
    return response.data;
  },

  getMyRentals: async (): Promise<ApiResponse<RentalTransaction[]>> => {
    const response = await api.get<ApiResponse<RentalTransaction[]>>('/rentals/mine');
    return response.data;
  },

  getRentalById: async (id: string): Promise<ApiResponse<RentalTransaction>> => {
    const response = await api.get<ApiResponse<RentalTransaction>>(`/rentals/${id}`);
    return response.data;
  },

  transitionStatus: async (
    id: string,
    payload: TransitionRentalPayload
  ): Promise<ApiResponse<RentalTransaction>> => {
    const response = await api.patch<ApiResponse<RentalTransaction>>(`/rentals/${id}/status`, payload);
    return response.data;
  },

  adminGetRentals: async (params?: {
    status?: string;
    campus?: string;
  }): Promise<ApiResponse<RentalTransaction[]>> => {
    const response = await api.get<ApiResponse<RentalTransaction[]>>('/admin/rentals', { params });
    return response.data;
  },

  adminResolveDispute: async (
    id: string,
    payload: { outcome: 'resolved_completed' | 'resolved_cancelled'; notes: string }
  ): Promise<ApiResponse<RentalTransaction>> => {
    const response = await api.patch<ApiResponse<RentalTransaction>>(
      `/admin/rentals/${id}/resolve`,
      payload
    );
    return response.data;
  },
};

