import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Bookmark } from 'lucide-react';
import { useAuth } from '@/features/auth/hooks/AuthContext';
import { useSavedListings, useToggleSaveListing } from '../hooks/useListings';

interface SavedListingButtonProps {
  listingId: string;
  compact?: boolean;
}

export const SavedListingButton: React.FC<SavedListingButtonProps> = ({
  listingId,
  compact = false,
}) => {
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();
  const { data } = useSavedListings(isAuthenticated);
  const toggleMutation = useToggleSaveListing();

  const savedItems = data?.data || [];
  const isSaved = savedItems.some(
    (entry) =>
      entry.listing?.id === listingId ||
      (entry.listing as unknown as { _id?: string })?._id === listingId
  );

  const handleToggle = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }
    toggleMutation.mutate(listingId);
  };

  return (
    <button
      type="button"
      onClick={handleToggle}
      disabled={toggleMutation.isPending}
      aria-label={isSaved ? 'Remove book from saved bookmarks' : 'Save book to bookmarks'}
      aria-pressed={isSaved}
      title={isSaved ? 'Saved' : 'Save bookmark'}
      className={`inline-flex items-center justify-center gap-1.5 rounded-xl border font-semibold transition-all ${
        compact ? 'w-9 h-9 p-0' : 'px-3.5 py-2.5 text-xs min-h-[40px]'
      } ${
        isSaved
          ? 'bg-indigo-50 text-indigo-700 border-indigo-200 hover:bg-indigo-100'
          : 'bg-white text-slate-700 border-slate-300 hover:border-indigo-300 hover:text-indigo-600'
      }`}
    >
      <Bookmark className={`w-4 h-4 ${isSaved ? 'fill-indigo-600 text-indigo-600' : ''}`} />
      {!compact && <span>{isSaved ? 'Saved' : 'Save Book'}</span>}
    </button>
  );
};

