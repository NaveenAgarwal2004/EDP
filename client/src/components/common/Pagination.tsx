import React from 'react';
import { Button } from '@/components/ui';
import { ChevronLeft, ChevronRight } from 'lucide-react';

export interface PaginationProps {
  page: number;
  totalPages: number;
  totalItems?: number;
  hasNext?: boolean;
  hasPrev?: boolean;
  onPageChange: (newPage: number) => void;
  className?: string;
  itemLabel?: string;
}

export const Pagination: React.FC<PaginationProps> = ({
  page,
  totalPages,
  totalItems,
  hasNext,
  hasPrev,
  onPageChange,
  className = '',
  itemLabel = 'items',
}) => {
  if (totalPages <= 1) return null;

  const canGoPrev = hasPrev !== undefined ? hasPrev : page > 1;
  const canGoNext = hasNext !== undefined ? hasNext : page < totalPages;

  return (
    <nav
      role="navigation"
      aria-label="Pagination Navigation"
      className={`flex flex-col sm:flex-row items-center justify-between gap-3 pt-6 border-t border-slate-200 text-xs text-slate-600 ${className}`}
    >
      <div>
        <span>
          Page <strong className="text-slate-800">{page}</strong> of{' '}
          <strong className="text-slate-800">{totalPages}</strong>
          {totalItems !== undefined && (
            <>
              {' '}(<strong className="text-slate-800">{totalItems}</strong> total {itemLabel})
            </>
          )}
        </span>
      </div>

      <div className="flex items-center gap-2">
        <Button
          variant="secondary"
          size="sm"
          disabled={!canGoPrev}
          onClick={() => onPageChange(page - 1)}
          leftIcon={<ChevronLeft className="w-3.5 h-3.5" />}
          aria-label="Go to previous page"
        >
          Previous
        </Button>

        <div className="hidden sm:flex items-center gap-1">
          {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
            let pageNum: number;
            if (totalPages <= 5) {
              pageNum = i + 1;
            } else if (page <= 3) {
              pageNum = i + 1;
            } else if (page >= totalPages - 2) {
              pageNum = totalPages - 4 + i;
            } else {
              pageNum = page - 2 + i;
            }

            const isCurrent = pageNum === page;
            return (
              <button
                key={pageNum}
                type="button"
                onClick={() => onPageChange(pageNum)}
                aria-current={isCurrent ? 'page' : undefined}
                className={`w-7 h-7 rounded-md font-medium text-xs transition-colors ${
                  isCurrent
                    ? 'bg-indigo-600 text-white font-bold'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                }`}
              >
                {pageNum}
              </button>
            );
          })}
        </div>

        <Button
          variant="secondary"
          size="sm"
          disabled={!canGoNext}
          onClick={() => onPageChange(page + 1)}
          rightIcon={<ChevronRight className="w-3.5 h-3.5" />}
          aria-label="Go to next page"
        >
          Next
        </Button>
      </div>
    </nav>
  );
};
