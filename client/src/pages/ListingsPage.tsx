import React from 'react';
import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { PageWrapper } from '@/components/layout/PageWrapper';
import { listingsApi } from '@/features/listings/services/listingsApi';
import { ListingGrid } from '@/features/listings/components/ListingGrid';
import { SearchBar } from '@/features/search/components/SearchBar';
import { FilterPanel } from '@/features/search/components/FilterPanel';
import { useSearch } from '@/features/search/hooks/useSearch';
import { AiSearchAssistBar } from '@/features/ai';
import { Button } from '@/components/ui';
import { MetaTags } from '@/components/common/MetaTags';
import { ErrorMessage } from '@/components/common/ErrorMessage';
import { Pagination } from '@/components/common/Pagination';
import { PlusCircle, BookX, RotateCcw } from 'lucide-react';

export const ListingsPage: React.FC = () => {
  const {
    query,
    filters,
    page,
    hasActiveFilters,
    setQuery,
    setFilter,
    setPage,
    resetAllFilters,
  } = useSearch();

  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: [
      'listings-search',
      page,
      query,
      filters.courseCode,
      filters.type,
      filters.condition,
      filters.semester,
      filters.sort,
    ],
    queryFn: () =>
      listingsApi.search({
        page,
        limit: 12,
        q: query || undefined,
        courseCode: filters.courseCode || undefined,
        type: filters.type || undefined,
        condition: filters.condition || undefined,
        semester: filters.semester || undefined,
        sort: filters.sort || undefined,
      }),
  });

  const listings = data?.data?.items || [];
  const pagination = data?.data?.pagination;

  return (
    <PageWrapper>
      <MetaTags
        title="Campus Textbooks Marketplace"
        description="Browse, buy, or rent course textbooks directly from verified students on your campus."
      />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
        {/* Header + Actions */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
              Campus Textbooks
            </h1>
            <p className="text-xs sm:text-sm text-slate-500 mt-1">
              Browse, buy, or rent textbooks directly from students on your campus.
            </p>
          </div>
          <Link to="/add-listing">
            <Button variant="primary" leftIcon={<PlusCircle className="w-4 h-4" />}>
              Post a Book
            </Button>
          </Link>
        </div>

        {/* Search Input Bar */}
        <div className="w-full space-y-2">
          <SearchBar
            value={query}
            onSearch={setQuery}
            placeholder="Search by title, author, course code (CS301), or ISBN..."
          />
          <AiSearchAssistBar
            query={query}
            onApplyKeyword={(kw) => setQuery(kw)}
            onApplyCourseCode={(code) => setFilter('courseCode', code)}
          />
        </div>

        {/* Filters & Sorting Panel */}
        <FilterPanel
          filters={filters}
          onFilterChange={setFilter}
          onResetAll={resetAllFilters}
        />

        {/* Results Count Banner */}
        {pagination && !isLoading && (
          <div className="flex items-center justify-between text-xs text-slate-500 px-1">
            <span>
              Showing <strong className="text-slate-800">{listings.length}</strong> of{' '}
              <strong className="text-slate-800">{pagination.total}</strong> textbook
              {pagination.total === 1 ? '' : 's'}
              {hasActiveFilters && ' matching your criteria'}
            </span>
            {hasActiveFilters && (
              <button
                type="button"
                onClick={resetAllFilters}
                className="text-indigo-600 hover:text-indigo-800 font-medium flex items-center gap-1"
              >
                <RotateCcw className="w-3 h-3" />
                <span>Clear Filters</span>
              </button>
            )}
          </div>
        )}

        {/* Listings Grid, Error, or Empty State */}
        {isError ? (
          <ErrorMessage
            title="Could not load textbooks"
            message="Please check your connection and try fetching campus listings again."
            onRetry={() => refetch()}
            className="my-8"
          />
        ) : !isLoading && listings.length === 0 ? (
          <div className="text-center py-16 px-4 bg-white border border-slate-200 rounded-2xl shadow-xs space-y-4 max-w-lg mx-auto my-8">
            <div className="w-14 h-14 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center mx-auto shadow-inner">
              <BookX className="w-7 h-7" />
            </div>
            <div className="space-y-1">
              <h3 className="text-base font-bold text-slate-900">
                {hasActiveFilters ? 'No Books Matched Your Filters' : 'No Books Available Yet'}
              </h3>
              <p className="text-xs text-slate-500 max-w-sm mx-auto">
                {hasActiveFilters
                  ? "We couldn't find any listings matching your search or filters. Try adjusting keywords or clearing branch and condition filters."
                  : 'Be the first student on your campus to post a textbook for sale or rent.'}
              </p>
            </div>
            <div className="flex flex-wrap gap-2 justify-center pt-2">
              {hasActiveFilters && (
                <Button variant="secondary" size="sm" onClick={resetAllFilters}>
                  Clear All Filters
                </Button>
              )}
              <Link to="/demands">
                <Button
                  variant="outline"
                  size="sm"
                  className="text-amber-800 border-amber-300 bg-amber-50 hover:bg-amber-100 font-semibold"
                >
                  Request on Demand Board
                </Button>
              </Link>
              <Link to="/add-listing">
                <Button variant="primary" size="sm" leftIcon={<PlusCircle className="w-4 h-4" />}>
                  Post a Book
                </Button>
              </Link>
            </div>
          </div>
        ) : (
          <ListingGrid listings={listings} isLoading={isLoading} />
        )}

        {/* Pagination */}
        {pagination && pagination.totalPages > 1 && (
          <Pagination
            page={pagination.page}
            totalPages={pagination.totalPages}
            totalItems={pagination.total}
            hasNext={pagination.hasNext}
            hasPrev={pagination.hasPrev}
            onPageChange={setPage}
            itemLabel="textbooks"
          />
        )}
      </div>
    </PageWrapper>
  );
};
