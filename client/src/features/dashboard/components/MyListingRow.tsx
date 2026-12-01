import React from 'react';
import { Link } from 'react-router-dom';
import type { Listing } from '@/types/listing.types';
import { Button } from '@/components/ui';
import { CourseCodeTag } from '@/features/listings/components/CourseCodeTag';
import { ExpiryBadge } from '@/features/listings/components/ExpiryBadge';
import { ListingStatusBadge } from '@/features/listings/components/ListingStatusBadge';
import {
  BookOpen,
  Eye,
  MessageSquare,
  Edit2,
  Trash2,
  CheckCircle2,
  RotateCcw,
  IndianRupee,
} from 'lucide-react';

interface MyListingRowProps {
  listing: Listing;
  onMarkSold: (id: string) => void;
  onRenew: (id: string) => void;
  onDelete: (id: string) => void;
  isMarkingSold?: boolean;
  isRenewing?: boolean;
  isDeleting?: boolean;
}

export const MyListingRow: React.FC<MyListingRowProps> = ({
  listing,
  onMarkSold,
  onRenew,
  onDelete,
  isMarkingSold = false,
  isRenewing = false,
  isDeleting = false,
}) => {
  const listingId = listing.id || listing._id || '';
  const firstPhoto = listing.images && listing.images.length > 0 ? listing.images[0] : null;

  return (
    <div className="bg-white border border-slate-200 rounded-2xl p-4 sm:p-5 shadow-xs hover:shadow-md transition-all flex flex-col md:flex-row md:items-center justify-between gap-4">
      {/* Left: Thumbnail & Book Details */}
      <div className="flex items-start gap-4 min-w-0">
        <Link
          to={`/listings/${listingId}`}
          className="relative w-16 h-20 rounded-xl overflow-hidden bg-slate-50 border border-slate-200 shrink-0 flex items-center justify-center hover:opacity-90 transition-opacity"
        >
          {firstPhoto ? (
            <img src={firstPhoto} alt={listing.title} className="w-full h-full object-cover" />
          ) : (
            <BookOpen className="w-6 h-6 text-indigo-300" />
          )}
        </Link>

        <div className="min-w-0 space-y-1.5 flex-1">
          <div className="flex items-center gap-2 flex-wrap">
            <ListingStatusBadge status={listing.status} />
            <span
              className={`text-[11px] font-semibold px-2 py-0.5 rounded-md ${
                listing.type === 'rent'
                  ? 'bg-sky-50 text-sky-700'
                  : 'bg-indigo-50 text-indigo-700'
              }`}
            >
              {listing.type === 'rent' ? 'Rental' : 'For Sale'}
            </span>
            {listing.courseCode && (
              <CourseCodeTag courseCode={listing.courseCode} semester={listing.semester} />
            )}
          </div>

          <Link to={`/listings/${listingId}`} className="block group">
            <h3 className="font-bold text-slate-900 text-sm sm:text-base truncate group-hover:text-indigo-600 transition-colors">
              {listing.title}
            </h3>
          </Link>

          <p className="text-xs text-slate-500 truncate">by {listing.author}</p>

          {/* Price & Expiry row */}
          <div className="flex items-center gap-4 text-xs pt-0.5 flex-wrap">
            <div className="flex items-center font-extrabold text-indigo-600 text-sm">
              <IndianRupee className="w-3.5 h-3.5 stroke-[2.5]" />
              <span>{listing.price.toLocaleString('en-IN')}</span>
            </div>
            <ExpiryBadge
              expiresAt={listing.expiresAt}
              onRenewClick={() => onRenew(listingId)}
            />
          </div>
        </div>
      </div>

      {/* Right: Metrics & Owner Action Controls */}
      <div className="flex flex-col sm:flex-row md:flex-col lg:flex-row items-stretch sm:items-center gap-3 pt-3 md:pt-0 border-t md:border-t-0 border-slate-100">
        {/* Engagement Stats */}
        <div className="flex items-center gap-3 px-3 py-1.5 bg-slate-50 rounded-xl border border-slate-200 text-xs text-slate-600 justify-center">
          <span className="flex items-center gap-1" title="Page views">
            <Eye className="w-3.5 h-3.5 text-slate-400" />
            <span>{listing.viewCount} views</span>
          </span>
          <span className="text-slate-300">|</span>
          <span className="flex items-center gap-1" title="Inquiries received">
            <MessageSquare className="w-3.5 h-3.5 text-indigo-500" />
            <strong className="text-slate-800">{listing.contactCount}</strong> inquiries
          </span>
        </div>

        {/* Buttons Toolbar */}
        <div className="flex items-center gap-1.5 justify-end">
          {listing.status === 'active' && (
            <Button
              variant="primary"
              size="sm"
              onClick={() => onMarkSold(listingId)}
              isLoading={isMarkingSold}
              leftIcon={<CheckCircle2 className="w-3.5 h-3.5" />}
              className="text-xs h-8 px-2.5"
            >
              Mark Sold
            </Button>
          )}

          <Button
            variant="secondary"
            size="sm"
            onClick={() => onRenew(listingId)}
            isLoading={isRenewing}
            leftIcon={<RotateCcw className="w-3.5 h-3.5" />}
            title="Renew for 60 days"
            className="text-xs h-8 px-2.5"
          >
            Renew
          </Button>

          <Link to={`/listings/${listingId}/edit`}>
            <Button
              variant="ghost"
              size="sm"
              title="Edit listing details"
              className="text-xs text-slate-600 hover:text-indigo-600 h-8 px-2"
            >
              <Edit2 className="w-3.5 h-3.5" />
            </Button>
          </Link>

          <Button
            variant="ghost"
            size="sm"
            onClick={() => {
              if (confirm('Are you sure you want to remove this book listing?')) {
                onDelete(listingId);
              }
            }}
            isLoading={isDeleting}
            title="Delete listing"
            className="text-xs text-red-500 hover:text-red-700 hover:bg-red-50 h-8 px-2"
          >
            <Trash2 className="w-3.5 h-3.5" />
          </Button>
        </div>
      </div>
    </div>
  );
};
