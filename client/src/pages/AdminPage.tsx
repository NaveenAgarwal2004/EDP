import React, { useState } from 'react';
import { PageWrapper } from '@/components/layout/PageWrapper';
import { MetaTags } from '@/components/common/MetaTags';
import { Pagination } from '@/components/common/Pagination';
import { ErrorMessage } from '@/components/common/ErrorMessage';
import {
  useAdminUsers,
  useAdminListings,
  useAdminDemands,
  useAdminReports,
  useToggleUserActive,
  useToggleUserVerified,
  useAdminDeleteListing,
  useResolveReport,
  useAdminAnalytics,
  useAdminAuditLogs,
  AdminUsersTable,
  AdminListingsTable,
  AdminReportsTable,
  AdminDemandsTable,
} from '@/features/admin';
import {
  useAdminRentals,
  useAdminResolveRentalDispute,
  RentalStatusBadge,
} from '@/features/rentals';
import {
  useAdminMentors,
  useAdminReviewMentor,
  useAdminSessions,
  useAdminResolveSession,
  SessionStatusBadge,
} from '@/features/mentorship';
import {
  useAdminResources,
  useAdminReviewResource,
  useAdminResourceReports,
  useAdminResolveResourceReport,
} from '@/features/resources';
import {
  useAdminGuides,
  useAdminReviewGuide,
  useAdminGuideCorrections,
  useAdminResolveGuideCorrection,
  GuidanceTypeBadge,
} from '@/features/campus-guide';
import {
  useAdminSubscriptions,
  useAdminGrantPilot,
  useAdminRevokePilot,
} from '@/features/subscriptions';
import { useDebounce } from '@/hooks/useDebounce';
import { Button, Input } from '@/components/ui';
import { Spinner } from '@/components/ui/Spinner';
import {
  Users,
  BookOpen,
  Bookmark,
  ShieldAlert,
  Search,
  RefreshCw,
  ShieldCheck,
  CheckCircle2,
  AlertTriangle,
  GraduationCap,
  FileText,
  Compass,
  Crown,
  BarChart3,
} from 'lucide-react';
import { CAMPUSES } from '@/utils/constants';

type AdminTab =
  | 'users'
  | 'listings'
  | 'demands'
  | 'reports'
  | 'rentals'
  | 'mentors'
  | 'resources'
  | 'campus-guide'
  | 'subscriptions'
  | 'analytics';

export const AdminPage: React.FC = () => {
  const [activeTab, setActiveTab] = useState<AdminTab>('reports');
  const [searchTerm, setSearchTerm] = useState('');
  const debouncedSearch = useDebounce(searchTerm, 400);
  const [campusFilter, setCampusFilter] = useState('');
  const [page, setPage] = useState(1);
  const [actionMessage, setActionMessage] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);
  const [grantEmail, setGrantEmail] = useState('');
  const [grantDurationDays, setGrantDurationDays] = useState(30);
  const [grantCredits, setGrantCredits] = useState(2);
  const [grantReason, setGrantReason] = useState('');

  const queryParams = {
    page,
    limit: 15,
    q: debouncedSearch || undefined,
    campus: campusFilter || undefined,
  };

  const reportsQuery = useAdminReports(activeTab === 'reports' ? queryParams : { page: 1, limit: 15 });
  const listingsQuery = useAdminListings(activeTab === 'listings' ? queryParams : undefined);
  const demandsQuery = useAdminDemands(activeTab === 'demands' ? queryParams : undefined);
  const usersQuery = useAdminUsers(activeTab === 'users' ? queryParams : undefined);
  const rentalsQuery = useAdminRentals(activeTab === 'rentals', {
    campus: campusFilter || undefined,
  });
  const mentorsQuery = useAdminMentors(activeTab === 'mentors', {
    campus: campusFilter || undefined,
  });
  const adminSessionsQuery = useAdminSessions(activeTab === 'mentors', {
    campus: campusFilter || undefined,
  });
  const adminResourcesQuery = useAdminResources(activeTab === 'resources', {
    campus: campusFilter || undefined,
  });
  const resourceReportsQuery = useAdminResourceReports(activeTab === 'resources');
  const adminGuidesQuery = useAdminGuides(activeTab === 'campus-guide', {
    campus: campusFilter || undefined,
  });
  const guideCorrectionsQuery = useAdminGuideCorrections(activeTab === 'campus-guide');
  const subscriptionsQuery = useAdminSubscriptions(activeTab === 'subscriptions', {
    campus: campusFilter || undefined,
  });
  const analyticsQuery = useAdminAnalytics(
    activeTab === 'analytics',
    campusFilter || undefined
  );
  const auditLogsQuery = useAdminAuditLogs(activeTab === 'analytics', {
    campus: campusFilter || undefined,
    page,
    limit: 25,
  });

  const toggleActiveMutation = useToggleUserActive();
  const toggleVerifiedMutation = useToggleUserVerified();
  const deleteListingMutation = useAdminDeleteListing();
  const resolveReportMutation = useResolveReport();
  const resolveRentalMutation = useAdminResolveRentalDispute();
  const reviewMentorMutation = useAdminReviewMentor();
  const resolveSessionMutation = useAdminResolveSession();
  const reviewResourceMutation = useAdminReviewResource();
  const resolveResourceReportMutation = useAdminResolveResourceReport();
  const reviewGuideMutation = useAdminReviewGuide();
  const resolveGuideCorrectionMutation = useAdminResolveGuideCorrection();
  const grantPilotMutation = useAdminGrantPilot();
  const revokePilotMutation = useAdminRevokePilot();

  const showNotification = (type: 'success' | 'error', text: string) => {
    setActionMessage({ type, text });
    setTimeout(() => {
      setActionMessage(null);
    }, 4000);
  };

  const handleTabChange = (tab: AdminTab) => {
    setActiveTab(tab);
    setPage(1);
    setSearchTerm('');
  };

  const paginatedQuery =
    activeTab === 'reports'
      ? reportsQuery
      : activeTab === 'listings'
      ? listingsQuery
      : activeTab === 'demands'
      ? demandsQuery
      : usersQuery;

  const isLoading =
    activeTab === 'rentals'
      ? rentalsQuery.isLoading || rentalsQuery.isFetching
      : activeTab === 'mentors'
      ? mentorsQuery.isLoading || adminSessionsQuery.isLoading
      : activeTab === 'resources'
      ? adminResourcesQuery.isLoading || resourceReportsQuery.isLoading
      : activeTab === 'campus-guide'
      ? adminGuidesQuery.isLoading || guideCorrectionsQuery.isLoading
      : activeTab === 'subscriptions'
      ? subscriptionsQuery.isLoading || subscriptionsQuery.isFetching
      : activeTab === 'analytics'
      ? analyticsQuery.isLoading || auditLogsQuery.isLoading
      : paginatedQuery.isLoading || paginatedQuery.isFetching;
  const pagination =
    activeTab === 'rentals' ||
    activeTab === 'mentors' ||
    activeTab === 'resources' ||
    activeTab === 'campus-guide' ||
    activeTab === 'subscriptions'
      ? undefined
      : activeTab === 'analytics'
      ? auditLogsQuery.data?.data?.pagination
      : paginatedQuery.data?.data?.pagination;
  const totalPages = pagination?.totalPages || 1;
  const totalItems =
    activeTab === 'rentals'
      ? rentalsQuery.data?.data?.length || 0
      : activeTab === 'mentors'
      ? mentorsQuery.data?.data?.length || 0
      : activeTab === 'resources'
      ? adminResourcesQuery.data?.data?.length || 0
      : activeTab === 'campus-guide'
      ? adminGuidesQuery.data?.data?.length || 0
      : activeTab === 'subscriptions'
      ? subscriptionsQuery.data?.data?.memberships?.length || 0
      : pagination?.total || 0;

  const reports = reportsQuery.data?.data?.items || [];
  const listings = listingsQuery.data?.data?.items || [];
  const demands = demandsQuery.data?.data?.items || [];
  const users = usersQuery.data?.data?.items || [];
  const rentals = rentalsQuery.data?.data || [];
  const mentorsList = mentorsQuery.data?.data || [];
  const adminSessions = adminSessionsQuery.data?.data || [];
  const adminResources = adminResourcesQuery.data?.data || [];
  const resourceReports = resourceReportsQuery.data?.data || [];
  const adminGuides = adminGuidesQuery.data?.data || [];
  const guideCorrections = guideCorrectionsQuery.data?.data || [];
  const pilotMemberships = subscriptionsQuery.data?.data?.memberships || [];
  const pilotAuditLogs = subscriptionsQuery.data?.data?.auditLogs || [];
  const campusAnalytics = analyticsQuery.data?.data;
  const auditLogEntries = auditLogsQuery.data?.data?.items || [];

  const pendingReportsCount = reports.filter((r) => r.status === 'pending').length;

  const handleToggleUserActive = async (id: string) => {
    try {
      const res = await toggleActiveMutation.mutateAsync(id);
      showNotification(
        'success',
        `User account ${res.data.isActive ? 'reactivated' : 'suspended'} successfully.`
      );
    } catch {
      showNotification('error', 'Could not update user status.');
    }
  };

  const handleToggleUserVerify = async (id: string) => {
    try {
      const res = await toggleVerifiedMutation.mutateAsync(id);
      showNotification(
        'success',
        `User email ${res.data.isEmailVerified ? 'verified' : 'unverified'} successfully.`
      );
    } catch {
      showNotification('error', 'Could not update user verification status.');
    }
  };

  const handleDeleteListing = async (id: string, hard = false) => {
    const confirmText = hard
      ? 'Permanently delete this listing? This cannot be undone.'
      : 'Remove this listing from public display?';
    if (!window.confirm(confirmText)) return;

    try {
      await deleteListingMutation.mutateAsync({ id, hard });
      showNotification('success', 'Listing removed from marketplace.');
    } catch {
      showNotification('error', 'Failed to remove listing.');
    }
  };

  const handleResolveReport = async (id: string, status: 'resolved' | 'dismissed') => {
    try {
      await resolveReportMutation.mutateAsync({ id, status });
      showNotification('success', `Report marked as ${status}.`);
    } catch {
      showNotification('error', 'Failed to update report status.');
    }
  };

  return (
    <PageWrapper>
      <MetaTags title="Campus Admin Console" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Admin Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-slate-200">
          <div>
            <div className="flex items-center gap-2.5">
              <span className="p-2 bg-indigo-600 text-white rounded-xl shadow-xs">
                <ShieldCheck className="w-5 h-5" />
              </span>
              <div>
                <h1 className="text-2xl font-black text-slate-900 tracking-tight">
                  Campus Admin Console
                </h1>
                <p className="text-xs text-slate-500">
                  Moderation, content review, and user management for CampusBookExchange
                </p>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              Live Mode
            </span>
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                if (activeTab === 'rentals') {
                  rentalsQuery.refetch();
                } else if (activeTab === 'mentors') {
                  mentorsQuery.refetch();
                  adminSessionsQuery.refetch();
                } else if (activeTab === 'resources') {
                  adminResourcesQuery.refetch();
                  resourceReportsQuery.refetch();
                } else if (activeTab === 'campus-guide') {
                  adminGuidesQuery.refetch();
                  guideCorrectionsQuery.refetch();
                } else if (activeTab === 'subscriptions') {
                  subscriptionsQuery.refetch();
                } else if (activeTab === 'analytics') {
                  analyticsQuery.refetch();
                  auditLogsQuery.refetch();
                } else {
                  paginatedQuery.refetch();
                }
              }}
              disabled={isLoading}
              className="text-xs text-slate-600"
            >
              <RefreshCw className={`w-3.5 h-3.5 mr-1.5 ${isLoading ? 'animate-spin' : ''}`} />
              Refresh
            </Button>
          </div>
        </div>

        {/* Feedback message banner */}
        {actionMessage && (
          <div
            className={`mt-4 p-3.5 rounded-xl border flex items-center justify-between text-xs font-medium ${
              actionMessage.type === 'success'
                ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                : 'bg-rose-50 border-rose-200 text-rose-800'
            }`}
          >
            <div className="flex items-center gap-2">
              {actionMessage.type === 'success' ? (
                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
              ) : (
                <AlertTriangle className="w-4 h-4 text-rose-600" />
              )}
              <span>{actionMessage.text}</span>
            </div>
            <button
              type="button"
              onClick={() => setActionMessage(null)}
              className="text-slate-400 hover:text-slate-600 text-xs"
            >
              ✕
            </button>
          </div>
        )}

        {/* Navigation Tabs */}
        <div className="mt-6 flex flex-wrap gap-2 border-b border-slate-200 pb-2">
          <button
            type="button"
            onClick={() => handleTabChange('reports')}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition-all ${
              activeTab === 'reports'
                ? 'bg-indigo-600 text-white shadow-sm'
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            <ShieldAlert className="w-4 h-4" />
            Moderation Reports
            {pendingReportsCount > 0 && (
              <span className="ml-1 px-1.5 py-0.5 rounded-full text-[10px] bg-rose-500 text-white font-extrabold">
                {pendingReportsCount}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={() => handleTabChange('listings')}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition-all ${
              activeTab === 'listings'
                ? 'bg-indigo-600 text-white shadow-sm'
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            <BookOpen className="w-4 h-4" />
            Book Listings
          </button>

          <button
            type="button"
            onClick={() => handleTabChange('demands')}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition-all ${
              activeTab === 'demands'
                ? 'bg-indigo-600 text-white shadow-sm'
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            <Bookmark className="w-4 h-4" />
            Student Requests
          </button>

          <button
            type="button"
            onClick={() => handleTabChange('users')}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition-all ${
              activeTab === 'users'
                ? 'bg-indigo-600 text-white shadow-sm'
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            <Users className="w-4 h-4" />
            User Accounts
          </button>

          <button
            type="button"
            onClick={() => handleTabChange('rentals')}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition-all ${
              activeTab === 'rentals'
                ? 'bg-indigo-600 text-white shadow-sm'
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            <ShieldAlert className="w-4 h-4" />
            Rental Disputes
          </button>

          <button
            type="button"
            onClick={() => handleTabChange('mentors')}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition-all ${
              activeTab === 'mentors'
                ? 'bg-indigo-600 text-white shadow-sm'
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            <GraduationCap className="w-4 h-4" />
            Mentors &amp; Sessions
          </button>

          <button
            type="button"
            onClick={() => handleTabChange('resources')}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition-all ${
              activeTab === 'resources'
                ? 'bg-indigo-600 text-white shadow-sm'
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            <FileText className="w-4 h-4" />
            Resources &amp; Copyright
          </button>

          <button
            type="button"
            onClick={() => handleTabChange('campus-guide')}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition-all ${
              activeTab === 'campus-guide'
                ? 'bg-indigo-600 text-white shadow-sm'
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            <Compass className="w-4 h-4" />
            Campus Guide
          </button>

          <button
            type="button"
            onClick={() => handleTabChange('subscriptions')}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition-all ${
              activeTab === 'subscriptions'
                ? 'bg-indigo-600 text-white shadow-sm'
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            <Crown className="w-4 h-4" />
            Campus Plus Pilot
          </button>

          <button
            type="button"
            onClick={() => handleTabChange('analytics')}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition-all ${
              activeTab === 'analytics'
                ? 'bg-indigo-600 text-white shadow-sm'
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            <BarChart3 className="w-4 h-4" />
            Analytics &amp; Audit
          </button>
        </div>

        {/* Filters & Search Toolbar */}
        <div className="my-6 flex flex-col sm:flex-row items-center justify-between gap-3 bg-slate-50/70 p-3.5 rounded-2xl border border-slate-200">
          <div className="relative w-full sm:w-80">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <Input
              type="text"
              placeholder={`Search ${activeTab}...`}
              value={searchTerm}
              onChange={(e) => {
                setSearchTerm(e.target.value);
                setPage(1);
              }}
              className="pl-9 h-9 text-xs bg-white border-slate-200 w-full"
            />
          </div>

          <div className="flex items-center gap-2 w-full sm:w-auto justify-end">
            <select
              value={campusFilter}
              onChange={(e) => {
                setCampusFilter(e.target.value);
                setPage(1);
              }}
              className="h-9 px-3 rounded-lg text-xs font-medium bg-white border border-slate-200 text-slate-700 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            >
              <option value="">All Campuses</option>
              {CAMPUSES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>

            <span className="text-xs text-slate-500 hidden sm:inline">
              Total: <strong>{totalItems}</strong>
            </span>
          </div>
        </div>

        {/* Tab Content */}
        {(activeTab === 'rentals'
          ? rentalsQuery.isError
          : activeTab === 'mentors'
          ? mentorsQuery.isError || adminSessionsQuery.isError
          : activeTab === 'resources'
          ? adminResourcesQuery.isError || resourceReportsQuery.isError
          : activeTab === 'campus-guide'
          ? adminGuidesQuery.isError || guideCorrectionsQuery.isError
          : activeTab === 'subscriptions'
          ? subscriptionsQuery.isError
          : activeTab === 'analytics'
          ? analyticsQuery.isError || auditLogsQuery.isError
          : paginatedQuery.isError) ? (
          <ErrorMessage
            message="Failed to load administrative records from server."
            onRetry={() => {
              if (activeTab === 'rentals') {
                rentalsQuery.refetch();
              } else if (activeTab === 'mentors') {
                mentorsQuery.refetch();
                adminSessionsQuery.refetch();
              } else if (activeTab === 'resources') {
                adminResourcesQuery.refetch();
                resourceReportsQuery.refetch();
              } else if (activeTab === 'campus-guide') {
                adminGuidesQuery.refetch();
                guideCorrectionsQuery.refetch();
              } else if (activeTab === 'subscriptions') {
                subscriptionsQuery.refetch();
              } else if (activeTab === 'analytics') {
                analyticsQuery.refetch();
                auditLogsQuery.refetch();
              } else {
                paginatedQuery.refetch();
              }
            }}
          />
        ) : isLoading ? (
          <div className="py-24 flex flex-col items-center justify-center text-slate-400">
            <Spinner size="lg" />
            <p className="mt-3 text-xs font-medium">Fetching administrative records...</p>
          </div>
        ) : (
          <div>
            {activeTab === 'reports' && (
              <AdminReportsTable
                reports={reports}
                onResolveReport={handleResolveReport}
                isResolving={resolveReportMutation.isPending}
              />
            )}

            {activeTab === 'listings' && (
              <AdminListingsTable
                listings={listings}
                onDeleteListing={handleDeleteListing}
                isDeleting={deleteListingMutation.isPending}
              />
            )}

            {activeTab === 'demands' && <AdminDemandsTable demands={demands} />}

            {activeTab === 'users' && (
              <AdminUsersTable
                users={users}
                onToggleActive={handleToggleUserActive}
                onToggleVerify={handleToggleUserVerify}
                isTogglingActive={toggleActiveMutation.isPending}
                isTogglingVerify={toggleVerifiedMutation.isPending}
              />
            )}

            {activeTab === 'rentals' && (
              <div className="space-y-3">
                {rentals.length === 0 ? (
                  <div className="p-8 bg-white border border-slate-200 rounded-2xl text-center text-xs text-slate-500">
                    No rental records or disputes matching this filter.
                  </div>
                ) : (
                  rentals.map((rental) => (
                    <div
                      key={rental._id}
                      className="bg-white border border-slate-200 rounded-2xl p-4 flex flex-col md:flex-row md:items-center justify-between gap-4"
                    >
                      <div className="space-y-1 text-xs">
                        <div className="flex items-center gap-2">
                          <RentalStatusBadge status={rental.status} />
                          <span className="font-semibold text-slate-600">{rental.campus}</span>
                        </div>
                        <div className="font-bold text-sm text-slate-900">
                          {rental.listing?.title || 'Rental Book'}
                        </div>
                        <div className="text-slate-500">
                          Owner: {rental.owner?.name} · Borrower: {rental.borrower?.name} ·{' '}
                          {new Date(rental.startDate).toLocaleDateString('en-IN')} –{' '}
                          {new Date(rental.endDate).toLocaleDateString('en-IN')}
                        </div>
                        {rental.damageReport?.description && (
                          <div className="text-rose-700 font-medium">
                            Dispute note: {rental.damageReport.description}
                          </div>
                        )}
                      </div>
                      {rental.status === 'disputed' && (
                        <div className="flex flex-wrap gap-2 shrink-0">
                          <Button
                            size="sm"
                            variant="primary"
                            isLoading={resolveRentalMutation.isPending}
                            onClick={async () => {
                              try {
                                await resolveRentalMutation.mutateAsync({
                                  id: rental._id,
                                  outcome: 'resolved_completed',
                                  notes: 'Resolved by campus admin as completed',
                                });
                                showNotification('success', 'Rental dispute resolved as completed.');
                              } catch {
                                showNotification('error', 'Failed to resolve rental dispute.');
                              }
                            }}
                          >
                            Resolve Completed
                          </Button>
                          <Button
                            size="sm"
                            variant="danger"
                            isLoading={resolveRentalMutation.isPending}
                            onClick={async () => {
                              try {
                                await resolveRentalMutation.mutateAsync({
                                  id: rental._id,
                                  outcome: 'resolved_cancelled',
                                  notes: 'Resolved by campus admin as cancelled',
                                });
                                showNotification('success', 'Rental dispute cancelled.');
                              } catch {
                                showNotification('error', 'Failed to resolve rental dispute.');
                              }
                            }}
                          >
                            Cancel &amp; Release
                          </Button>
                        </div>
                      )}
                    </div>
                  ))
                )}
              </div>
            )}

            {activeTab === 'mentors' && (
              <div className="space-y-8">
                <section className="space-y-3">
                  <h2 className="text-sm font-extrabold uppercase tracking-wider text-slate-500">
                    Mentor Applications &amp; Profiles ({mentorsList.length})
                  </h2>
                  {mentorsList.length === 0 ? (
                    <div className="p-6 bg-white border border-slate-200 rounded-2xl text-center text-xs text-slate-500">
                      No mentor profiles found for this filter.
                    </div>
                  ) : (
                    mentorsList.map((m) => (
                      <div
                        key={m._id}
                        className="bg-white border border-slate-200 rounded-2xl p-4 flex flex-col md:flex-row md:items-center justify-between gap-4 text-xs"
                      >
                        <div className="space-y-1">
                          <div className="flex items-center gap-2">
                            <span className="px-2 py-0.5 rounded-full font-bold bg-indigo-50 text-indigo-700 uppercase text-[10px]">
                              {m.status}
                            </span>
                            <span className="font-semibold text-slate-500">{m.campus}</span>
                          </div>
                          <div className="font-bold text-sm text-slate-900">
                            {m.user?.name || 'Student'} ({m.categories.join(', ')})
                          </div>
                          <p className="text-slate-600 max-w-2xl">{m.bio}</p>
                        </div>
                        <div className="flex flex-wrap gap-2 shrink-0">
                          {m.status !== 'approved' && (
                            <Button
                              size="sm"
                              variant="primary"
                              isLoading={reviewMentorMutation.isPending}
                              onClick={async () => {
                                await reviewMentorMutation.mutateAsync({
                                  id: m._id,
                                  status: 'approved',
                                });
                                showNotification('success', 'Mentor approved for campus discovery.');
                              }}
                            >
                              Approve
                            </Button>
                          )}
                          {m.status === 'pending' && (
                            <Button
                              size="sm"
                              variant="secondary"
                              isLoading={reviewMentorMutation.isPending}
                              onClick={async () => {
                                await reviewMentorMutation.mutateAsync({
                                  id: m._id,
                                  status: 'rejected',
                                  moderationNote: 'Application needs more detail',
                                });
                                showNotification('success', 'Mentor application rejected.');
                              }}
                            >
                              Reject
                            </Button>
                          )}
                          {m.status === 'approved' && (
                            <Button
                              size="sm"
                              variant="danger"
                              isLoading={reviewMentorMutation.isPending}
                              onClick={async () => {
                                await reviewMentorMutation.mutateAsync({
                                  id: m._id,
                                  status: 'suspended',
                                  moderationNote: 'Suspended by campus moderator',
                                });
                                showNotification('success', 'Mentor suspended.');
                              }}
                            >
                              Suspend
                            </Button>
                          )}
                        </div>
                      </div>
                    ))
                  )}
                </section>

                <section className="space-y-3">
                  <h2 className="text-sm font-extrabold uppercase tracking-wider text-slate-500">
                    Mentorship Sessions &amp; Disputes ({adminSessions.length})
                  </h2>
                  {adminSessions.length === 0 ? (
                    <div className="p-6 bg-white border border-slate-200 rounded-2xl text-center text-xs text-slate-500">
                      No mentorship sessions recorded yet.
                    </div>
                  ) : (
                    adminSessions.map((s) => (
                      <div
                        key={s._id}
                        className="bg-white border border-slate-200 rounded-2xl p-4 flex flex-col md:flex-row md:items-center justify-between gap-4 text-xs"
                      >
                        <div className="space-y-1">
                          <div className="flex items-center gap-2">
                            <SessionStatusBadge status={s.status} />
                            <span className="text-slate-500 font-semibold">{s.campus}</span>
                          </div>
                          <div className="font-bold text-sm text-slate-900">{s.topic}</div>
                          <div className="text-slate-500">
                            Mentor: {s.mentor?.name} · Mentee: {s.mentee?.name}
                          </div>
                          {s.disputeReason && (
                            <div className="text-rose-700 font-medium">
                              Report: {s.disputeReason}
                            </div>
                          )}
                        </div>
                        {(s.status === 'disputed' || s.status === 'no_show') && (
                          <div className="flex gap-2 shrink-0">
                            <Button
                              size="sm"
                              variant="primary"
                              isLoading={resolveSessionMutation.isPending}
                              onClick={async () => {
                                await resolveSessionMutation.mutateAsync({
                                  id: s._id,
                                  outcome: 'resolved_completed',
                                  notes: 'Resolved by admin as completed',
                                });
                                showNotification('success', 'Session marked resolved/completed.');
                              }}
                            >
                              Mark Resolved
                            </Button>
                            <Button
                              size="sm"
                              variant="danger"
                              isLoading={resolveSessionMutation.isPending}
                              onClick={async () => {
                                await resolveSessionMutation.mutateAsync({
                                  id: s._id,
                                  outcome: 'resolved_cancelled',
                                  notes: 'Cancelled by admin after review',
                                });
                                showNotification('success', 'Session cancelled & slot freed.');
                              }}
                            >
                              Cancel Session
                            </Button>
                          </div>
                        )}
                      </div>
                    ))
                  )}
                </section>
              </div>
            )}

            {activeTab === 'resources' && (
              <div className="space-y-8">
                <section className="space-y-3">
                  <h2 className="text-sm font-extrabold uppercase tracking-wider text-slate-500">
                    Academic Resource Submissions ({adminResources.length})
                  </h2>
                  {adminResources.length === 0 ? (
                    <div className="p-6 bg-white border border-slate-200 rounded-2xl text-center text-xs text-slate-500">
                      No submitted resources found.
                    </div>
                  ) : (
                    adminResources.map((r) => (
                      <div
                        key={r._id}
                        className="bg-white border border-slate-200 rounded-2xl p-4 flex flex-col md:flex-row md:items-center justify-between gap-4 text-xs"
                      >
                        <div className="space-y-1">
                          <div className="flex items-center gap-2">
                            <span className="px-2 py-0.5 rounded-full font-bold bg-sky-50 text-sky-700 uppercase text-[10px]">
                              {r.status}
                            </span>
                            <span className="font-semibold text-slate-500">
                              {r.campus} · {r.course} · {r.accessLevel.toUpperCase()}
                            </span>
                          </div>
                          <div className="font-bold text-sm text-slate-900">{r.title}</div>
                          <div className="text-slate-500">
                            Attribution: {r.attribution} · Uploaded by {r.uploader?.name || 'Student'}
                          </div>
                        </div>
                        <div className="flex flex-wrap gap-2 shrink-0">
                          {r.status !== 'approved' && r.status !== 'taken_down' && (
                            <Button
                              size="sm"
                              variant="primary"
                              isLoading={reviewResourceMutation.isPending}
                              onClick={async () => {
                                await reviewResourceMutation.mutateAsync({
                                  id: r._id,
                                  status: 'approved',
                                });
                                showNotification('success', 'Resource approved cleanly.');
                              }}
                            >
                              Approve
                            </Button>
                          )}
                          {r.status === 'pending' && (
                            <Button
                              size="sm"
                              variant="secondary"
                              isLoading={reviewResourceMutation.isPending}
                              onClick={async () => {
                                await reviewResourceMutation.mutateAsync({
                                  id: r._id,
                                  status: 'rejected',
                                  moderationNote: 'Does not meet academic policy',
                                });
                                showNotification('success', 'Resource rejected.');
                              }}
                            >
                              Reject
                            </Button>
                          )}
                          {r.status !== 'taken_down' && (
                            <Button
                              size="sm"
                              variant="danger"
                              isLoading={reviewResourceMutation.isPending}
                              onClick={async () => {
                                await reviewResourceMutation.mutateAsync({
                                  id: r._id,
                                  status: 'taken_down',
                                  takedownReason: 'Copyright / policy takedown by moderator',
                                });
                                showNotification('success', 'Resource taken down.');
                              }}
                            >
                              Take Down
                            </Button>
                          )}
                        </div>
                      </div>
                    ))
                  )}
                </section>

                <section className="space-y-3">
                  <h2 className="text-sm font-extrabold uppercase tracking-wider text-slate-500">
                    Copyright &amp; Content Reports ({resourceReports.length})
                  </h2>
                  {resourceReports.length === 0 ? (
                    <div className="p-6 bg-white border border-slate-200 rounded-2xl text-center text-xs text-slate-500">
                      No copyright or policy reports open.
                    </div>
                  ) : (
                    resourceReports.map((rep) => (
                      <div
                        key={rep._id}
                        className="bg-white border border-slate-200 rounded-2xl p-4 flex flex-col md:flex-row md:items-center justify-between gap-4 text-xs"
                      >
                        <div className="space-y-1">
                          <div className="flex items-center gap-2">
                            <span className="px-2 py-0.5 rounded-full font-bold bg-rose-50 text-rose-700 uppercase text-[10px]">
                              {rep.reason.replace(/_/g, ' ')}
                            </span>
                            <span className="text-slate-500 font-semibold">
                              Status: {rep.status}
                            </span>
                          </div>
                          <div className="font-bold text-sm text-slate-900">
                            {rep.resource?.title || 'Resource'}
                          </div>
                          <p className="text-slate-600">{rep.details || 'No details provided'}</p>
                        </div>
                        {rep.status === 'pending' && (
                          <div className="flex gap-2 shrink-0">
                            <Button
                              size="sm"
                              variant="danger"
                              isLoading={resolveResourceReportMutation.isPending}
                              onClick={async () => {
                                await resolveResourceReportMutation.mutateAsync({
                                  id: rep._id,
                                  status: 'taken_down',
                                  resolutionNote: 'Confirmed copyright/policy violation; taken down',
                                });
                                showNotification(
                                  'success',
                                  'Resource taken down and report resolved.'
                                );
                              }}
                            >
                              Take Down Resource
                            </Button>
                            <Button
                              size="sm"
                              variant="secondary"
                              isLoading={resolveResourceReportMutation.isPending}
                              onClick={async () => {
                                await resolveResourceReportMutation.mutateAsync({
                                  id: rep._id,
                                  status: 'dismissed',
                                  resolutionNote: 'Reviewed and dismissed',
                                });
                                showNotification('success', 'Report dismissed.');
                              }}
                            >
                              Dismiss
                            </Button>
                          </div>
                        )}
                      </div>
                    ))
                  )}
                </section>
              </div>
            )}

            {activeTab === 'campus-guide' && (
              <div className="space-y-8">
                <section className="space-y-3">
                  <h2 className="text-sm font-extrabold uppercase tracking-wider text-slate-500">
                    Campus Guide Submissions ({adminGuides.length})
                  </h2>
                  {adminGuides.length === 0 ? (
                    <div className="p-6 bg-white border border-slate-200 rounded-2xl text-center text-xs text-slate-500">
                      No Campus Guide entries submitted yet.
                    </div>
                  ) : (
                    adminGuides.map((g) => (
                      <div
                        key={g._id}
                        className="bg-white border border-slate-200 rounded-2xl p-4 flex flex-col md:flex-row md:items-center justify-between gap-4 text-xs"
                      >
                        <div className="space-y-1">
                          <div className="flex items-center gap-2 flex-wrap">
                            <GuidanceTypeBadge type={g.guidanceType} />
                            <span className="px-2 py-0.5 rounded-full font-bold bg-indigo-50 text-indigo-700 uppercase text-[10px]">
                              {g.status}
                            </span>
                            <span className="text-slate-500">{g.campus}</span>
                          </div>
                          <div className="font-bold text-sm text-slate-900">{g.title}</div>
                          <p className="text-slate-600">{g.summary}</p>
                        </div>
                        <div className="flex flex-wrap gap-2 shrink-0">
                          {g.status !== 'approved' && (
                            <Button
                              size="sm"
                              variant="primary"
                              isLoading={reviewGuideMutation.isPending}
                              onClick={async () => {
                                await reviewGuideMutation.mutateAsync({
                                  id: g._id,
                                  status: 'approved',
                                });
                                showNotification('success', 'Campus guide approved.');
                              }}
                            >
                              Approve
                            </Button>
                          )}
                          {g.status === 'pending' && (
                            <Button
                              size="sm"
                              variant="danger"
                              isLoading={reviewGuideMutation.isPending}
                              onClick={async () => {
                                await reviewGuideMutation.mutateAsync({
                                  id: g._id,
                                  status: 'rejected',
                                  moderationNote: 'Does not meet Campus Guide guidelines',
                                });
                                showNotification('success', 'Campus guide rejected.');
                              }}
                            >
                              Reject
                            </Button>
                          )}
                        </div>
                      </div>
                    ))
                  )}
                </section>

                <section className="space-y-3">
                  <h2 className="text-sm font-extrabold uppercase tracking-wider text-slate-500">
                    Correction Suggestions ({guideCorrections.length})
                  </h2>
                  {guideCorrections.length === 0 ? (
                    <div className="p-6 bg-white border border-slate-200 rounded-2xl text-center text-xs text-slate-500">
                      No correction requests open.
                    </div>
                  ) : (
                    guideCorrections.map((c) => (
                      <div
                        key={c._id}
                        className="bg-white border border-slate-200 rounded-2xl p-4 flex flex-col md:flex-row md:items-center justify-between gap-4 text-xs"
                      >
                        <div className="space-y-1">
                          <div className="font-bold text-sm text-slate-900">
                            {c.article?.title || 'Guide Article'}
                          </div>
                          <p className="text-slate-600">{c.correctionNote}</p>
                          <div className="text-slate-400">Status: {c.correctionStatus}</div>
                        </div>
                        {c.correctionStatus === 'pending' && (
                          <div className="flex gap-2 shrink-0">
                            <Button
                              size="sm"
                              variant="primary"
                              isLoading={resolveGuideCorrectionMutation.isPending}
                              onClick={async () => {
                                await resolveGuideCorrectionMutation.mutateAsync({
                                  feedbackId: c._id,
                                  status: 'applied',
                                  resolutionNote: 'Correction verified and logged',
                                });
                                showNotification('success', 'Correction marked applied.');
                              }}
                            >
                              Mark Applied
                            </Button>
                            <Button
                              size="sm"
                              variant="secondary"
                              isLoading={resolveGuideCorrectionMutation.isPending}
                              onClick={async () => {
                                await resolveGuideCorrectionMutation.mutateAsync({
                                  feedbackId: c._id,
                                  status: 'dismissed',
                                  resolutionNote: 'Reviewed and dismissed',
                                });
                                showNotification('success', 'Correction dismissed.');
                              }}
                            >
                              Dismiss
                            </Button>
                          </div>
                        )}
                      </div>
                    ))
                  )}
                </section>
              </div>
            )}

            {activeTab === 'subscriptions' && (
              <div className="space-y-8">
                <section className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
                  <div>
                    <h2 className="text-base font-extrabold text-slate-900">
                      Grant Time-Limited Campus Plus Pilot Access
                    </h2>
                    <p className="text-xs text-slate-500">
                      Pilot grants are recorded in AdminAuditLog and SessionCreditLedger. No real
                      payments are collected.
                    </p>
                  </div>
                  <form
                    className="grid grid-cols-1 md:grid-cols-5 gap-3 items-end"
                    onSubmit={async (e) => {
                      e.preventDefault();
                      try {
                        await grantPilotMutation.mutateAsync({
                          email: grantEmail.trim(),
                          durationDays: Number(grantDurationDays),
                          credits: Number(grantCredits),
                          reason: grantReason.trim(),
                        });
                        setGrantEmail('');
                        setGrantReason('');
                        showNotification('success', 'Campus Plus pilot access granted.');
                      } catch {
                        showNotification('error', 'Could not grant pilot membership.');
                      }
                    }}
                  >
                    <div className="md:col-span-2">
                      <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                        Student Email
                      </label>
                      <Input
                        type="email"
                        required
                        placeholder="student@jecrcu.edu.in"
                        value={grantEmail}
                        onChange={(e) => setGrantEmail(e.target.value)}
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                        Days
                      </label>
                      <Input
                        type="number"
                        min={1}
                        max={180}
                        required
                        value={grantDurationDays}
                        onChange={(e) => setGrantDurationDays(Number(e.target.value))}
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                        Session Credits
                      </label>
                      <Input
                        type="number"
                        min={0}
                        max={20}
                        required
                        value={grantCredits}
                        onChange={(e) => setGrantCredits(Number(e.target.value))}
                      />
                    </div>
                    <div>
                      <Button
                        type="submit"
                        variant="primary"
                        className="w-full"
                        isLoading={grantPilotMutation.isPending}
                      >
                        Grant Pilot
                      </Button>
                    </div>
                    <div className="md:col-span-5">
                      <Input
                        type="text"
                        required
                        minLength={5}
                        placeholder="Audit reason (e.g., Campus Plus pilot cohort beta tester)"
                        value={grantReason}
                        onChange={(e) => setGrantReason(e.target.value)}
                      />
                    </div>
                  </form>
                </section>

                <section className="space-y-3">
                  <h2 className="text-base font-extrabold text-slate-900">
                    Pilot Memberships ({pilotMemberships.length})
                  </h2>
                  {pilotMemberships.length === 0 ? (
                    <div className="bg-white border border-slate-200 rounded-2xl p-6 text-xs text-slate-500 text-center">
                      No Campus Plus pilot memberships granted yet.
                    </div>
                  ) : (
                    pilotMemberships.map((m) => (
                      <div
                        key={m._id}
                        className="bg-white border border-slate-200 rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                      >
                        <div className="space-y-1 text-xs">
                          <div className="font-bold text-slate-900">
                            {typeof m.user === 'object' ? m.user.name : 'Student'} (
                            {typeof m.user === 'object' ? m.user.email : m.user})
                          </div>
                          <div className="text-slate-500">
                            Status: <span className="font-semibold uppercase">{m.status}</span> ·
                            Credits: {m.creditsRemaining}/{m.creditsTotalGranted} · Expires{' '}
                            {new Date(m.expiresAt).toLocaleDateString('en-IN')}
                          </div>
                          <div className="text-slate-400">Reason: {m.grantReason}</div>
                        </div>
                        {m.status === 'active' && (
                          <Button
                            size="sm"
                            variant="danger"
                            isLoading={revokePilotMutation.isPending}
                            onClick={async () => {
                              try {
                                await revokePilotMutation.mutateAsync({
                                  membershipId: m._id,
                                  reason: 'Revoked via admin console',
                                });
                                showNotification('success', 'Pilot membership revoked.');
                              } catch {
                                showNotification('error', 'Could not revoke membership.');
                              }
                            }}
                          >
                            Revoke
                          </Button>
                        )}
                      </div>
                    ))
                  )}
                </section>

                <section className="space-y-3">
                  <h2 className="text-base font-extrabold text-slate-900">
                    Admin Audit Log ({pilotAuditLogs.length})
                  </h2>
                  {pilotAuditLogs.length === 0 ? (
                    <div className="bg-white border border-slate-200 rounded-2xl p-6 text-xs text-slate-500 text-center">
                      No membership grant or revoke actions logged yet.
                    </div>
                  ) : (
                    <div className="bg-white border border-slate-200 rounded-2xl divide-y divide-slate-100">
                      {pilotAuditLogs.map((log) => (
                        <div
                          key={log._id}
                          className="p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs"
                        >
                          <div>
                            <span className="font-bold text-slate-900">{log.action}</span> ·{' '}
                            <span className="text-slate-600">{log.reason}</span>
                          </div>
                          <div className="text-slate-400">
                            By {log.actor?.name || 'Admin'} ·{' '}
                            {new Date(log.createdAt).toLocaleString('en-IN')}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </section>
              </div>
            )}

            {activeTab === 'analytics' && (
              <div className="space-y-8">
                {campusAnalytics && (
                  <section className="space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <h2 className="text-base font-extrabold text-slate-900">
                          Campus Analytics — {campusAnalytics.scope}
                        </h2>
                        <p className="text-xs text-slate-500">
                          Live verified database counts. Moderation Queue:{' '}
                          <strong>{campusAnalytics.metrics.totalModerationQueue}</strong> items
                          awaiting action.
                        </p>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
                      {[
                        { label: 'Verified Students', value: campusAnalytics.metrics.totalUsers },
                        { label: 'Active Books', value: campusAnalytics.metrics.activeListings },
                        {
                          label: 'Confirmed Exchanges',
                          value: campusAnalytics.metrics.confirmedExchanges,
                        },
                        {
                          label: 'Verified Savings',
                          value: `₹${campusAnalytics.metrics.verifiedStudentSavingsInr.toLocaleString('en-IN')}`,
                        },
                        { label: 'Approved Mentors', value: campusAnalytics.metrics.approvedMentors },
                        {
                          label: 'Mentorship Sessions',
                          value: campusAnalytics.metrics.totalSessions,
                        },
                        {
                          label: 'Approved Resources',
                          value: campusAnalytics.metrics.approvedResources,
                        },
                        { label: 'Approved Guides', value: campusAnalytics.metrics.approvedGuides },
                        {
                          label: 'Active Plus Pilots',
                          value: campusAnalytics.metrics.activePlusMemberships,
                        },
                        {
                          label: 'Moderation Queue',
                          value: campusAnalytics.metrics.totalModerationQueue,
                        },
                      ].map((kpi) => (
                        <div
                          key={kpi.label}
                          className="bg-white border border-slate-200 rounded-2xl p-4 space-y-1"
                        >
                          <div className="text-[11px] font-semibold text-slate-500">
                            {kpi.label}
                          </div>
                          <div className="text-xl font-black text-indigo-600">{kpi.value}</div>
                        </div>
                      ))}
                    </div>
                  </section>
                )}

                <section className="space-y-3">
                  <h2 className="text-base font-extrabold text-slate-900">
                    Unified Governance Audit Log ({auditLogEntries.length})
                  </h2>
                  {auditLogEntries.length === 0 ? (
                    <div className="bg-white border border-slate-200 rounded-2xl p-6 text-xs text-slate-500 text-center">
                      No administrative governance actions logged yet for this scope.
                    </div>
                  ) : (
                    <div className="bg-white border border-slate-200 rounded-2xl divide-y divide-slate-100">
                      {auditLogEntries.map((log) => (
                        <div
                          key={log._id}
                          className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs"
                        >
                          <div className="space-y-0.5">
                            <div>
                              <span className="font-bold text-slate-900">{log.action}</span>{' '}
                              <span className="text-slate-400">({log.targetModel})</span> ·{' '}
                              <span className="text-indigo-600 font-semibold">{log.campus}</span>
                            </div>
                            <div className="text-slate-600">{log.reason}</div>
                          </div>
                          <div className="text-slate-400 shrink-0">
                            By {log.actor?.name || 'Admin'} ·{' '}
                            {new Date(log.createdAt).toLocaleString('en-IN')}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </section>
              </div>
            )}
          </div>
        )}

        {/* Pagination Bar */}
        {totalPages > 1 && (
          <Pagination
            page={page}
            totalPages={totalPages}
            totalItems={totalItems}
            hasNext={pagination?.hasNext}
            hasPrev={pagination?.hasPrev}
            onPageChange={setPage}
            itemLabel="results"
          />
        )}
      </div>
    </PageWrapper>
  );
};
