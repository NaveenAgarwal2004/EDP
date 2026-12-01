import React, { useState } from 'react';
import { Select, Button } from '@/components/ui';
import { SlidersHorizontal, RotateCcw, X, ChevronDown, ChevronUp } from 'lucide-react';
import { CourseFilter } from './CourseFilter';

export interface FilterState {
  type: string;
  condition: string;
  semester: string;
  courseCode: string;
  sort: string;
}

interface FilterPanelProps {
  filters: FilterState;
  onFilterChange: (key: keyof FilterState, value: string) => void;
  onResetAll: () => void;
  className?: string;
}

const SEMESTER_OPTIONS = [
  { value: '', label: 'All Semesters' },
  { value: 'Sem 1', label: 'Semester 1' },
  { value: 'Sem 2', label: 'Semester 2' },
  { value: 'Sem 3', label: 'Semester 3' },
  { value: 'Sem 4', label: 'Semester 4' },
  { value: 'Sem 5', label: 'Semester 5' },
  { value: 'Sem 6', label: 'Semester 6' },
  { value: 'Sem 7', label: 'Semester 7' },
  { value: 'Sem 8', label: 'Semester 8' },
];

const TYPE_OPTIONS = [
  { value: '', label: 'All Types' },
  { value: 'sell', label: 'For Sale' },
  { value: 'rent', label: 'For Rent' },
  { value: 'donate', label: 'Free Donations' },
];

const CONDITION_OPTIONS = [
  { value: '', label: 'All Conditions' },
  { value: 'New', label: 'Like New' },
  { value: 'Good', label: 'Good' },
  { value: 'Acceptable', label: 'Acceptable' },
];

const SORT_OPTIONS = [
  { value: '', label: 'Newest First' },
  { value: 'price_asc', label: 'Price: Low to High' },
  { value: 'price_desc', label: 'Price: High to Low' },
  { value: 'expiring_soon', label: 'Expiring Soon' },
];

export const FilterPanel: React.FC<FilterPanelProps> = ({
  filters,
  onFilterChange,
  onResetAll,
  className = '',
}) => {
  const [isMobileOpen, setIsMobileOpen] = useState(false);

  const activeFiltersCount = [
    filters.type,
    filters.condition,
    filters.semester,
    filters.courseCode,
    filters.sort,
  ].filter(Boolean).length;

  return (
    <div className={`bg-white rounded-2xl border border-slate-200 shadow-xs p-4 sm:p-5 space-y-4 ${className}`}>
      {/* Top Header Row */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <SlidersHorizontal className="w-4 h-4 text-indigo-600" />
          <h3 className="text-sm font-bold text-slate-900">Filters & Sorting</h3>
          {activeFiltersCount > 0 && (
            <span className="w-5 h-5 rounded-full bg-indigo-50 text-indigo-600 text-xs font-bold flex items-center justify-center">
              {activeFiltersCount}
            </span>
          )}
        </div>

        <div className="flex items-center gap-2">
          {activeFiltersCount > 0 && (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={onResetAll}
              className="text-xs text-slate-500 hover:text-indigo-600 flex items-center gap-1 h-8 px-2"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset</span>
            </Button>
          )}

          {/* Mobile toggle toggle */}
          <button
            type="button"
            onClick={() => setIsMobileOpen(!isMobileOpen)}
            className="sm:hidden p-1.5 rounded-lg text-slate-500 hover:bg-slate-100"
          >
            {isMobileOpen ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* Course Code Branch Selector */}
      <div className={`${isMobileOpen ? 'block' : 'hidden sm:block'} pt-1 border-t border-slate-100`}>
        <CourseFilter
          value={filters.courseCode}
          onChange={(val) => onFilterChange('courseCode', val)}
        />
      </div>

      {/* Select Controls Grid */}
      <div
        className={`${
          isMobileOpen ? 'grid' : 'hidden sm:grid'
        } grid-cols-1 sm:grid-cols-4 gap-3 pt-2 border-t border-slate-100`}
      >
        {/* Type */}
        <div>
          <label htmlFor="filter-type" className="block text-[11px] font-semibold text-slate-500 mb-1">
            Listing Type
          </label>
          <Select
            id="filter-type"
            placeholder=""
            value={filters.type}
            onChange={(e) => onFilterChange('type', e.target.value)}
            options={TYPE_OPTIONS}
            className="py-1.5 text-xs h-[36px]"
          />
        </div>

        {/* Condition */}
        <div>
          <label htmlFor="filter-condition" className="block text-[11px] font-semibold text-slate-500 mb-1">
            Book Condition
          </label>
          <Select
            id="filter-condition"
            placeholder=""
            value={filters.condition}
            onChange={(e) => onFilterChange('condition', e.target.value)}
            options={CONDITION_OPTIONS}
            className="py-1.5 text-xs h-[36px]"
          />
        </div>

        {/* Semester */}
        <div>
          <label htmlFor="filter-semester" className="block text-[11px] font-semibold text-slate-500 mb-1">
            Semester
          </label>
          <Select
            id="filter-semester"
            placeholder=""
            value={filters.semester}
            onChange={(e) => onFilterChange('semester', e.target.value)}
            options={SEMESTER_OPTIONS}
            className="py-1.5 text-xs h-[36px]"
          />
        </div>

        {/* Sort */}
        <div>
          <label htmlFor="filter-sort" className="block text-[11px] font-semibold text-slate-500 mb-1">
            Sort Order
          </label>
          <Select
            id="filter-sort"
            placeholder=""
            value={filters.sort}
            onChange={(e) => onFilterChange('sort', e.target.value)}
            options={SORT_OPTIONS}
            className="py-1.5 text-xs h-[36px]"
          />
        </div>
      </div>

      {/* Active Filter Badges */}
      {activeFiltersCount > 0 && (
        <div className="flex flex-wrap items-center gap-1.5 pt-2 border-t border-slate-100 text-xs">
          <span className="text-slate-400 font-medium text-[11px]">Active:</span>

          {filters.courseCode && (
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-indigo-50 text-indigo-700 text-xs font-medium">
              Course: {filters.courseCode}
              <button
                type="button"
                onClick={() => onFilterChange('courseCode', '')}
                className="hover:text-indigo-900"
              >
                <X className="w-3 h-3" />
              </button>
            </span>
          )}

          {filters.type && (
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-sky-50 text-sky-700 text-xs font-medium">
              {filters.type === 'sell' ? 'For Sale' : 'For Rent'}
              <button
                type="button"
                onClick={() => onFilterChange('type', '')}
                className="hover:text-sky-900"
              >
                <X className="w-3 h-3" />
              </button>
            </span>
          )}

          {filters.condition && (
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-amber-50 text-amber-700 text-xs font-medium">
              Condition: {filters.condition}
              <button
                type="button"
                onClick={() => onFilterChange('condition', '')}
                className="hover:text-amber-900"
              >
                <X className="w-3 h-3" />
              </button>
            </span>
          )}

          {filters.semester && (
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-emerald-50 text-emerald-700 text-xs font-medium">
              {filters.semester}
              <button
                type="button"
                onClick={() => onFilterChange('semester', '')}
                className="hover:text-emerald-900"
              >
                <X className="w-3 h-3" />
              </button>
            </span>
          )}

          {filters.sort && (
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-purple-50 text-purple-700 text-xs font-medium">
              Sorted
              <button
                type="button"
                onClick={() => onFilterChange('sort', '')}
                className="hover:text-purple-900"
              >
                <X className="w-3 h-3" />
              </button>
            </span>
          )}
        </div>
      )}
    </div>
  );
};
