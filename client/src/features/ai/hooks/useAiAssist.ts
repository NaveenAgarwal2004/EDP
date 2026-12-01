import { useMutation } from '@tanstack/react-query';
import { aiApi } from '../services/aiApi';

export const useListingAssist = () =>
  useMutation({
    mutationFn: aiApi.assistListing,
  });

export const useSearchAssist = () =>
  useMutation({
    mutationFn: aiApi.assistSearch,
  });

export const useMentorMatchAssist = () =>
  useMutation({
    mutationFn: aiApi.assistMentorMatch,
  });

