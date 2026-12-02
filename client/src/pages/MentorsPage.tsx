import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { PageWrapper } from '@/components/layout/PageWrapper';
import { MetaTags } from '@/components/common/MetaTags';
import { ErrorMessage } from '@/components/common/ErrorMessage';
import { EmptyState } from '@/components/common/EmptyState';
import { Pagination } from '@/components/common/Pagination';
import { MentorCard, useMentors } from '@/features/mentorship';
import { MENTORSHIP_CATEGORIES } from '@/types/mentorship.types';
import { Button } from '@/components/ui';
import { GraduationCap, Search, PlusCircle, ShieldCheck } from 'lucide-react';

export const MentorsPage: React.FC = () => {
  const [category, setCategory] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [page, setPage] = useState(1);

  const { data, isLoading, isError, refetch } = useMentors({
    page,
    limit: 12,
    category: category || undefined,
    q: searchTerm.trim() || undefined,
  });

  const mentors = data?.data?.items || [];
  const pagination = data?.data?.pagination;

  return (
    <PageWrapper>
      <MetaTags
        title="Senior-Junior Mentorship Hub"
        description="Discover approved senior mentors on your campus for academic guidance, coding skills, exam strategy, and project advice."
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-8">
        {/* Hero Banner */}
        <div className="bg-gradient-to-r from-indigo-600 via-indigo-700 to-emerald-700 rounded-3xl p-6 sm:p-10 text-white shadow-lg flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="max-w-2xl space-y-3">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-white/15 backdrop-blur-xs">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-200" />
              <span>Admin-Approved Campus Seniors · Free Pilot Program</span>
            </div>
            <h1 className="text-2xl sm:text-4xl font-black tracking-tight">
              Senior-Junior Mentorship Hub
            </h1>
            <p className="text-indigo-100 text-xs sm:text-sm leading-relaxed">
              Learn from verified seniors who have already cleared your semester courses, projects,
              and placement rounds. Request a 1-on-1 campus session for free during the pilot.
            </p>
          </div>

          <div className="flex flex-wrap gap-2.5 shrink-0">
            <Link to="/mentors/apply">
              <Button
                variant="white"
                className="bg-white !text-indigo-900 hover:bg-indigo-50 font-bold"
                leftIcon={<PlusCircle className="w-4 h-4 text-indigo-600" />}
              >
                Become a Mentor
              </Button>
            </Link>
            <Link to="/dashboard">
              <Button
                variant="ghost"
                className="bg-white/15 hover:bg-white/25 !text-white border border-white/25"
              >
                My Sessions
              </Button>
            </Link>
          </div>
        </div>

        {/* Search & Category Filter */}
        <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-xs space-y-3">
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              id="mentors-search-input"
              name="mentorsSearch"
              type="search"
              aria-label="Search mentors by skill, subject, or topic"
              value={searchTerm}
              onChange={(e) => {
                setSearchTerm(e.target.value);
                setPage(1);
              }}
              placeholder="Search by expertise, course code (CS301), or topic..."
              className="w-full text-xs sm:text-sm pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          <div className="flex flex-wrap items-center gap-1.5 pb-1">
            <button
              type="button"
              onClick={() => {
                setCategory('');
                setPage(1);
              }}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-colors ${
                category === ''
                  ? 'bg-indigo-600 text-white'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              All Categories
            </button>
            {MENTORSHIP_CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => {
                  setCategory(cat);
                  setPage(1);
                }}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap capitalize transition-colors ${
                  category === cat
                    ? 'bg-indigo-600 text-white'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {/* Mentor Directory */}
        {isError ? (
          <ErrorMessage
            title="Could not load mentors"
            message="Please retry fetching verified mentors for your campus."
            onRetry={() => refetch()}
          />
        ) : isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <div
                key={i}
                className="h-52 bg-white border border-slate-200 rounded-2xl animate-pulse"
              />
            ))}
          </div>
        ) : mentors.length === 0 ? (
          <EmptyState
            icon={<GraduationCap className="w-7 h-7" />}
            title="No Approved Mentors Matching Filters Yet"
            description="Seniors from your campus can apply to mentor juniors. Applications go live right after campus admin verification."
            action={{ label: 'Apply to Mentor Juniors', href: '/mentors/apply' }}
          />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {mentors.map((mentor) => (
              <MentorCard key={mentor._id} mentor={mentor} />
            ))}
          </div>
        )}

        {pagination && pagination.totalPages > 1 && (
          <Pagination
            page={pagination.page}
            totalPages={pagination.totalPages}
            totalItems={pagination.total}
            hasNext={pagination.hasNext}
            hasPrev={pagination.hasPrev}
            onPageChange={setPage}
            itemLabel="mentors"
          />
        )}
      </div>
    </PageWrapper>
  );
};

