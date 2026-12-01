import mongoose from 'mongoose';
import Listing from '../models/Listing.model';
import SavedListing from '../models/SavedListing.model';
import { ApiError } from '../utils/ApiError';

/**
 * Toggle bookmark state for a campus-scoped listing.
 */
export const toggleSavedListing = async (
  userId: string,
  campus: string,
  role: string,
  listingId: string
): Promise<{ saved: boolean; listingId: string }> => {
  if (!mongoose.Types.ObjectId.isValid(listingId)) {
    throw new ApiError(400, 'Invalid listing ID format');
  }

  const listing = await Listing.findOne({ _id: listingId, isDeleted: false })
    .select('campus')
    .lean();
  if (!listing) {
    throw new ApiError(404, 'Listing not found');
  }

  if (role !== 'admin' && listing.campus !== campus) {
    throw new ApiError(403, 'Access denied: cannot save a listing from a different campus');
  }

  const existing = await SavedListing.findOne({ user: userId, listing: listingId });
  if (existing) {
    await existing.deleteOne();
    return { saved: false, listingId };
  }

  await SavedListing.create({
    user: new mongoose.Types.ObjectId(userId),
    listing: new mongoose.Types.ObjectId(listingId),
    campus: listing.campus,
  });

  return { saved: true, listingId };
};

/**
 * Fetch saved (bookmarked) listings for the current authenticated student within their campus.
 */
export const getSavedListings = async (
  userId: string,
  campus: string
): Promise<Record<string, unknown>[]> => {
  const savedDocs = await SavedListing.find({ user: userId })
    .sort({ createdAt: -1 })
    .populate({
      path: 'listing',
      match: { isDeleted: false, campus },
      populate: { path: 'lister', select: 'name campus' },
    })
    .lean();

  return savedDocs
    .filter((doc) => Boolean(doc.listing))
    .map((doc) => ({
      savedId: doc._id,
      savedAt: doc.createdAt,
      listing: doc.listing,
    }));
};

