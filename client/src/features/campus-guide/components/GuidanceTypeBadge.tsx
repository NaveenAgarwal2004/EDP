import React from 'react';
import type { GuidanceType } from '@/types/campusGuide.types';
import { ShieldCheck, Users } from 'lucide-react';

export const GuidanceTypeBadge: React.FC<{ type: GuidanceType }> = ({ type }) => {
  if (type === 'official_policy') {
    return (
      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-emerald-50 text-emerald-800 border border-emerald-200">
        <ShieldCheck className="w-3 h-3" />
        Official University Policy
      </span>
    );
  }

  return (
    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-amber-50 text-amber-800 border border-amber-200">
      <Users className="w-3 h-3" />
      Student Advice
    </span>
  );
};

