import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import type { DemandPost } from '@/types/demand.types';
import { useAuth } from '@/features/auth/hooks/AuthContext';
import { demandApi } from '../services/demandApi';
import { CourseCodeTag } from '@/features/listings/components/CourseCodeTag';
import { Button } from '@/components/ui';
import { buildWhatsAppDemandResponseLink } from '@/utils/buildWhatsAppLink';
import {
  MessageCircle,
  CheckCircle2,
  Trash2,
  IndianRupee,
  Clock,
  User,
  ShieldAlert,
  Sparkles,
  ExternalLink,
} from 'lucide-react';
import { Link } from 'react-router-dom';

interface DemandCardProps {
  demand: DemandPost;
  onFulfill?: (id: string) => void;
  onDelete?: (id: string) => void;
  isFulfilling?: boolean;
  isDeleting?: boolean;
}

export const DemandCard: React.FC<DemandCardProps> = ({
  demand,
  onFulfill,
  onDelete,
  isFulfilling = false,
  isDeleting = false,
}) => {
  const { user, isAuthenticated } = useAuth();

  const demandId = demand.id || demand._id || '';
  const [showMatches, setShowMatches] = useState(false);

  const matchesQuery = useQuery({
    queryKey: ['demand-matches', demandId],
    queryFn: () => demandApi.getDemandMatches(demandId),
    enabled: showMatches && Boolean(demandId),
  });

  const requester = demand.requester;
  const isOwner =
    user && requester && (user.id === requester.id || user.id === requester._id);

  const requesterPhone = requester?.phone;
  const whatsappUrl = requesterPhone
    ? buildWhatsAppDemandResponseLink(requesterPhone, demand.bookTitle, user?.name)
    : null;

  const [now] = React.useState(() => Date.now());

  const timeAgo = (dateStr: string) => {
    const diff = now - new Date(dateStr).getTime();
    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    if (days <= 0) return 'Today';
    if (days === 1) return 'Yesterday';
    return `${days} days ago`;
  };

  return (
    <div className="bg-white border border-amber-200/90 rounded-2xl p-5 shadow-xs hover:shadow-md transition-all relative overflow-hidden border-l-4 border-l-amber-500 flex flex-col justify-between space-y-4">
      {/* Top Header Row */}
      <div className="space-y-2">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5 flex-wrap">
            {demand.courseCode && (
              <CourseCodeTag courseCode={demand.courseCode} semester={demand.semester} />
            )}
            {demand.status === 'fulfilled' ? (
              <span className="px-2 py-0.5 rounded-full text-xs font-semibold bg-emerald-100 text-emerald-800 border border-emerald-200 flex items-center gap-1">
                <CheckCircle2 className="w-3 h-3" />
                <span>Found & Fulfilled</span>
              </span>
            ) : (
              <span className="px-2 py-0.5 rounded-full text-xs font-semibold bg-amber-100/80 text-amber-800 border border-amber-200 flex items-center gap-1">
                <Clock className="w-3 h-3" />
                <span>Looking for book</span>
              </span>
            )}
          </div>

          <span className="text-[11px] text-slate-400 font-medium shrink-0">
            {timeAgo(demand.createdAt)}
          </span>
        </div>

        {/* Book Title */}
        <h3 className="text-base sm:text-lg font-bold text-slate-900 leading-snug">
          {demand.bookTitle}
        </h3>

        {/* Budget info */}
        <div className="flex items-center gap-1 text-xs text-slate-600 font-medium">
          <span className="text-slate-400">Target Budget:</span>
          {demand.maxBudget ? (
            <span className="font-bold text-amber-700 flex items-center">
              <IndianRupee className="w-3 h-3 stroke-[2.5]" />
              <span>Up to ₹{demand.maxBudget.toLocaleString('en-IN')}</span>
            </span>
          ) : (
            <span className="text-slate-700 font-medium">Negotiable / Open to offers</span>
          )}
        </div>
      </div>

      {/* Requester & Action Bottom Section */}
      <div className="pt-3 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        {/* Requester Info */}
        <div className="flex items-center gap-2 text-xs text-slate-500">
          <div className="w-6 h-6 rounded-full bg-slate-100 text-slate-600 flex items-center justify-center font-bold text-[10px] shrink-0">
            {requester?.name ? requester.name.charAt(0).toUpperCase() : <User className="w-3 h-3" />}
          </div>
          <span className="truncate">
            <strong className="text-slate-700 font-medium">{requester?.name || 'Fellow Student'}</strong>
            {' · '}{demand.campus}
          </span>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center gap-2">
          {isOwner ? (
            <>
              {demand.status === 'open' && (
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => onFulfill && onFulfill(demandId)}
                  isLoading={isFulfilling}
                  leftIcon={<CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />}
                  className="text-xs h-8"
                >
                  Mark Fulfilled
                </Button>
              )}
              <Button
                variant="ghost"
                size="sm"
                onClick={() => {
                  if (confirm('Delete this book request?') && onDelete) {
                    onDelete(demandId);
                  }
                }}
                isLoading={isDeleting}
                className="text-xs text-red-500 hover:text-red-700 hover:bg-red-50 h-8 px-2"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </Button>
            </>
          ) : demand.status === 'fulfilled' ? (
            <span className="text-xs text-slate-400 font-medium">Request closed</span>
          ) : !isAuthenticated ? (
            <Link to="/login">
              <Button variant="secondary" size="sm" className="text-xs h-8">
                Sign in to Respond
              </Button>
            </Link>
          ) : !user?.isEmailVerified ? (
            <Link to="/verify-otp" state={{ email: user?.email }}>
              <Button variant="secondary" size="sm" className="text-xs h-8 text-amber-700">
                <ShieldAlert className="w-3.5 h-3.5 mr-1 text-amber-600" />
                Verify to Respond
              </Button>
            </Link>
          ) : whatsappUrl ? (
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#25D366] hover:bg-[#1da851] text-white font-semibold text-xs transition-colors shadow-xs"
            >
              <MessageCircle className="w-3.5 h-3.5" />
              <span>I Have This Book</span>
            </a>
          ) : (
            <span className="text-xs text-slate-400 italic">No phone number attached</span>
          )}
        </div>
      </div>

      {/* Deterministic Demand-to-Listing Matches */}
      <div className="pt-2 border-t border-slate-100 space-y-2">
        <button
          type="button"
          onClick={() => setShowMatches((prev) => !prev)}
          className="text-xs font-semibold text-indigo-600 hover:text-indigo-700 inline-flex items-center gap-1"
        >
          <Sparkles className="w-3.5 h-3.5" />
          <span>{showMatches ? 'Hide Matching Books' : 'Find Matching Books on Campus'}</span>
        </button>

        {showMatches && (
          <div className="bg-slate-50 border border-slate-200 rounded-xl p-3 space-y-2 text-xs">
            {matchesQuery.isLoading ? (
              <p className="text-slate-500">Scanning campus listings...</p>
            ) : matchesQuery.isError ? (
              <p className="text-rose-600">Could not check matching listings right now.</p>
            ) : (matchesQuery.data?.data || []).length === 0 ? (
              <p className="text-slate-500">No active campus listings match this request yet.</p>
            ) : (
              (matchesQuery.data?.data || []).map((match) => {
                const matchId = match.listing.id || (match.listing as unknown as { _id: string })._id;
                return (
                  <Link
                    key={matchId}
                    to={`/listings/${matchId}`}
                    className="flex items-center justify-between gap-2 p-2 rounded-lg bg-white border border-slate-200 hover:border-indigo-300 transition-colors"
                  >
                    <div className="min-w-0">
                      <div className="font-semibold text-slate-800 truncate">
                        {match.listing.title}
                      </div>
                      <div className="text-[11px] text-slate-500 truncate">
                        {match.matchReasons.join(' · ')}
                      </div>
                    </div>
                    <span className="inline-flex items-center gap-1 font-bold text-indigo-600 shrink-0">
                      {match.listing.type === 'donate'
                        ? 'Free'
                        : `₹${match.listing.price.toLocaleString('en-IN')}`}
                      <ExternalLink className="w-3 h-3" />
                    </span>
                  </Link>
                );
              })
            )}
          </div>
        )}
      </div>
    </div>
  );
};
