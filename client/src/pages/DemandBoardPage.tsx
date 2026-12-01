import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { PageWrapper } from '@/components/layout/PageWrapper';
import { demandApi } from '@/features/demands/services/demandApi';
import { DemandCard } from '@/features/demands/components/DemandCard';
import { DemandForm } from '@/features/demands/components/DemandForm';
import { Button, Modal } from '@/components/ui';
import { Pagination } from '@/components/common/Pagination';
import { MetaTags } from '@/components/common/MetaTags';
import { ErrorMessage } from '@/components/common/ErrorMessage';
import { useAuth } from '@/features/auth/hooks/AuthContext';
import { PlusCircle, Search, Clock, ShieldAlert, Sparkles } from 'lucide-react';
import { Link, useSearchParams } from 'react-router-dom';

const BRANCH_CHIPS = [
  { label: 'All Requests', code: '' },
  { label: 'CS / IT', code: 'CS' },
  { label: 'ECE', code: 'ECE' },
  { label: 'Electrical', code: 'EE' },
  { label: 'Mechanical', code: 'ME' },
  { label: 'Civil', code: 'CE' },
  { label: 'AI & Data', code: 'AI' },
];

export const DemandBoardPage: React.FC = () => {
  const { user, isAuthenticated } = useAuth();
  const queryClient = useQueryClient();
  const [searchParams] = useSearchParams();

  const [selectedBranch, setSelectedBranch] = useState('');
  const [courseSearch, setCourseSearch] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [isModalOpen, setIsModalOpen] = useState(() => searchParams.get('action') === 'create');

  const activeCourseCode = courseSearch.trim() || selectedBranch || undefined;

  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ['demands', currentPage, activeCourseCode],
    queryFn: () =>
      demandApi.getDemands({
        page: currentPage,
        limit: 12,
        courseCode: activeCourseCode,
      }),
  });

  const fulfillMutation = useMutation({
    mutationFn: (id: string) => demandApi.fulfillDemand(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['demands'] });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => demandApi.deleteDemand(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['demands'] });
    },
  });

  const demands = data?.data?.items || [];
  const pagination = data?.data?.pagination;

  return (
    <PageWrapper>
      <MetaTags
        title="Student Demand Board — Request Textbooks"
        description="Looking for a specific semester textbook? Post your book request on the campus demand board and let seniors or batchmates contact you directly."
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-8">
        {/* Header Banner */}
        <div className="bg-gradient-to-r from-amber-500 via-amber-600 to-orange-600 rounded-3xl p-6 sm:p-10 text-white shadow-lg relative overflow-hidden">
          <div className="max-w-2xl space-y-3 relative z-10">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-white/20 backdrop-blur-xs text-white">
              <Sparkles className="w-3.5 h-3.5 text-amber-200" />
              <span>Campus Book Request Board</span>
            </div>
            <h1 className="text-2xl sm:text-4xl font-extrabold tracking-tight">
              Can't Find Your Syllabus Book?
            </h1>
            <p className="text-amber-100 text-xs sm:text-sm leading-relaxed">
              Post what you need below. Seniors and batchmates who have the book sitting on their shelf will see your request and ping you directly on WhatsApp.
            </p>
            <div className="pt-2">
              <Button
                variant="secondary"
                size="md"
                onClick={() => setIsModalOpen(true)}
                leftIcon={<PlusCircle className="w-4 h-4 text-amber-600" />}
                className="bg-white hover:bg-amber-50 text-amber-900 border-none font-bold shadow-md"
              >
                Post a Book Request
              </Button>
            </div>
          </div>
        </div>

        {/* Search & Branch Filter Bar */}
        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs space-y-3">
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="search"
                aria-label="Search requests by course code"
                value={courseSearch}
                onChange={(e) => {
                  setCourseSearch(e.target.value);
                  setCurrentPage(1);
                }}
                placeholder="Search requests by course code (e.g., CS201, EC304)..."
                className="w-full text-xs sm:text-sm pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500"
              />
            </div>

            {/* Quick Branch Chips */}
            <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0">
              {BRANCH_CHIPS.map((chip) => {
                const isSelected = selectedBranch === chip.code && !courseSearch;
                return (
                  <button
                    key={chip.label}
                    type="button"
                    onClick={() => {
                      setSelectedBranch(chip.code);
                      setCourseSearch('');
                      setCurrentPage(1);
                    }}
                    className={`px-3 py-1.5 text-xs rounded-xl font-medium whitespace-nowrap transition-all ${
                      isSelected
                        ? 'bg-amber-500 text-white shadow-xs'
                        : 'bg-slate-100 text-slate-600 hover:bg-slate-200 hover:text-slate-900'
                    }`}
                  >
                    {chip.label}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {(fulfillMutation.isError || deleteMutation.isError) && (
          <ErrorMessage
            compact
            message="Could not update the book request. Please try again."
          />
        )}

        {/* Requests Feed Grid */}
        {isError ? (
          <ErrorMessage
            title="Could not load Demand Board"
            message="Unable to fetch open book requests right now."
            onRetry={() => refetch()}
            className="my-6"
          />
        ) : isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {[1, 2, 3, 4, 5, 6].map((idx) => (
              <div
                key={idx}
                className="bg-white border border-slate-200 rounded-2xl p-5 space-y-3 animate-pulse"
              >
                <div className="h-4 bg-slate-200 rounded-md w-24"></div>
                <div className="h-5 bg-slate-200 rounded-md w-3/4"></div>
                <div className="h-4 bg-slate-200 rounded-md w-1/2"></div>
                <div className="h-8 bg-slate-100 rounded-xl mt-4"></div>
              </div>
            ))}
          </div>
        ) : demands.length === 0 ? (
          <div className="text-center py-16 px-4 bg-white border border-slate-200 rounded-2xl shadow-xs space-y-4 max-w-md mx-auto my-6">
            <div className="w-14 h-14 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center mx-auto shadow-inner">
              <Clock className="w-7 h-7" />
            </div>
            <div className="space-y-1">
              <h3 className="text-base font-bold text-slate-900">
                {activeCourseCode ? 'No Requests for This Course' : 'No Open Requests Yet'}
              </h3>
              <p className="text-xs text-slate-500 max-w-xs mx-auto">
                Need a textbook for this semester? Be the first student to post a request on your campus board!
              </p>
            </div>
            <Button
              variant="primary"
              size="sm"
              onClick={() => setIsModalOpen(true)}
              leftIcon={<PlusCircle className="w-4 h-4" />}
            >
              Post a Request
            </Button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {demands.map((demand) => (
              <DemandCard
                key={demand.id || demand._id}
                demand={demand}
                onFulfill={(id) => fulfillMutation.mutate(id)}
                onDelete={(id) => deleteMutation.mutate(id)}
                isFulfilling={fulfillMutation.isPending}
                isDeleting={deleteMutation.isPending}
              />
            ))}
          </div>
        )}

        {/* Pagination */}
        {pagination && pagination.totalPages > 1 && (
          <Pagination
            page={pagination.page}
            totalPages={pagination.totalPages}
            totalItems={pagination.total}
            hasNext={pagination.hasNext}
            hasPrev={pagination.hasPrev}
            onPageChange={setCurrentPage}
            itemLabel="requests"
          />
        )}
      </div>

      {/* Post Demand Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title="Post a Book Request"
        maxWidth="lg"
      >
        {!isAuthenticated ? (
          <div className="text-center py-6 space-y-4">
            <div className="w-12 h-12 rounded-full bg-amber-50 text-amber-600 flex items-center justify-center mx-auto">
              <ShieldAlert className="w-6 h-6" />
            </div>
            <div className="space-y-1">
              <h3 className="font-bold text-slate-900 text-base">Campus Sign In Required</h3>
              <p className="text-xs text-slate-500 max-w-xs mx-auto">
                Sign in with your verified college email to post book requests and connect with batchmates.
              </p>
            </div>
            <div className="flex gap-2 justify-center pt-2">
              <Link to="/login" onClick={() => setIsModalOpen(false)}>
                <Button variant="primary">Sign In</Button>
              </Link>
              <Link to="/signup" onClick={() => setIsModalOpen(false)}>
                <Button variant="secondary">Create Account</Button>
              </Link>
            </div>
          </div>
        ) : !user?.isEmailVerified ? (
          <div className="text-center py-6 space-y-4">
            <div className="w-12 h-12 rounded-full bg-amber-50 text-amber-600 flex items-center justify-center mx-auto">
              <ShieldAlert className="w-6 h-6" />
            </div>
            <div className="space-y-1">
              <h3 className="font-bold text-slate-900 text-base">Verify Your Email</h3>
              <p className="text-xs text-slate-500 max-w-xs mx-auto">
                Please verify your college email address with the 6-digit OTP code before posting requests.
              </p>
            </div>
            <Link to="/verify-otp" state={{ email: user?.email }}>
              <Button variant="primary">Verify Email</Button>
            </Link>
          </div>
        ) : (
          <DemandForm
            onSuccess={() => {
              setIsModalOpen(false);
              queryClient.invalidateQueries({ queryKey: ['demands'] });
            }}
            onCancel={() => setIsModalOpen(false)}
          />
        )}
      </Modal>
    </PageWrapper>
  );
};
