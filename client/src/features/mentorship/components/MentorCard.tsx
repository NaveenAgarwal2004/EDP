import React from 'react';
import { Link } from 'react-router-dom';
import type { MentorProfile } from '@/types/mentorship.types';
import { Badge } from '@/components/ui';
import { Clock, Star, GraduationCap, ArrowRight } from 'lucide-react';

export const MentorCard: React.FC<{ mentor: MentorProfile }> = ({ mentor }) => {
  return (
    <Link
      to={`/mentors/${mentor._id}`}
      className="group bg-white border border-slate-200 rounded-2xl p-5 shadow-xs hover:shadow-md hover:border-indigo-200 transition-all flex flex-col justify-between gap-4"
    >
      <div className="space-y-3">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-11 h-11 rounded-xl bg-emerald-600 text-white font-bold text-lg flex items-center justify-center shrink-0">
              {mentor.user?.name?.charAt(0).toUpperCase() || 'M'}
            </div>
            <div className="min-w-0">
              <h3 className="font-bold text-slate-900 truncate group-hover:text-indigo-600 transition-colors">
                {mentor.user?.name || 'Campus Mentor'}
              </h3>
              <p className="text-xs text-slate-500 truncate">
                {[mentor.user?.course, mentor.user?.semester].filter(Boolean).join(' · ') ||
                  mentor.campus}
              </p>
            </div>
          </div>

          <Badge variant="success" size="sm" className="shrink-0">
            Free Pilot
          </Badge>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {mentor.categories.slice(0, 3).map((cat) => (
            <span
              key={cat}
              className="px-2 py-0.5 rounded-md text-[11px] font-semibold bg-indigo-50 text-indigo-700 capitalize"
            >
              {cat}
            </span>
          ))}
        </div>

        <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed">{mentor.bio}</p>

        {mentor.expertise.length > 0 && (
          <div className="flex flex-wrap gap-1">
            {mentor.expertise.slice(0, 4).map((skill) => (
              <span
                key={skill}
                className="px-2 py-0.5 rounded-full text-[11px] bg-slate-100 text-slate-700"
              >
                {skill}
              </span>
            ))}
          </div>
        )}
      </div>

      <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
        <div className="flex items-center gap-3">
          <span className="inline-flex items-center gap-1">
            <Clock className="w-3.5 h-3.5 text-slate-400" />
            {mentor.sessionDurationMinutes} min
          </span>
          <span className="inline-flex items-center gap-1">
            <GraduationCap className="w-3.5 h-3.5 text-slate-400" />
            {mentor.completedSessions} sessions
          </span>
          {mentor.reviewCount > 0 && (
            <span className="inline-flex items-center gap-1 font-semibold text-amber-600">
              <Star className="w-3.5 h-3.5 fill-amber-500 text-amber-500" />
              {mentor.averageRating.toFixed(1)} ({mentor.reviewCount})
            </span>
          )}
        </div>
        <ArrowRight className="w-4 h-4 text-indigo-600 group-hover:translate-x-0.5 transition-transform" />
      </div>
    </Link>
  );
};

