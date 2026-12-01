import React from 'react';
import type { DemandPost } from '@/types/demand.types';
import { Badge, Button } from '@/components/ui';
import { CourseCodeTag } from '@/features/listings/components/CourseCodeTag';
import { CheckCircle2, Trash2, IndianRupee } from 'lucide-react';

interface MyDemandRowProps {
  demand: DemandPost;
  onFulfill: (id: string) => void;
  onDelete: (id: string) => void;
  isFulfilling?: boolean;
  isDeleting?: boolean;
}

export const MyDemandRow: React.FC<MyDemandRowProps> = ({
  demand,
  onFulfill,
  onDelete,
  isFulfilling = false,
  isDeleting = false,
}) => {
  const demandId = demand.id || demand._id || '';
  const [now] = React.useState(() => Date.now());

  const timeAgo = (dateStr: string) => {
    const diff = now - new Date(dateStr).getTime();
    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    if (days <= 0) return 'Today';
    if (days === 1) return 'Yesterday';
    return `${days} days ago`;
  };

  return (
    <div className="bg-white border border-slate-200 rounded-2xl p-4 sm:p-5 shadow-xs hover:shadow-md transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-4">
      {/* Book details */}
      <div className="space-y-1.5 min-w-0 flex-1">
        <div className="flex items-center gap-2 flex-wrap">
          <Badge variant={demand.status === 'fulfilled' ? 'success' : 'warning'}>
            {demand.status === 'fulfilled' ? 'FULFILLED' : 'OPEN REQUEST'}
          </Badge>
          {demand.courseCode && (
            <CourseCodeTag courseCode={demand.courseCode} semester={demand.semester} />
          )}
          <span className="text-[11px] text-slate-400 font-medium">
            Posted {timeAgo(demand.createdAt)}
          </span>
        </div>

        <h3 className="font-bold text-slate-900 text-sm sm:text-base leading-snug">
          {demand.bookTitle}
        </h3>

        <div className="flex items-center gap-2 text-xs text-slate-500">
          <span className="text-slate-400">Budget:</span>
          {demand.maxBudget ? (
            <span className="font-semibold text-amber-700 flex items-center">
              <IndianRupee className="w-3 h-3 stroke-[2.5]" />
              <span>Up to ₹{demand.maxBudget.toLocaleString('en-IN')}</span>
            </span>
          ) : (
            <span className="italic">Negotiable</span>
          )}
        </div>
      </div>

      {/* Actions */}
      <div className="flex items-center gap-2 shrink-0 justify-end pt-2 sm:pt-0 border-t sm:border-t-0 border-slate-100">
        {demand.status === 'open' && (
          <Button
            variant="secondary"
            size="sm"
            onClick={() => onFulfill(demandId)}
            isLoading={isFulfilling}
            leftIcon={<CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />}
            className="text-xs h-8 px-2.5"
          >
            Mark Fulfilled
          </Button>
        )}

        <Button
          variant="ghost"
          size="sm"
          onClick={() => {
            if (confirm('Delete this book request?')) {
              onDelete(demandId);
            }
          }}
          isLoading={isDeleting}
          title="Delete request"
          className="text-xs text-red-500 hover:text-red-700 hover:bg-red-50 h-8 px-2"
        >
          <Trash2 className="w-3.5 h-3.5" />
        </Button>
      </div>
    </div>
  );
};
