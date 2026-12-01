import api from '@/lib/axios';
import type { ApiResponse, PaginatedResponse } from '@/types/api.types';
import type {
  Listing,
  ListingStatus,
  BookCondition,
  ListingType,
  RentalRatePeriod,
} from '@/types/listing.types';
import type { ExchangeConfirmation, SavedListingItem } from '@/types/rental.types';

export interface ListingsQueryParams {
  page?: number;
  limit?: number;
  campus?: string;
  courseCode?: string;
  semester?: string;
  condition?: string;
  type?: string;
  sort?: string;
  q?: string;
}

export interface CreateListingPayload {
  title: string;
  author: string;
  isbn?: string;
  edition?: string;
  courseCode?: string;
  semester?: string;
  condition: BookCondition;
  type: ListingType;
  price: number;
  referenceMrp?: number;
  referenceSource?: string;
  rentalRatePeriod?: RentalRatePeriod;
  location: string;
  images: string[];
}

export interface BookMetadata {
  title: string;
  author: string;
  coverUrl?: string;
  year?: string;
}

export interface PlatformStatsData {
  totalUsers: number;
  totalListings: number;
  totalExchanges: number;
  estimatedSavings: number;
}

export const listingsApi = {
  getListings: async (params?: ListingsQueryParams): Promise<PaginatedResponse<Listing>> => {
    const response = await api.get<PaginatedResponse<Listing>>('/listings', { params });
    return response.data;
  },

  search: async (params?: ListingsQueryParams): Promise<PaginatedResponse<Listing>> => {
    const response = await api.get<PaginatedResponse<Listing>>('/search', { params });
    return response.data;
  },

  getListingById: async (id: string): Promise<ApiResponse<Listing>> => {
    const response = await api.get<ApiResponse<Listing>>(`/listings/${id}`);
    return response.data;
  },

  getMyListings: async (): Promise<ApiResponse<Listing[]>> => {
    const response = await api.get<ApiResponse<Listing[]>>('/listings/mine');
    return response.data;
  },

  createListing: async (data: CreateListingPayload): Promise<ApiResponse<Listing>> => {
    const response = await api.post<ApiResponse<Listing>>('/listings', data);
    return response.data;
  },

  updateListing: async (
    id: string,
    data: Partial<CreateListingPayload>
  ): Promise<ApiResponse<Listing>> => {
    const response = await api.put<ApiResponse<Listing>>(`/listings/${id}`, data);
    return response.data;
  },

  deleteListing: async (id: string): Promise<ApiResponse<null>> => {
    const response = await api.delete<ApiResponse<null>>(`/listings/${id}`);
    return response.data;
  },

  markStatus: async (id: string, status: ListingStatus): Promise<ApiResponse<Listing>> => {
    const response = await api.patch<ApiResponse<Listing>>(`/listings/${id}/status`, { status });
    return response.data;
  },

  renewListing: async (id: string): Promise<ApiResponse<Listing>> => {
    const response = await api.patch<ApiResponse<Listing>>(`/listings/${id}/renew`);
    return response.data;
  },

  uploadImages: async (formData: FormData): Promise<ApiResponse<string[]>> => {
    const response = await api.post<ApiResponse<string[]>>('/upload/images', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data;
  },

  fetchByIsbn: async (isbn: string): Promise<ApiResponse<BookMetadata>> => {
    const response = await api.get<ApiResponse<BookMetadata>>(`/isbn/${encodeURIComponent(isbn)}`);
    return response.data;
  },

  getStats: async (): Promise<ApiResponse<PlatformStatsData>> => {
    const response = await api.get<ApiResponse<PlatformStatsData>>('/stats');
    return response.data;
  },

  notifyContact: async (id: string): Promise<ApiResponse<null>> => {
    const response = await api.patch<ApiResponse<null>>(`/listings/${id}/contact`);
    return response.data;
  },

  toggleSaveListing: async (
    id: string
  ): Promise<ApiResponse<{ saved: boolean; listingId: string }>> => {
    const response = await api.post<ApiResponse<{ saved: boolean; listingId: string }>>(
      `/listings/${id}/save`
    );
    return response.data;
  },

  getSavedListings: async (): Promise<ApiResponse<SavedListingItem[]>> => {
    const response = await api.get<ApiResponse<SavedListingItem[]>>('/listings/saved');
    return response.data;
  },

  getRecommendations: async (id: string): Promise<ApiResponse<Listing[]>> => {
    const response = await api.get<ApiResponse<Listing[]>>(`/listings/${id}/recommendations`);
    return response.data;
  },

  initiateExchange: async (
    listingId: string,
    payload: { peerEmail: string; agreedPrice: number }
  ): Promise<ApiResponse<ExchangeConfirmation>> => {
    const response = await api.post<ApiResponse<ExchangeConfirmation>>(
      `/listings/${listingId}/confirm-exchange`,
      payload
    );
    return response.data;
  },

  confirmExchange: async (exchangeId: string): Promise<ApiResponse<ExchangeConfirmation>> => {
    const response = await api.patch<ApiResponse<ExchangeConfirmation>>(
      `/listings/exchanges/${exchangeId}/confirm`
    );
    return response.data;
  },

  getMyExchanges: async (): Promise<ApiResponse<ExchangeConfirmation[]>> => {
    const response = await api.get<ApiResponse<ExchangeConfirmation[]>>('/listings/exchanges/mine');
    return response.data;
  },
};

