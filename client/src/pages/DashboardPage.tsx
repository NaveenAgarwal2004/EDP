import React, { useState } from 'react';
import { Link } from 'react-router-dom';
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
} from '@/features/listings';
import { useFulfillDemand, useDeleteDemand } from '@/features/demands';
import { Button } from '@/components/ui';
import { ErrorMessage } from '@/components/common/ErrorMessage';
import {
  BookOpen,
  PlusCircle,
  Clock,
  Sparkles,
  ShieldCheck,
  UserCog,
} from 'lucide-react';

type DashboardTab = 'listings' | 'demands' | 'stats' | 'profile';

export const DashboardPage: React.FC = () => {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState<DashboardTab>('listings');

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

  const listings = listingsData?.data || [];
  const demands = demandsData?.data || [];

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

        {/* Tab 3: Stats & Impact */}
        {activeTab === 'stats' && <DashboardStats listings={listings} demands={demands} />}

        {/* Tab 4: Profile & Privacy Settings */}
        {activeTab === 'profile' && <ProfileSettingsForm />}
      </div>
    </PageWrapper>
  );
};
