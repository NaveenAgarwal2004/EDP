import React from 'react';
import type { Listing } from '@/types/listing.types';
import { ListingCard } from './ListingCard';
import { LoadingSkeleton } from '@/components/common/LoadingSkeleton';
import { EmptyState } from '@/components/common/EmptyState';
import { BookOpen } from 'lucide-react';

interface ListingGridProps {
  listings: Listing[];
  isLoading: boolean;
  emptyTitle?: string;
  emptyDescription?: string;
  emptyActionLabel?: string;
  emptyActionHref?: string;
}

export const ListingGrid: React.FC<ListingGridProps> = ({
  listings,
  isLoading,
  emptyTitle = 'No Textbooks Found',
  emptyDescription = 'There are no textbook listings matching your campus or filter criteria right now.',
  emptyActionLabel = 'Post the First Book',
  emptyActionHref = '/add-listing',
}) => {
  if (isLoading) {
    return <LoadingSkeleton count={8} type="card" />;
  }

  if (listings.length === 0) {
    return (
      <EmptyState
        title={emptyTitle}
        description={emptyDescription}
        icon={<BookOpen className="w-7 h-7 text-indigo-500" />}
        action={{
          label: emptyActionLabel,
          href: emptyActionHref,
        }}
      />
    );
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
      {listings.map((listing) => (
        <ListingCard
          key={listing.id || (listing as unknown as { _id: string })._id}
          listing={listing}
        />
      ))}
    </div>
  );
};
