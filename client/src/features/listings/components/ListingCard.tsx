import React from 'react';
import { Link } from 'react-router-dom';
import type { Listing } from '@/types/listing.types';
import { CourseCodeTag } from './CourseCodeTag';
import { Badge } from '@/components/ui/Badge';
import { BookOpen, MapPin, IndianRupee } from 'lucide-react';

interface ListingCardProps {
  listing: Listing;
}

export const ListingCard: React.FC<ListingCardProps> = ({ listing }) => {
  const coverImage = listing.images && listing.images.length > 0 ? listing.images[0] : null;

  const conditionVariantMap = {
    New: 'info' as const,
    Good: 'primary' as const,
    Acceptable: 'warning' as const,
  };

  return (
    <Link
      to={`/listings/${listing.id || (listing as unknown as { _id: string })._id}`}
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

          {/* Type Badge Floating on Cover */}
          <div className="absolute top-2.5 right-2.5">
            <span
              className={`text-xs font-semibold px-2.5 py-1 rounded-full shadow-sm backdrop-blur-md ${
                listing.type === 'rent'
                  ? 'bg-sky-500/90 text-white'
                  : 'bg-indigo-600/90 text-white'
              }`}
            >
              {listing.type === 'rent' ? 'For Rent' : 'For Sale'}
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
            <div className="flex items-center text-base font-bold text-indigo-600">
              <IndianRupee className="w-4 h-4 stroke-[2.5]" />
              <span>{listing.price.toLocaleString('en-IN')}</span>
              {listing.type === 'rent' && (
                <span className="text-xs text-slate-400 font-normal ml-0.5">/sem</span>
              )}
            </div>

            <Badge variant={conditionVariantMap[listing.condition] || 'neutral'}>
              {listing.condition}
            </Badge>
          </div>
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
