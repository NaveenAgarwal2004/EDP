import { useSearchParams } from 'react-router-dom';
import { useCallback } from 'react';
import type { FilterState } from '@/features/search/components/FilterPanel';

export const useSearch = () => {
  const [searchParams, setSearchParams] = useSearchParams();

  const query = searchParams.get('q') || '';
  const page = parseInt(searchParams.get('page') || '1', 10);

  const filters: FilterState = {
    type: searchParams.get('type') || '',
    condition: searchParams.get('condition') || '',
    semester: searchParams.get('semester') || '',
    courseCode: searchParams.get('courseCode') || '',
    sort: searchParams.get('sort') || '',
  };

  const hasActiveFilters = Boolean(
    query ||
    filters.type ||
    filters.condition ||
    filters.semester ||
    filters.courseCode ||
    filters.sort
  );

  const setQuery = useCallback(
    (newQuery: string) => {
      const nextParams = new URLSearchParams(searchParams);
      if (newQuery) {
        nextParams.set('q', newQuery);
      } else {
        nextParams.delete('q');
      }
      nextParams.set('page', '1');
      setSearchParams(nextParams);
    },
    [searchParams, setSearchParams]
  );

  const setFilter = useCallback(
    (key: keyof FilterState, value: string) => {
      const nextParams = new URLSearchParams(searchParams);
      if (value) {
        nextParams.set(key, value);
      } else {
        nextParams.delete(key);
      }
      nextParams.set('page', '1');
      setSearchParams(nextParams);
    },
    [searchParams, setSearchParams]
  );

  const setPage = useCallback(
    (newPage: number) => {
      const nextParams = new URLSearchParams(searchParams);
      nextParams.set('page', newPage.toString());
      setSearchParams(nextParams);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    [searchParams, setSearchParams]
  );

  const resetAllFilters = useCallback(() => {
    setSearchParams(new URLSearchParams());
  }, [setSearchParams]);

  return {
    query,
    filters,
    page,
    hasActiveFilters,
    setQuery,
    setFilter,
    setPage,
    resetAllFilters,
  };
};
