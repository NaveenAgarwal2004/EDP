import React from 'react';
import { GraduationCap, X } from 'lucide-react';

interface CourseFilterProps {
  value: string;
  onChange: (courseCode: string) => void;
  className?: string;
}

const COMMON_BRANCHES = [
  { label: 'All Courses', code: '' },
  { label: 'CS / IT', code: 'CS' },
  { label: 'ECE', code: 'EC' },
  { label: 'Electrical', code: 'EE' },
  { label: 'Mechanical', code: 'ME' },
  { label: 'Civil', code: 'CE' },
  { label: 'AI & Data', code: 'AI' },
];

export const CourseFilter: React.FC<CourseFilterProps> = ({
  value,
  onChange,
  className = '',
}) => {
  return (
    <div className={`space-y-2 ${className}`}>
      <div className="flex items-center justify-between text-xs font-semibold text-slate-700">
        <span className="flex items-center gap-1.5">
          <GraduationCap className="w-3.5 h-3.5 text-indigo-600" />
          <span>Course / Branch</span>
        </span>
        {value && (
          <button
            type="button"
            onClick={() => onChange('')}
            className="text-[11px] text-indigo-600 hover:text-indigo-800 flex items-center gap-0.5"
          >
            <span>Reset</span>
            <X className="w-3 h-3" />
          </button>
        )}
      </div>

      {/* Quick branch chips */}
      <div className="flex flex-wrap gap-1.5">
        {COMMON_BRANCHES.map((branch) => {
          const isSelected =
            (!branch.code && !value) ||
            (branch.code && value.toUpperCase() === branch.code.toUpperCase());

          return (
            <button
              key={branch.label}
              type="button"
              onClick={() => onChange(branch.code)}
              className={`px-2.5 py-1 text-xs rounded-lg font-medium transition-all ${
                isSelected
                  ? 'bg-indigo-600 text-white shadow-xs'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200/80 hover:text-slate-900'
              }`}
            >
              {branch.label}
            </button>
          );
        })}
      </div>

      {/* Custom specific code input */}
      <div className="relative pt-1">
        <input
          id="course-code-filter-input"
          name="courseCode"
          type="text"
          aria-label="Filter by specific course code"
          value={value}
          onChange={(e) => onChange(e.target.value.toUpperCase().trim())}
          placeholder="Or specific code (e.g. CS302)..."
          className="w-full text-xs px-3 py-1.5 rounded-lg border border-slate-200 bg-white placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-indigo-500 uppercase tracking-wider font-mono"
        />
        {value && (
          <button
            type="button"
            onClick={() => onChange('')}
            className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
          >
            <X className="w-3 h-3" />
          </button>
        )}
      </div>
    </div>
  );
};
