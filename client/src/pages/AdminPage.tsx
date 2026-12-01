import React, { useState, useEffect, useCallback } from 'react';
import { PageWrapper } from '@/components/layout/PageWrapper';
import {
  adminApi,
  AdminUsersTable,
  AdminListingsTable,
  AdminReportsTable,
  AdminDemandsTable,
  type AdminUser,
  type AdminListing,
  type AdminDemand,
  type AdminReport,
} from '@/features/admin';
import { Button, Input } from '@/components/ui';
import { Spinner } from '@/components/ui/Spinner';
import {
  Users,
  BookOpen,
  Bookmark,
  ShieldAlert,
  Search,
  RefreshCw,
  ChevronLeft,
  ChevronRight,
  ShieldCheck,
  CheckCircle2,
  AlertTriangle,
} from 'lucide-react';
import { CAMPUSES } from '@/utils/constants';

type AdminTab = 'users' | 'listings' | 'demands' | 'reports';

export const AdminPage: React.FC = () => {
  const [activeTab, setActiveTab] = useState<AdminTab>('reports');
  const [searchTerm, setSearchTerm] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [campusFilter, setCampusFilter] = useState('');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalItems, setTotalItems] = useState(0);

  // Data states
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [listings, setListings] = useState<AdminListing[]>([]);
  const [demands, setDemands] = useState<AdminDemand[]>([]);
  const [reports, setReports] = useState<AdminReport[]>([]);

  // Loading & Action states
  const [isLoading, setIsLoading] = useState(true);
  const [actionMessage, setActionMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(
    null
  );

  // Debounce search
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchTerm);
      setPage(1);
    }, 400);
    return () => clearTimeout(timer);
  }, [searchTerm]);

  const showNotification = (type: 'success' | 'error', text: string) => {
    setActionMessage({ type, text });
    setTimeout(() => {
      setActionMessage(null);
    }, 4000);
  };

  // Fetch data depending on activeTab
  const fetchData = useCallback(async () => {
    setIsLoading(true);
    try {
      const params = {
        page,
        limit: 15,
        q: debouncedSearch || undefined,
        campus: campusFilter || undefined,
      };

      if (activeTab === 'users') {
        const res = await adminApi.getUsers(params);
        setUsers(res.data.items);
        setTotalPages(res.data.pagination.totalPages);
        setTotalItems(res.data.pagination.total);
      } else if (activeTab === 'listings') {
        const res = await adminApi.getListings(params);
        setListings(res.data.items);
        setTotalPages(res.data.pagination.totalPages);
        setTotalItems(res.data.pagination.total);
      } else if (activeTab === 'demands') {
        const res = await adminApi.getDemands(params);
        setDemands(res.data.items);
        setTotalPages(res.data.pagination.totalPages);
        setTotalItems(res.data.pagination.total);
      } else if (activeTab === 'reports') {
        const res = await adminApi.getReports(params);
        setReports(res.data.items);
        setTotalPages(res.data.pagination.totalPages);
        setTotalItems(res.data.pagination.total);
      }
    } catch {
      showNotification('error', 'Failed to load records from server.');
    } finally {
      setIsLoading(false);
    }
  }, [activeTab, page, debouncedSearch, campusFilter]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  // Tab switch resets pagination
  const handleTabChange = (tab: AdminTab) => {
    setActiveTab(tab);
    setPage(1);
    setSearchTerm('');
  };

  // Action handlers
  const handleToggleUserActive = async (id: string) => {
    try {
      const res = await adminApi.toggleUserActive(id);
      setUsers((prev) => prev.map((u) => (u._id === id ? res.data : u)));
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
      const res = await adminApi.toggleUserVerified(id);
      setUsers((prev) => prev.map((u) => (u._id === id ? res.data : u)));
      showNotification(
        'success',
        `User email ${res.data.isEmailVerified ? 'verified' : 'unverified'} successfully.`
      );
    } catch {
      showNotification('error', 'Could not update user verification status.');
    }
  };

  const handleDeleteListing = async (id: string, hard: boolean = false) => {
    const confirmText = hard
      ? 'Permanently delete this listing? This cannot be undone.'
      : 'Remove this listing from public display?';
    if (!window.confirm(confirmText)) return;

    try {
      await adminApi.deleteListing(id, hard);
      setListings((prev) =>
        hard
          ? prev.filter((item) => item._id !== id)
          : prev.map((item) => (item._id === id ? { ...item, isDeleted: true } : item))
      );
      showNotification('success', 'Listing removed from marketplace.');
    } catch {
      showNotification('error', 'Failed to remove listing.');
    }
  };

  const handleResolveReport = async (id: string, status: 'resolved' | 'dismissed') => {
    try {
      const res = await adminApi.resolveReport(id, status);
      setReports((prev) => prev.map((r) => (r._id === id ? res.data : r)));
      showNotification('success', `Report marked as ${status}.`);
    } catch {
      showNotification('error', 'Failed to update report status.');
    }
  };

  const pendingReportsCount = reports.filter((r) => r.status === 'pending').length;

  return (
    <PageWrapper>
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
              onClick={() => fetchData()}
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
        </div>

        {/* Filters & Search Toolbar */}
        <div className="my-6 flex flex-col sm:flex-row items-center justify-between gap-3 bg-slate-50/70 p-3.5 rounded-2xl border border-slate-200">
          <div className="relative w-full sm:w-80">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <Input
              type="text"
              placeholder={`Search ${activeTab}...`}
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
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
        {isLoading ? (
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
              />
            )}

            {activeTab === 'listings' && (
              <AdminListingsTable
                listings={listings}
                onDeleteListing={handleDeleteListing}
              />
            )}

            {activeTab === 'demands' && <AdminDemandsTable demands={demands} />}

            {activeTab === 'users' && (
              <AdminUsersTable
                users={users}
                onToggleActive={handleToggleUserActive}
                onToggleVerify={handleToggleUserVerify}
              />
            )}
          </div>
        )}

        {/* Pagination Bar */}
        {totalPages > 1 && (
          <div className="mt-6 flex items-center justify-between border-t border-slate-200 pt-4">
            <div className="text-xs text-slate-500">
              Showing page <strong>{page}</strong> of <strong>{totalPages}</strong> ({totalItems}{' '}
              results)
            </div>

            <div className="flex items-center gap-1.5">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                disabled={page <= 1 || isLoading}
                className="h-8 px-2.5 text-xs text-slate-700"
              >
                <ChevronLeft className="w-3.5 h-3.5 mr-1" />
                Previous
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                disabled={page >= totalPages || isLoading}
                className="h-8 px-2.5 text-xs text-slate-700"
              >
                Next
                <ChevronRight className="w-3.5 h-3.5 ml-1" />
              </Button>
            </div>
          </div>
        )}
      </div>
    </PageWrapper>
  );
};
