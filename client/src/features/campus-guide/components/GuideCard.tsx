import React from 'react';
import { Link } from 'react-router-dom';
import type { CampusGuideArticle } from '@/types/campusGuide.types';
import { GuidanceTypeBadge } from './GuidanceTypeBadge';
import { ThumbsUp, ArrowRight } from 'lucide-react';

export const GuideCard: React.FC<{ article: CampusGuideArticle }> = ({ article }) => {
  return (
    <Link
      to={`/campus-guide/${article._id}`}
      className="group bg-white border border-slate-200 rounded-2xl p-5 shadow-xs hover:shadow-md hover:border-indigo-200 transition-all flex flex-col justify-between gap-4"
    >
      <div className="space-y-3">
        <div className="flex items-center justify-between gap-2 flex-wrap">
          <GuidanceTypeBadge type={article.guidanceType} />
          <span className="px-2 py-0.5 rounded-md text-[11px] font-semibold bg-violet-50 text-violet-700 capitalize">
            {article.category}
          </span>
        </div>

        <div>
          <h3 className="font-bold text-slate-900 line-clamp-2 group-hover:text-indigo-600 transition-colors">
            {article.title}
          </h3>
          <p className="text-xs text-slate-600 line-clamp-2 mt-1.5 leading-relaxed">
            {article.summary}
          </p>
        </div>
      </div>

      <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
        <div className="flex items-center gap-3">
          <span>By {article.author?.name || 'Campus Member'}</span>
          <span className="inline-flex items-center gap-1 text-emerald-700 font-semibold">
            <ThumbsUp className="w-3.5 h-3.5" />
            {article.helpfulCount}
          </span>
        </div>
        <ArrowRight className="w-4 h-4 text-indigo-600 group-hover:translate-x-0.5 transition-transform" />
      </div>
    </Link>
  );
};

