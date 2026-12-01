import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  listingsApi,
  type ListingsQueryParams,
  type CreateListingPayload,
} from '../services/listingsApi';
import type { ListingStatus } from '@/types/listing.types';

export const useListings = (params?: ListingsQueryParams) => {
  return useQuery({
    queryKey: ['listings', params],
    queryFn: () => listingsApi.getListings(params),
  });
};

export const useListing = (id: string | undefined) => {
  return useQuery({
    queryKey: ['listing', id],
    queryFn: () => listingsApi.getListingById(id!),
    enabled: !!id,
  });
};

export const useCreateListing = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: CreateListingPayload) => listingsApi.createListing(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['listings'] });
      queryClient.invalidateQueries({ queryKey: ['my-listings'] });
    },
  });
};

export const useUpdateListing = (id: string) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: Partial<CreateListingPayload>) => listingsApi.updateListing(id, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['listing', id] });
      queryClient.invalidateQueries({ queryKey: ['listings'] });
      queryClient.invalidateQueries({ queryKey: ['my-listings'] });
    },
  });
};

export const useDeleteListing = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => listingsApi.deleteListing(id),
    onSuccess: (_, id) => {
      queryClient.invalidateQueries({ queryKey: ['listing', id] });
      queryClient.invalidateQueries({ queryKey: ['listings'] });
      queryClient.invalidateQueries({ queryKey: ['my-listings'] });
    },
  });
};

export const useRenewListing = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => listingsApi.renewListing(id),
    onSuccess: (_, id) => {
      queryClient.invalidateQueries({ queryKey: ['listing', id] });
      queryClient.invalidateQueries({ queryKey: ['listings'] });
      queryClient.invalidateQueries({ queryKey: ['my-listings'] });
    },
  });
};

export const useMarkListingStatus = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, status }: { id: string; status: ListingStatus }) =>
      listingsApi.markStatus(id, status),
    onSuccess: (_, { id }) => {
      queryClient.invalidateQueries({ queryKey: ['listing', id] });
      queryClient.invalidateQueries({ queryKey: ['listings'] });
      queryClient.invalidateQueries({ queryKey: ['my-listings'] });
    },
  });
};

export const useSavedListings = (enabled = true) => {
  return useQuery({
    queryKey: ['saved-listings'],
    queryFn: () => listingsApi.getSavedListings(),
    enabled,
  });
};

export const useToggleSaveListing = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => listingsApi.toggleSaveListing(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['saved-listings'] });
    },
  });
};

export const useListingRecommendations = (id: string | undefined) => {
  return useQuery({
    queryKey: ['listing-recommendations', id],
    queryFn: () => listingsApi.getRecommendations(id!),
    enabled: !!id,
  });
};

export const useMyExchanges = (enabled = true) => {
  return useQuery({
    queryKey: ['my-exchanges'],
    queryFn: () => listingsApi.getMyExchanges(),
    enabled,
  });
};

export const useInitiateExchange = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      listingId,
      peerEmail,
      agreedPrice,
    }: {
      listingId: string;
      peerEmail: string;
      agreedPrice: number;
    }) => listingsApi.initiateExchange(listingId, { peerEmail, agreedPrice }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['my-exchanges'] });
      queryClient.invalidateQueries({ queryKey: ['listings'] });
      queryClient.invalidateQueries({ queryKey: ['my-listings'] });
    },
  });
};

export const useConfirmExchange = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (exchangeId: string) => listingsApi.confirmExchange(exchangeId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['my-exchanges'] });
      queryClient.invalidateQueries({ queryKey: ['platform-stats'] });
      queryClient.invalidateQueries({ queryKey: ['listings'] });
      queryClient.invalidateQueries({ queryKey: ['my-listings'] });
    },
  });
};
