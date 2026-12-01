import React from 'react';
import { Link } from 'react-router-dom';
import type { Listing } from '@/types/listing.types';
import { CourseCodeTag } from './CourseCodeTag';
import { SavedListingButton } from './SavedListingButton';
import { Badge } from '@/components/ui/Badge';
import { BookOpen, MapPin, IndianRupee } from 'lucide-react';

interface ListingCardProps {
  listing: Listing;
}

export const ListingCard: React.FC<ListingCardProps> = ({ listing }) => {
  const listingId = listing.id || (listing as unknown as { _id: string })._id;
  const coverImage = listing.images && listing.images.length > 0 ? listing.images[0] : null;

  const conditionVariantMap = {
    New: 'info' as const,
    Good: 'primary' as const,
    Acceptable: 'warning' as const,
  };

  const typeBadge =
    listing.type === 'donate'
      ? { label: 'Free Donation', className: 'bg-emerald-600/90 text-white' }
      : listing.type === 'rent'
      ? { label: 'For Rent', className: 'bg-sky-500/90 text-white' }
      : { label: 'For Sale', className: 'bg-indigo-600/90 text-white' };

  const savingsPct =
    listing.referenceMrp && listing.referenceMrp > listing.price && listing.price >= 0
      ? Math.round(((listing.referenceMrp - listing.price) / listing.referenceMrp) * 100)
      : null;

  return (
    <Link
      to={`/listings/${listingId}`}
      className="group bg-white border border-slate-200 rounded-xl overflow-hidden shadow-sm hover:shadow-md transition-all duration-200 flex flex-col justify-between"
    >
      <div>
        {/* Cover Image or BookOpen Placeholder */}
        <div className="relative aspect-[4/3] bg-indigo-50/60 overflow-hidden">
          {coverImage ? (
            <img
              src={coverImage}
              alt={listing.title}
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
              loading="lazy"
            />
          ) : (
            <div className="w-full h-full flex flex-col items-center justify-center text-indigo-400 bg-gradient-to-br from-indigo-50 to-slate-100">
              <BookOpen className="w-12 h-12 stroke-[1.5]" />
              <span className="text-[11px] font-medium text-slate-400 mt-1">No cover photo</span>
            </div>
          )}

          {/* Bookmark Toggle */}
          <div className="absolute top-2.5 left-2.5">
            <SavedListingButton listingId={listingId} compact />
          </div>

          {/* Type Badge Floating on Cover */}
          <div className="absolute top-2.5 right-2.5">
            <span
              className={`text-xs font-semibold px-2.5 py-1 rounded-full shadow-sm backdrop-blur-md ${typeBadge.className}`}
            >
              {typeBadge.label}
            </span>
          </div>
        </div>

        {/* Content Body */}
        <div className="p-4 space-y-2.5">
          {listing.courseCode && (
            <div>
              <CourseCodeTag courseCode={listing.courseCode} semester={listing.semester} />
            </div>
          )}

          <div className="space-y-0.5">
            <h3
              title={listing.title}
              className="font-semibold text-slate-900 text-sm leading-snug line-clamp-1 group-hover:text-indigo-600 transition-colors"
            >
              {listing.title}
            </h3>
            <p title={listing.author} className="text-xs text-slate-500 line-clamp-1">
              by {listing.author}
            </p>
          </div>

          <div className="flex items-center justify-between pt-1">
            {listing.type === 'donate' ? (
              <span className="text-sm font-extrabold text-emerald-700">Free (₹0)</span>
            ) : (
              <div className="flex items-center text-base font-bold text-indigo-600">
                <IndianRupee className="w-4 h-4 stroke-[2.5]" />
                <span>{listing.price.toLocaleString('en-IN')}</span>
                {listing.type === 'rent' && (
                  <span className="text-xs text-slate-400 font-normal ml-0.5">
                    /{listing.rentalRatePeriod === 'week' ? 'wk' : listing.rentalRatePeriod === 'month' ? 'mo' : 'sem'}
                  </span>
                )}
              </div>
            )}

            <Badge variant={conditionVariantMap[listing.condition] || 'neutral'}>
              {listing.condition}
            </Badge>
          </div>

          {savingsPct !== null && savingsPct > 0 && listing.referenceSource && (
            <div className="text-[11px] font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200/70 rounded-md px-2 py-0.5 inline-block">
              Save {savingsPct}% vs {listing.referenceSource}
            </div>
          )}
        </div>
      </div>

      {/* Footer Location Pin */}
      <div className="px-4 pb-3 pt-1 border-t border-slate-100 flex items-center justify-between text-xs text-slate-400">
        <span className="flex items-center gap-1 truncate max-w-[180px]">
          <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
          <span className="truncate">{listing.location || 'Campus'}</span>
        </span>
        <span className="text-[11px] text-slate-400 shrink-0 font-medium">
          {listing.lister?.name?.split(' ')[0] || 'Student'}
        </span>
      </div>
    </Link>
  );
};
