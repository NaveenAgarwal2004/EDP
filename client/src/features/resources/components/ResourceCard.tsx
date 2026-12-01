import React from 'react';
import { Link } from 'react-router-dom';
import type { AcademicResource } from '@/types/resource.types';
import { Badge } from '@/components/ui';
import { FileText, Link2, Eye, Download, Lock, ArrowRight } from 'lucide-react';

export const ResourceCard: React.FC<{ resource: AcademicResource }> = ({ resource }) => {
  return (
    <Link
      to={`/resources/${resource._id}`}
      className="group bg-white border border-slate-200 rounded-2xl p-5 shadow-xs hover:shadow-md hover:border-indigo-200 transition-all flex flex-col justify-between gap-4"
    >
      <div className="space-y-3">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5 flex-wrap">
            <span className="px-2 py-0.5 rounded-md text-[11px] font-semibold bg-sky-50 text-sky-700 capitalize">
              {resource.category}
            </span>
            <span className="px-2 py-0.5 rounded-md text-[11px] font-mono bg-slate-100 text-slate-700">
              {resource.course}
            </span>
          </div>

          {resource.accessLevel === 'plus' ? (
            <Badge variant="warning" size="sm" className="gap-1">
              <Lock className="w-3 h-3" />
              Plus
            </Badge>
          ) : (
            <Badge variant="success" size="sm">
              Free
            </Badge>
          )}
        </div>

        <div>
          <h3 className="font-bold text-slate-900 line-clamp-1 group-hover:text-indigo-600 transition-colors">
            {resource.title}
          </h3>
          <p className="text-xs text-slate-500 mt-0.5 line-clamp-1">
            {resource.subject}
            {resource.semester ? ` · ${resource.semester}` : ''}
          </p>
        </div>

        <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed">{resource.description}</p>
      </div>

      <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
        <div className="flex items-center gap-3">
          <span className="inline-flex items-center gap-1 font-medium text-slate-700">
            {resource.sourceType === 'pdf' ? (
              <FileText className="w-3.5 h-3.5 text-indigo-600" />
            ) : (
              <Link2 className="w-3.5 h-3.5 text-indigo-600" />
            )}
            {resource.sourceType.toUpperCase()}
          </span>
          <span className="inline-flex items-center gap-1">
            <Eye className="w-3.5 h-3.5 text-slate-400" />
            {resource.viewCount}
          </span>
          <span className="inline-flex items-center gap-1">
            <Download className="w-3.5 h-3.5 text-slate-400" />
            {resource.downloadCount}
          </span>
        </div>
        <ArrowRight className="w-4 h-4 text-indigo-600 group-hover:translate-x-0.5 transition-transform" />
      </div>
    </Link>
  );
};

