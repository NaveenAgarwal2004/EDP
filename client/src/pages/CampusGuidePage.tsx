import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { PageWrapper } from '@/components/layout/PageWrapper';
import { MetaTags } from '@/components/common/MetaTags';
import { ErrorMessage } from '@/components/common/ErrorMessage';
import { EmptyState } from '@/components/common/EmptyState';
import { Pagination } from '@/components/common/Pagination';
import {
  GuideCard,
  SubmitGuideModal,
  useCampusGuides,
} from '@/features/campus-guide';
import { useAuth } from '@/features/auth/hooks/AuthContext';
import { CAMPUS_GUIDE_CATEGORIES } from '@/types/campusGuide.types';
import { Button } from '@/components/ui';
import { Compass, PlusCircle, Search, ShieldCheck } from 'lucide-react';

export const CampusGuidePage: React.FC = () => {
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();

  const [category, setCategory] = useState('');
  const [guidanceType, setGuidanceType] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [page, setPage] = useState(1);
  const [isSubmitOpen, setIsSubmitOpen] = useState(false);

  const { data, isLoading, isError, refetch } = useCampusGuides({
    page,
    limit: 12,
    category: category || undefined,
    guidanceType: guidanceType || undefined,
    q: searchTerm.trim() || undefined,
  });

  const articles = data?.data?.items || [];
  const pagination = data?.data?.pagination;

  const handleOpenSubmit = () => {
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }
    setIsSubmitOpen(true);
  };

  return (
    <PageWrapper>
      <MetaTags
        title="Campus Guide — Student Advice & Official Policies"
        description="University-specific orientation, semester prep, clubs, facilities, and placement guides clearly separating student advice from official policy."
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-8">
        <div className="bg-gradient-to-r from-violet-600 via-indigo-600 to-indigo-700 rounded-3xl p-6 sm:p-10 text-white shadow-lg flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="max-w-2xl space-y-3">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-white/15 backdrop-blur-xs">
              <ShieldCheck className="w-3.5 h-3.5 text-violet-200" />
              <span>Explicitly Labels Student Advice vs. Official University Policy</span>
            </div>
            <h1 className="text-2xl sm:text-4xl font-black tracking-tight">Campus Guide</h1>
            <p className="text-violet-100 text-xs sm:text-sm leading-relaxed">
              Practical orientation, labs, clubs, semester strategies, and FAQ entries tailored to
              your campus—moderated for clarity and sourced responsibly.
            </p>
          </div>

          <Button
            variant="white"
            onClick={handleOpenSubmit}
            className="bg-white !text-indigo-900 hover:bg-indigo-50 font-bold shrink-0"
            leftIcon={<PlusCircle className="w-4 h-4 text-indigo-600" />}
          >
            Share Senior Advice
          </Button>
        </div>

        {/* Search & Filters */}
        <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-xs space-y-3">
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                id="campus-guide-search"
                name="campusGuideSearch"
                type="search"
                aria-label="Search campus guides"
                value={searchTerm}
                onChange={(e) => {
                  setSearchTerm(e.target.value);
                  setPage(1);
                }}
                placeholder="Search orientation, hostel rules, placements, facilities..."
                className="w-full text-xs sm:text-sm pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>

            <select
              id="campus-guide-type-filter"
              name="guidanceType"
              aria-label="Filter by guidance type"
              value={guidanceType}
              onChange={(e) => {
                setGuidanceType(e.target.value);
                setPage(1);
              }}
              className="px-3 py-2 rounded-xl border border-slate-200 bg-white text-xs font-semibold text-slate-700"
            >
              <option value="">All Guidance Types</option>
              <option value="official_policy">Official University Policy</option>
              <option value="student_advice">Student Advice</option>
            </select>
          </div>

          <div className="flex flex-wrap items-center gap-1.5 pb-1">
            <button
              type="button"
              onClick={() => {
                setCategory('');
                setPage(1);
              }}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap ${
                category === ''
                  ? 'bg-indigo-600 text-white'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              All Topics
            </button>
            {CAMPUS_GUIDE_CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => {
                  setCategory(cat);
                  setPage(1);
                }}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap ${
                  category === cat
                    ? 'bg-indigo-600 text-white'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {cat === 'faqs'
                  ? 'FAQs'
                  : cat.replace(/\b\w/g, (c) => c.toUpperCase())}
              </button>
            ))}
          </div>
        </div>

        {/* Articles Grid */}
        {isError ? (
          <ErrorMessage
            title="Could not load Campus Guide"
            message="Please retry fetching campus guides."
            onRetry={() => refetch()}
          />
        ) : isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <div key={i} className="h-44 bg-white border border-slate-200 rounded-2xl animate-pulse" />
            ))}
          </div>
        ) : articles.length === 0 ? (
          <EmptyState
            icon={<Compass className="w-7 h-7" />}
            title="No Approved Campus Guides Yet"
            description="Seniors can contribute orientation insights, semester prep strategies, and facility tips for moderation review."
            action={{ label: 'Contribute First Guide', onClick: handleOpenSubmit }}
          />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {articles.map((article) => (
              <GuideCard key={article._id} article={article} />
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
            itemLabel="guides"
          />
        )}
      </div>

      <SubmitGuideModal isOpen={isSubmitOpen} onClose={() => setIsSubmitOpen(false)} />
    </PageWrapper>
  );
};

