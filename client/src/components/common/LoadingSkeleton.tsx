import React from 'react';

interface LoadingSkeletonProps {
  count?: number;
  type?: 'card' | 'row' | 'detail';
}

export const LoadingSkeleton: React.FC<LoadingSkeletonProps> = ({
  count = 6,
  type = 'card',
}) => {
  if (type === 'row') {
    return (
      <div className="space-y-3">
        {Array.from({ length: count }).map((_, i) => (
          <div
            key={i}
            className="flex items-center justify-between p-4 bg-white rounded-xl border border-slate-200 animate-pulse"
          >
            <div className="flex items-center gap-3">
              <div className="w-12 h-16 bg-slate-200 rounded-md shrink-0" />
              <div className="space-y-2">
                <div className="w-36 sm:w-48 h-4 bg-slate-200 rounded" />
                <div className="w-24 h-3 bg-slate-100 rounded" />
              </div>
            </div>
            <div className="w-16 h-6 bg-slate-200 rounded-full" />
          </div>
        ))}
      </div>
    );
  }

  if (type === 'detail') {
    return (
      <div className="max-w-4xl mx-auto p-4 sm:p-6 grid grid-cols-1 md:grid-cols-2 gap-8 animate-pulse">
        <div className="aspect-[4/3] bg-slate-200 rounded-2xl w-full" />
        <div className="space-y-4">
          <div className="w-20 h-5 bg-slate-200 rounded-full" />
          <div className="w-3/4 h-8 bg-slate-200 rounded" />
          <div className="w-1/2 h-5 bg-slate-100 rounded" />
          <div className="w-24 h-8 bg-slate-200 rounded" />
          <div className="w-full h-24 bg-slate-100 rounded-xl" />
          <div className="w-full h-12 bg-slate-200 rounded-xl" />
        </div>
      </div>
    );
  }

  // Default: Grid of book cards
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
      {Array.from({ length: count }).map((_, i) => (
        <div
          key={i}
          className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-sm animate-pulse flex flex-col"
        >
          {/* Cover image placeholder */}
          <div className="aspect-[4/3] bg-slate-200 w-full" />
          {/* Card body */}
          <div className="p-4 space-y-3 flex-1 flex flex-col justify-between">
            <div className="space-y-2">
              <div className="w-16 h-4 bg-slate-200 rounded-md" />
              <div className="w-full h-4 bg-slate-200 rounded" />
              <div className="w-2/3 h-3 bg-slate-100 rounded" />
            </div>
            <div className="flex items-center justify-between pt-2 border-t border-slate-100">
              <div className="w-14 h-5 bg-slate-200 rounded" />
              <div className="w-16 h-5 bg-slate-100 rounded-full" />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
};
