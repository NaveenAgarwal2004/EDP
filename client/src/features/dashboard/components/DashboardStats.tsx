import React from 'react';
import type { Listing } from '@/types/listing.types';
import type { DemandPost } from '@/types/demand.types';
import { BookOpen, Users, CheckCircle2, IndianRupee, Eye, Sparkles } from 'lucide-react';

interface DashboardStatsProps {
  listings: Listing[];
  demands: DemandPost[];
}

export const DashboardStats: React.FC<DashboardStatsProps> = ({ listings, demands }) => {
  const activeCount = listings.filter((l) => l.status === 'active').length;
  const soldCount = listings.filter((l) => l.status === 'sold').length;
  const totalViews = listings.reduce((acc, l) => acc + (l.viewCount || 0), 0);
  const totalContacts = listings.reduce((acc, l) => acc + (l.contactCount || 0), 0);
  const totalEarnings = listings
    .filter((l) => l.status === 'sold')
    .reduce((acc, l) => acc + (l.price || 0), 0);

  const openDemandsCount = demands.filter((d) => d.status === 'open').length;

  return (
    <div className="space-y-6">
      {/* Overview Stat Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Active Listings */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs space-y-2">
          <div className="flex items-center justify-between text-indigo-600">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Active Listings
            </span>
            <div className="w-8 h-8 rounded-lg bg-indigo-50 flex items-center justify-center">
              <BookOpen className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl sm:text-3xl font-extrabold text-slate-900">
            {activeCount}
          </div>
          <p className="text-[11px] text-slate-400">
            {listings.length} total books posted
          </p>
        </div>

        {/* Contacts Received */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs space-y-2">
          <div className="flex items-center justify-between text-sky-600">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Inquiries
            </span>
            <div className="w-8 h-8 rounded-lg bg-sky-50 flex items-center justify-center">
              <Users className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl sm:text-3xl font-extrabold text-slate-900">
            {totalContacts}
          </div>
          <p className="text-[11px] text-slate-400 flex items-center gap-1">
            <Eye className="w-3 h-3 text-slate-400" />
            <span>{totalViews} listing views</span>
          </p>
        </div>

        {/* Successful Exchanges */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs space-y-2">
          <div className="flex items-center justify-between text-emerald-600">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Books Sold
            </span>
            <div className="w-8 h-8 rounded-lg bg-emerald-50 flex items-center justify-center">
              <CheckCircle2 className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl sm:text-3xl font-extrabold text-slate-900">
            {soldCount}
          </div>
          <p className="text-[11px] text-slate-400">
            {openDemandsCount} active book requests
          </p>
        </div>

        {/* Value Recovered */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs space-y-2">
          <div className="flex items-center justify-between text-amber-600">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Value Exchanged
            </span>
            <div className="w-8 h-8 rounded-lg bg-amber-50 flex items-center justify-center">
              <IndianRupee className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl sm:text-3xl font-extrabold text-indigo-600 flex items-center">
            <IndianRupee className="w-6 h-6 stroke-[2.5]" />
            <span>{totalEarnings.toLocaleString('en-IN')}</span>
          </div>
          <p className="text-[11px] text-slate-400">
            Recovered directly from campus peers
          </p>
        </div>
      </div>

      {/* Campus Impact Card */}
      <div className="bg-gradient-to-r from-indigo-50 via-white to-sky-50 border border-indigo-100 rounded-2xl p-6 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <div className="w-12 h-12 rounded-xl bg-indigo-600 text-white flex items-center justify-center shrink-0 shadow-sm">
            <Sparkles className="w-6 h-6" />
          </div>
          <div className="space-y-0.5">
            <h4 className="text-sm font-bold text-slate-900">Peer-to-Peer Campus Impact</h4>
            <p className="text-xs text-slate-500 max-w-md">
              Every book you sell or rent keeps course materials accessible and saves your juniors up to 60% compared to new retail store editions.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
