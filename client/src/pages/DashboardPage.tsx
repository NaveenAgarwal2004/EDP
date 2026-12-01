import React from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { PageWrapper } from '@/components/layout/PageWrapper';
import { MetaTags } from '@/components/common/MetaTags';
import { useAuth } from '@/features/auth/hooks/AuthContext';
import { ProfileSettingsForm } from '@/features/auth/components/ProfileSettingsForm';
import {
  MyListingRow,
  MyDemandRow,
  DashboardStats,
  useMyListings,
  useMyDemands,
} from '@/features/dashboard';
import {
  useMarkListingStatus,
  useRenewListing,
  useDeleteListing,
  useSavedListings,
  useMyExchanges,
  useConfirmExchange,
  ListingCard,
} from '@/features/listings';
import { useMyRentals, RentalTransactionCard } from '@/features/rentals';
import {
  useMyMentorProfile,
  useMySessions,
  AvailabilityManager,
  SessionCard,
} from '@/features/mentorship';
import {
  useSavedResources,
  useMyResources,
  ResourceCard,
} from '@/features/resources';
import { useSavedGuides, GuideCard } from '@/features/campus-guide';
import { useMyMembership } from '@/features/subscriptions';
import {
  useNotifications,
  useMarkNotificationRead,
  useMarkAllNotificationsRead,
  NotificationsPanel,
} from '@/features/notifications';
import { useFulfillDemand, useDeleteDemand } from '@/features/demands';
import { Button, Badge } from '@/components/ui';
import { ErrorMessage } from '@/components/common/ErrorMessage';
import {
  BookOpen,
  PlusCircle,
  Clock,
  Sparkles,
  ShieldCheck,
  UserCog,
  Bookmark,
  Handshake,
  CheckCircle2,
  GraduationCap,
  Bell,
} from 'lucide-react';

type DashboardTab =
  | 'listings'
  | 'demands'
  | 'saved'
  | 'rentals'
  | 'mentorship'
  | 'notifications'
  | 'stats'
  | 'profile';

const VALID_DASHBOARD_TABS: DashboardTab[] = [
  'listings',
  'demands',
  'saved',
  'rentals',
  'mentorship',
  'notifications',
  'stats',
  'profile',
];

export const DashboardPage: React.FC = () => {
  const { user } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();
  const rawTab = searchParams.get('tab') as DashboardTab | null;
  const activeTab: DashboardTab =
    rawTab && VALID_DASHBOARD_TABS.includes(rawTab) ? rawTab : 'listings';
  const setActiveTab = (tab: DashboardTab) => {
    setSearchParams({ tab });
  };

  const {
    data: listingsData,
    isLoading: isListingsLoading,
    isError: isListingsError,
    refetch: refetchListings,
  } = useMyListings();

  const {
    data: demandsData,
    isLoading: isDemandsLoading,
    isError: isDemandsError,
    refetch: refetchDemands,
  } = useMyDemands();

  const markSoldMutation = useMarkListingStatus();
  const renewMutation = useRenewListing();
  const deleteListingMutation = useDeleteListing();
  const fulfillDemandMutation = useFulfillDemand();
  const deleteDemandMutation = useDeleteDemand();
  const savedQuery = useSavedListings(Boolean(user));
  const rentalsQuery = useMyRentals(Boolean(user));
  const exchangesQuery = useMyExchanges(Boolean(user));
  const confirmExchangeMutation = useConfirmExchange();
  const mentorProfileQuery = useMyMentorProfile(Boolean(user));
  const sessionsQuery = useMySessions(Boolean(user));
  const savedResourcesQuery = useSavedResources(Boolean(user));
  const myResourcesQuery = useMyResources(Boolean(user));
  const savedGuidesQuery = useSavedGuides(Boolean(user));
  const membershipQuery = useMyMembership(Boolean(user));
  const notificationsQuery = useNotifications(Boolean(user), { page: 1, limit: 25 });
  const markReadMutation = useMarkNotificationRead();
  const markAllReadMutation = useMarkAllNotificationsRead();

  const listings = listingsData?.data || [];
  const demands = demandsData?.data || [];
  const savedListings = savedQuery.data?.data || [];
  const rentals = rentalsQuery.data?.data || [];
  const exchanges = exchangesQuery.data?.data || [];
  const mentorData = mentorProfileQuery.data?.data;
  const sessions = sessionsQuery.data?.data || [];
  const savedResources = savedResourcesQuery.data?.data || [];
  const myResources = myResourcesQuery.data?.data || [];
  const savedGuides = savedGuidesQuery.data?.data || [];
  const membership = membershipQuery.data?.data;
  const notifications = notificationsQuery.data?.data?.items || [];
  const unreadNotificationsCount = notificationsQuery.data?.data?.unreadCount || 0;

  return (
    <PageWrapper>
      <MetaTags
        title="Student Dashboard"
        description="Manage your posted campus textbooks, book requests, impact stats, and privacy settings."
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-8">
        {/* Profile Card & Action Bar */}
        <div className="bg-white border border-slate-200 rounded-3xl p-6 sm:p-8 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-2xl bg-indigo-600 text-white font-extrabold text-2xl flex items-center justify-center shadow-sm shrink-0">
              {user?.name ? user.name.charAt(0).toUpperCase() : 'S'}
            </div>
            <div className="space-y-1 min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900 tracking-tight">
                  {user?.name}
                </h1>
                {user?.isEmailVerified && (
                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
                    <ShieldCheck className="w-3.5 h-3.5" />
                    <span>Verified Campus Student</span>
                  </span>
                )}
              </div>
              <p className="text-xs sm:text-sm text-slate-500">
                {user?.campus || 'JECRC University'} · {user?.email}
                {user?.course ? ` · ${user.course}` : ''}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5 shrink-0 flex-wrap">
            <Link to="/demands">
              <Button variant="secondary" size="md">
                View Request Board
              </Button>
            </Link>
            <Link to="/add-listing">
              <Button variant="primary" size="md" leftIcon={<PlusCircle className="w-4 h-4" />}>
                Post a Book
              </Button>
            </Link>
          </div>
        </div>

        {/* Tab Navigation */}
        <div
          role="tablist"
          aria-label="Dashboard sections"
          className="flex items-center gap-2 border-b border-slate-200 pb-px text-sm font-semibold overflow-x-auto"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'listings'}
            onClick={() => setActiveTab('listings')}
            className={`min-h-[44px] pb-3 px-3 transition-colors relative flex items-center gap-2 whitespace-nowrap ${
              activeTab === 'listings'
                ? 'text-indigo-600 border-b-2 border-indigo-600 font-bold'
                : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            <BookOpen className="w-4 h-4" />
            <span>My Listings</span>
            <span className="px-2 py-0.5 rounded-full text-xs bg-slate-100 text-slate-600">
              {listings.length}
            </span>
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'demands'}
            onClick={() => setActiveTab('demands')}
            className={`min-h-[44px] pb-3 px-3 transition-colors relative flex items-center gap-2 whitespace-nowrap ${
              activeTab === 'demands'
                ? 'text-indigo-600 border-b-2 border-indigo-600 font-bold'
                : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            <Clock className="w-4 h-4" />
            <span>My Book Requests</span>
            <span className="px-2 py-0.5 rounded-full text-xs bg-slate-100 text-slate-600">
              {demands.length}
            </span>
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'saved'}
            onClick={() => setActiveTab('saved')}
            className={`min-h-[44px] pb-3 px-3 transition-colors relative flex items-center gap-2 whitespace-nowrap ${
              activeTab === 'saved'
                ? 'text-indigo-600 border-b-2 border-indigo-600 font-bold'
                : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            <Bookmark className="w-4 h-4" />
            <span>Saved Books</span>
            <span className="px-2 py-0.5 rounded-full text-xs bg-slate-100 text-slate-600">
              {savedListings.length}
            </span>
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'rentals'}
            onClick={() => setActiveTab('rentals')}
            className={`min-h-[44px] pb-3 px-3 transition-colors relative flex items-center gap-2 whitespace-nowrap ${
              activeTab === 'rentals'
                ? 'text-indigo-600 border-b-2 border-indigo-600 font-bold'
                : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            <Handshake className="w-4 h-4" />
            <span>Rentals &amp; Exchanges</span>
            <span className="px-2 py-0.5 rounded-full text-xs bg-slate-100 text-slate-600">
              {rentals.length + exchanges.length}
            </span>
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'mentorship'}
            onClick={() => setActiveTab('mentorship')}
            className={`min-h-[44px] pb-3 px-3 transition-colors relative flex items-center gap-2 whitespace-nowrap ${
              activeTab === 'mentorship'
                ? 'text-indigo-600 border-b-2 border-indigo-600 font-bold'
                : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            <GraduationCap className="w-4 h-4" />
            <span>Mentorship</span>
            <span className="px-2 py-0.5 rounded-full text-xs bg-slate-100 text-slate-600">
              {sessions.length}
            </span>
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'notifications'}
            onClick={() => setActiveTab('notifications')}
            className={`min-h-[44px] pb-3 px-3 transition-colors relative flex items-center gap-2 whitespace-nowrap ${
              activeTab === 'notifications'
                ? 'text-indigo-600 border-b-2 border-indigo-600 font-bold'
                : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            <Bell className="w-4 h-4" />
            <span>Notifications</span>
            {unreadNotificationsCount > 0 && (
              <span className="px-2 py-0.5 rounded-full text-xs bg-indigo-600 text-white font-bold">
                {unreadNotificationsCount}
              </span>
            )}
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'stats'}
            onClick={() => setActiveTab('stats')}
            className={`min-h-[44px] pb-3 px-3 transition-colors relative flex items-center gap-2 whitespace-nowrap ${
              activeTab === 'stats'
                ? 'text-indigo-600 border-b-2 border-indigo-600 font-bold'
                : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            <Sparkles className="w-4 h-4" />
            <span>Activity & Impact</span>
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'profile'}
            onClick={() => setActiveTab('profile')}
            className={`min-h-[44px] pb-3 px-3 transition-colors relative flex items-center gap-2 whitespace-nowrap ${
              activeTab === 'profile'
                ? 'text-indigo-600 border-b-2 border-indigo-600 font-bold'
                : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            <UserCog className="w-4 h-4" />
            <span>Profile & Privacy</span>
          </button>
        </div>

        {/* Tab 1: My Listings */}
        {activeTab === 'listings' && (
          <div className="space-y-4">
            {isListingsError ? (
              <ErrorMessage
                message="Could not load your textbook listings."
                onRetry={() => refetchListings()}
              />
            ) : isListingsLoading ? (
              <div className="space-y-3">
                {[1, 2, 3].map((i) => (
                  <div
                    key={i}
                    className="h-28 bg-white border border-slate-200 rounded-2xl animate-pulse"
                  />
                ))}
              </div>
            ) : listings.length === 0 ? (
              <div className="text-center py-16 px-4 bg-white border border-slate-200 rounded-3xl shadow-xs space-y-4 max-w-md mx-auto my-6">
                <div className="w-14 h-14 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center mx-auto shadow-inner">
                  <BookOpen className="w-7 h-7" />
                </div>
                <div className="space-y-1">
                  <h3 className="text-base font-bold text-slate-900">No Textbooks Listed Yet</h3>
                  <p className="text-xs text-slate-500 max-w-xs mx-auto">
                    Turn your past semester books into cash. List them in under 2 minutes for your campus peers!
                  </p>
                </div>
                <Link to="/add-listing">
                  <Button variant="primary" size="sm" leftIcon={<PlusCircle className="w-4 h-4" />}>
                    Post Your First Book
                  </Button>
                </Link>
              </div>
            ) : (
              <div className="space-y-3">
                {listings.map((listing) => (
                  <MyListingRow
                    key={listing.id || listing._id}
                    listing={listing}
                    onMarkSold={(id) => markSoldMutation.mutate({ id, status: 'sold' })}
                    onRenew={(id) => renewMutation.mutate(id)}
                    onDelete={(id) => deleteListingMutation.mutate(id)}
                    isMarkingSold={markSoldMutation.isPending}
                    isRenewing={renewMutation.isPending}
                    isDeleting={deleteListingMutation.isPending}
                  />
                ))}
              </div>
            )}
          </div>
        )}

        {/* Tab 2: My Demand Requests */}
        {activeTab === 'demands' && (
          <div className="space-y-4">
            {isDemandsError ? (
              <ErrorMessage
                message="Could not load your book requests."
                onRetry={() => refetchDemands()}
              />
            ) : isDemandsLoading ? (
              <div className="space-y-3">
                {[1, 2].map((i) => (
                  <div
                    key={i}
                    className="h-24 bg-white border border-slate-200 rounded-2xl animate-pulse"
                  />
                ))}
              </div>
            ) : demands.length === 0 ? (
              <div className="text-center py-16 px-4 bg-white border border-slate-200 rounded-3xl shadow-xs space-y-4 max-w-md mx-auto my-6">
                <div className="w-14 h-14 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center mx-auto shadow-inner">
                  <Clock className="w-7 h-7" />
                </div>
                <div className="space-y-1">
                  <h3 className="text-base font-bold text-slate-900">No Active Requests</h3>
                  <p className="text-xs text-slate-500 max-w-xs mx-auto">
                    Need a book that isn't listed yet? Post a request on the campus demand board!
                  </p>
                </div>
                <Link to="/demands">
                  <Button variant="primary" size="sm" leftIcon={<PlusCircle className="w-4 h-4" />}>
                    Post on Demand Board
                  </Button>
                </Link>
              </div>
            ) : (
              <div className="space-y-3">
                {demands.map((demand) => (
                  <MyDemandRow
                    key={demand.id || demand._id}
                    demand={demand}
                    onFulfill={(id) => fulfillDemandMutation.mutate(id)}
                    onDelete={(id) => deleteDemandMutation.mutate(id)}
                    isFulfilling={fulfillDemandMutation.isPending}
                    isDeleting={deleteDemandMutation.isPending}
                  />
                ))}
              </div>
            )}
          </div>
        )}

        {/* Tab 3: Saved Bookmarks */}
        {activeTab === 'saved' && (
          <div className="space-y-4">
            {savedQuery.isError ? (
              <ErrorMessage
                message="Could not load your saved textbooks."
                onRetry={() => savedQuery.refetch()}
              />
            ) : savedQuery.isLoading ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {[1, 2, 3, 4].map((i) => (
                  <div
                    key={i}
                    className="h-64 bg-white border border-slate-200 rounded-2xl animate-pulse"
                  />
                ))}
              </div>
            ) : savedListings.length === 0 ? (
              <div className="text-center py-14 px-4 bg-white border border-slate-200 rounded-3xl shadow-xs space-y-3 max-w-md mx-auto">
                <Bookmark className="w-10 h-10 text-indigo-500 mx-auto" />
                <h3 className="text-base font-bold text-slate-900">No Saved Books Yet</h3>
                <p className="text-xs text-slate-500">
                  Bookmark course textbooks in the marketplace to compare options or follow up later.
                </p>
                <Link to="/listings">
                  <Button variant="primary" size="sm">
                    Browse Marketplace
                  </Button>
                </Link>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {savedListings.map((entry) => (
                  <ListingCard
                    key={entry.savedId}
                    listing={entry.listing}
                  />
                ))}
              </div>
            )}

            {/* Saved Academic Resources & My Submissions */}
            <div className="pt-6 border-t border-slate-200 space-y-6">
              <div className="space-y-3">
                <h2 className="text-lg font-extrabold text-slate-900">
                  Saved Academic Resources ({savedResources.length})
                </h2>
                {savedResources.length === 0 ? (
                  <div className="p-6 bg-white border border-slate-200 rounded-2xl text-xs text-slate-500">
                    No saved study resources yet.{' '}
                    <Link to="/resources" className="text-indigo-600 font-semibold underline">
                      Browse Academic Resources
                    </Link>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {savedResources.map((item) => (
                      <ResourceCard key={item.bookmarkId} resource={item.resource} />
                    ))}
                  </div>
                )}
              </div>

              <div className="space-y-3">
                <h2 className="text-lg font-extrabold text-slate-900">
                  My Resource Submissions ({myResources.length})
                </h2>
                {myResources.length === 0 ? (
                  <div className="p-6 bg-white border border-slate-200 rounded-2xl text-xs text-slate-500">
                    You have not uploaded any study guides or notes yet.
                  </div>
                ) : (
                  <div className="space-y-2">
                    {myResources.map((res) => (
                      <div
                        key={res._id}
                        className="p-4 bg-white border border-slate-200 rounded-2xl flex items-center justify-between gap-3 text-xs"
                      >
                        <div>
                          <div className="font-bold text-slate-900">{res.title}</div>
                          <div className="text-slate-500">
                            {res.course} · {res.category}
                          </div>
                        </div>
                        <Badge
                          variant={
                            res.status === 'approved'
                              ? 'success'
                              : res.status === 'pending'
                              ? 'warning'
                              : 'danger'
                          }
                        >
                          {res.status}
                        </Badge>
                      </div>
                    ))}
                  </div>
                )}
              </div>
              <div className="space-y-3">
                <h2 className="text-lg font-extrabold text-slate-900">
                  Saved Campus Guides ({savedGuides.length})
                </h2>
                {savedGuides.length === 0 ? (
                  <div className="p-6 bg-white border border-slate-200 rounded-2xl text-xs text-slate-500">
                    No saved campus guides yet.{' '}
                    <Link to="/campus-guide" className="text-indigo-600 font-semibold underline">
                      Explore Campus Guide
                    </Link>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {savedGuides.map((item) => (
                      <GuideCard key={item.bookmarkId} article={item.article} />
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Tab 4: Rentals & Confirmed Exchanges */}
        {activeTab === 'rentals' && (
          <div className="space-y-8">
            <section className="space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-extrabold text-slate-900">My Book Rentals</h2>
                <span className="text-xs text-slate-500">{rentals.length} records</span>
              </div>
              {rentalsQuery.isError ? (
                <ErrorMessage
                  message="Could not load your rentals."
                  onRetry={() => rentalsQuery.refetch()}
                />
              ) : rentalsQuery.isLoading ? (
                <div className="h-32 bg-white border border-slate-200 rounded-2xl animate-pulse" />
              ) : rentals.length === 0 ? (
                <div className="p-8 bg-white border border-slate-200 rounded-2xl text-center text-xs text-slate-500">
                  No rental requests yet. Browse{' '}
                  <Link to="/listings?type=rent" className="text-indigo-600 font-semibold underline">
                    rental books
                  </Link>{' '}
                  to place a campus request.
                </div>
              ) : (
                <div className="space-y-4">
                  {rentals.map((rental) => (
                    <RentalTransactionCard
                      key={rental._id}
                      rental={rental}
                      currentUserId={user?.id || ''}
                    />
                  ))}
                </div>
              )}
            </section>

            <section className="space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-extrabold text-slate-900">
                  Dual-Confirmed Sales &amp; Donations
                </h2>
                <span className="text-xs text-slate-500">{exchanges.length} records</span>
              </div>
              {exchangesQuery.isError ? (
                <ErrorMessage
                  message="Could not load your exchange confirmations."
                  onRetry={() => exchangesQuery.refetch()}
                />
              ) : exchanges.length === 0 ? (
                <div className="p-8 bg-white border border-slate-200 rounded-2xl text-center text-xs text-slate-500">
                  No exchange confirmations recorded yet. Sellers initiate confirmations from a
                  listing page after peer handover.
                </div>
              ) : (
                <div className="space-y-3">
                  {exchanges.map((ex) => {
                    const isBuyer = ex.buyer?._id === user?.id || ex.buyer?.id === user?.id;
                    const needsMyConfirm =
                      (ex.status === 'pending_buyer' && isBuyer) ||
                      (ex.status === 'pending_seller' && !isBuyer);
                    return (
                      <div
                        key={ex._id}
                        className="bg-white border border-slate-200 rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                      >
                        <div className="space-y-1">
                          <div className="flex items-center gap-2">
                            <Badge variant={ex.status === 'confirmed' ? 'success' : 'warning'}>
                              {ex.status === 'confirmed'
                                ? 'Dual-Confirmed'
                                : 'Awaiting Confirmation'}
                            </Badge>
                            <span className="text-xs font-semibold text-slate-500 uppercase">
                              {ex.transactionType}
                            </span>
                          </div>
                          <div className="font-bold text-sm text-slate-900">
                            {ex.listing?.title || 'Campus Book'}
                          </div>
                          <div className="text-xs text-slate-500">
                            Seller: {ex.seller?.name} · Buyer: {ex.buyer?.name} · Agreed: ₹
                            {ex.agreedPrice.toLocaleString('en-IN')}
                            {ex.verifiedSavings > 0
                              ? ` · Verified Savings: ₹${ex.verifiedSavings.toLocaleString('en-IN')}`
                              : ''}
                          </div>
                        </div>
                        {needsMyConfirm && (
                          <Button
                            size="sm"
                            variant="primary"
                            isLoading={confirmExchangeMutation.isPending}
                            onClick={() => confirmExchangeMutation.mutate(ex._id)}
                            leftIcon={<CheckCircle2 className="w-4 h-4" />}
                          >
                            Confirm Book Exchange
                          </Button>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </section>
          </div>
        )}

        {/* Tab 5: Mentorship Hub (Mentor Profile + Sessions) */}
        {activeTab === 'mentorship' && (
          <div className="space-y-8">
            <div className="bg-indigo-50/70 border border-indigo-200 rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="space-y-0.5">
                <div className="flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-indigo-600" />
                  <span className="text-sm font-bold text-slate-900">
                    {membership?.hasActivePlus ? 'Campus Plus (Pilot) Active' : 'Campus Free Plan'}
                  </span>
                </div>
                <p className="text-xs text-slate-600">
                  {membership?.hasActivePlus && membership.activeMembership
                    ? `${membership.creditsRemaining} mentorship session credits left · Expires ${new Date(
                        membership.activeMembership.expiresAt
                      ).toLocaleDateString('en-IN')}`
                    : 'Core mentorship bookings remain free in pilot. Upgrade via admin pilot grants for extra credits.'}
                </p>
              </div>
              <Link to="/campus-plus" className="shrink-0">
                <Button size="sm" variant="secondary">
                  View Campus Plus
                </Button>
              </Link>
            </div>

            <section className="space-y-4">
              {mentorProfileQuery.isError ? (
                <ErrorMessage
                  message="Could not load mentor settings."
                  onRetry={() => mentorProfileQuery.refetch()}
                />
              ) : mentorData?.profile ? (
                <AvailabilityManager
                  profile={mentorData.profile}
                  availability={mentorData.availability || []}
                />
              ) : (
                <div className="bg-white border border-slate-200 rounded-2xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="space-y-1">
                    <h2 className="text-base font-bold text-slate-900">
                      Interested in Mentoring Juniors?
                    </h2>
                    <p className="text-xs text-slate-500">
                      Opt in as a senior mentor to share academic strategy, skills, and project
                      guidance during the free campus pilot.
                    </p>
                  </div>
                  <div className="flex gap-2 shrink-0">
                    <Link to="/mentors">
                      <Button variant="secondary" size="sm">
                        Browse Mentors
                      </Button>
                    </Link>
                    <Link to="/mentors/apply">
                      <Button variant="primary" size="sm">
                        Apply as Mentor
                      </Button>
                    </Link>
                  </div>
                </div>
              )}
            </section>

            <section className="space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-extrabold text-slate-900">My Mentorship Sessions</h2>
                <span className="text-xs text-slate-500">{sessions.length} sessions</span>
              </div>
              {sessionsQuery.isError ? (
                <ErrorMessage
                  message="Could not load your mentorship sessions."
                  onRetry={() => sessionsQuery.refetch()}
                />
              ) : sessionsQuery.isLoading ? (
                <div className="h-32 bg-white border border-slate-200 rounded-2xl animate-pulse" />
              ) : sessions.length === 0 ? (
                <div className="p-8 bg-white border border-slate-200 rounded-2xl text-center text-xs text-slate-500">
                  No mentorship sessions yet.{' '}
                  <Link to="/mentors" className="text-indigo-600 font-semibold underline">
                    Explore approved campus mentors
                  </Link>{' '}
                  to book a free session.
                </div>
              ) : (
                <div className="space-y-4">
                  {sessions.map((session) => (
                    <SessionCard
                      key={session._id}
                      session={session}
                      currentUserId={user?.id || ''}
                    />
                  ))}
                </div>
              )}
            </section>
          </div>
        )}

        {/* Tab 6: Stats & Impact */}
        {activeTab === 'stats' && (
          <div className="space-y-6">
            <div className="bg-white border border-slate-200 rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-indigo-600" />
                  <h2 className="text-sm font-bold text-slate-900">
                    Membership: {membership?.hasActivePlus ? 'Campus Plus (Pilot)' : 'Campus Free'}
                  </h2>
                  {membership?.hasActivePlus && (
                    <Badge variant="primary" size="sm">
                      {membership.creditsRemaining} credits
                    </Badge>
                  )}
                </div>
                <p className="text-xs text-slate-500">
                  {membership?.hasActivePlus && membership.activeMembership
                    ? `Active until ${new Date(membership.activeMembership.expiresAt).toLocaleDateString(
                        'en-IN'
                      )}. Curated Plus study materials and session credits unlocked.`
                    : 'All core Marketplace, Mentorship, Notes, and Guide features are permanently free.'}
                </p>
              </div>
              <Link to="/campus-plus" className="shrink-0">
                <Button size="sm" variant="secondary">
                  Manage Pilot Status
                </Button>
              </Link>
            </div>
            <DashboardStats listings={listings} demands={demands} />
          </div>
        )}

        {/* Tab: Notifications */}
        {activeTab === 'notifications' && (
          <NotificationsPanel
            items={notifications}
            unreadCount={unreadNotificationsCount}
            isLoading={notificationsQuery.isLoading}
            onMarkRead={(id) => markReadMutation.mutate(id)}
            onMarkAllRead={() => markAllReadMutation.mutate()}
            isMarkingAll={markAllReadMutation.isPending}
          />
        )}

        {/* Tab 4: Profile & Privacy Settings */}
        {activeTab === 'profile' && <ProfileSettingsForm />}
      </div>
    </PageWrapper>
  );
};
