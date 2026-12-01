import { useQuery } from '@tanstack/react-query';
import { listingsApi } from '@/features/listings/services/listingsApi';
import { demandApi } from '@/features/demands/services/demandApi';

export const useMyListings = () => {
  return useQuery({
    queryKey: ['my-listings'],
    queryFn: () => listingsApi.getMyListings(),
  });
};

export const useMyDemands = () => {
  return useQuery({
    queryKey: ['my-demands'],
    queryFn: () => demandApi.getMyDemands(),
  });
};
