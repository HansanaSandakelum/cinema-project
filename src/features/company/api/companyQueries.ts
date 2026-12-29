import { useMutation, useQuery } from '@tanstack/react-query';
import { applyForJob, askAdPrices, getPage } from './companyApi';

export const pageKeys = { detail: (slug: string) => ['pages', slug] as const };

export function usePage(slug: string) {
  return useQuery({
    queryKey: pageKeys.detail(slug),
    queryFn: ({ signal }) => getPage(slug, signal),
  });
}

export const useAskAdPrices = () => useMutation({ mutationFn: askAdPrices });
export const useApplyForJob = () => useMutation({ mutationFn: applyForJob });
