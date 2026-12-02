import React, { useState } from 'react';
import { PageWrapper } from '@/components/layout/PageWrapper';
import { MetaTags } from '@/components/common/MetaTags';
import { ErrorMessage } from '@/components/common/ErrorMessage';
import { EmptyState } from '@/components/common/EmptyState';
import { Pagination } from '@/components/common/Pagination';
import { ResourceCard, SubmitResourceModal, useResources } from '@/features/resources';
import { useAuth } from '@/features/auth/hooks/AuthContext';
import { RESOURCE_CATEGORIES } from '@/types/resource.types';
import { Button } from '@/components/ui';
import { FileText, PlusCircle, Search, ShieldCheck } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export const ResourcesPage: React.FC = () => {
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();

  const [category, setCategory] = useState('');
  const [accessLevel, setAccessLevel] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [page, setPage] = useState(1);
  const [isSubmitOpen, setIsSubmitOpen] = useState(false);

  const { data, isLoading, isError, refetch } = useResources({
    page,
    limit: 12,
    category: category || undefined,
    accessLevel: accessLevel || undefined,
    q: searchTerm.trim() || undefined,
  });

  const resources = data?.data?.items || [];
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
        title="Academic Resource Library"
        description="Explore verified original notes, study guides, programming examples, and semester roadmaps shared ethically by students on your campus."
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-8">
        <div className="bg-gradient-to-r from-sky-600 via-indigo-600 to-indigo-700 rounded-3xl p-6 sm:p-10 text-white shadow-lg flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="max-w-2xl space-y-3">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-white/15 backdrop-blur-xs">
              <ShieldCheck className="w-3.5 h-3.5 text-sky-200" />
              <span>Copyright-Screened &amp; Campus-Moderated Repository</span>
            </div>
            <h1 className="text-2xl sm:text-4xl font-black tracking-tight">
              Academic Resource Library
            </h1>
            <p className="text-sky-100 text-xs sm:text-sm leading-relaxed">
              Access student-authored notes, study guides, practice sets, and roadmaps. Zero
              pirated scans or confidential exam leaks—every upload goes through attribution and
              moderation checks.
            </p>
          </div>

          <Button
            variant="white"
            onClick={handleOpenSubmit}
            className="bg-white !text-indigo-900 hover:bg-indigo-50 font-bold shrink-0"
            leftIcon={<PlusCircle className="w-4 h-4 text-indigo-600" />}
          >
            Submit Resource
          </Button>
        </div>

        {/* Search & Filters */}
        <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-xs space-y-3">
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                id="resources-search-input"
                name="resourcesSearch"
                type="search"
                aria-label="Search resources by title, subject, or course code"
                value={searchTerm}
                onChange={(e) => {
                  setSearchTerm(e.target.value);
                  setPage(1);
                }}
                placeholder="Search by title, subject, or course code (e.g. CS301)..."
                className="w-full text-xs sm:text-sm pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
            <select
              id="resources-access-filter"
              name="accessLevel"
              aria-label="Filter by access level"
              value={accessLevel}
              onChange={(e) => {
                setAccessLevel(e.target.value);
                setPage(1);
              }}
              className="px-3 py-2 rounded-xl border border-slate-200 bg-white text-xs font-semibold text-slate-700"
            >
              <option value="">All Access Levels</option>
              <option value="free">Campus Free</option>
              <option value="plus">Campus Plus</option>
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
              All Categories
            </button>
            {RESOURCE_CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => {
                  setCategory(cat);
                  setPage(1);
                }}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap capitalize ${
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

        {/* Feed */}
        {isError ? (
          <ErrorMessage
            title="Could not load resources"
            message="Unable to fetch approved study resources for your campus."
            onRetry={() => refetch()}
          />
        ) : isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <div key={i} className="h-48 bg-white border border-slate-200 rounded-2xl animate-pulse" />
            ))}
          </div>
        ) : resources.length === 0 ? (
          <EmptyState
            icon={<FileText className="w-7 h-7" />}
            title="No Approved Study Resources Yet"
            description="Submit original notes, guides, or authorized practice links to help classmates prepare."
            action={{ label: 'Submit First Resource', onClick: handleOpenSubmit }}
          />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {resources.map((res) => (
              <ResourceCard key={res._id} resource={res} />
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
            itemLabel="resources"
          />
        )}
      </div>

      <SubmitResourceModal isOpen={isSubmitOpen} onClose={() => setIsSubmitOpen(false)} />
    </PageWrapper>
  );
};

