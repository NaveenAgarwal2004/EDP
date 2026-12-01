import mongoose from 'mongoose';
import Listing, { IListing, ListingStatus } from '../models/Listing.model';
import { ApiError } from '../utils/ApiError';
import { increment, incrementSavings } from './stats.service';
import { CreateListingInput, UpdateListingInput } from '../schemas/listing.schema';

export interface ListingsQueryOptions {
  page?: number;
  limit?: number;
  campus: string;
  courseCode?: string;
  condition?: string;
  type?: string;
  sort?: string;
}

export interface PaginatedListingsResult {
  items: IListing[];
  pagination: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
    hasNext: boolean;
    hasPrev: boolean;
  };
}

/**
 * Create a new book listing.
 * Sets campus from user session, expiresAt = 60 days, and increments totalListings counter.
 */
export const createListing = async (
  userId: string,
  campus: string,
  data: CreateListingInput
): Promise<IListing> => {
  const expiresAt = new Date(Date.now() + 60 * 24 * 60 * 60 * 1000); // 60 days

  const listing = await Listing.create({
    ...data,
    lister: new mongoose.Types.ObjectId(userId),
    campus,
    expiresAt,
    isDeleted: false,
    status: 'active',
  });

  // Increment platform listings stat (fire-and-forget)
  increment('totalListings');

  return listing;
};

/**
 * Fetch active, campus-scoped listings with pagination and optional filters.
 */
export const getListings = async (
  options: ListingsQueryOptions
): Promise<PaginatedListingsResult> => {
  const page = Math.max(1, options.page || 1);
  const limit = Math.min(50, Math.max(1, options.limit || 12));
  const skip = (page - 1) * limit;

  // Campus-scoped query per RULES.md
  const query: Record<string, unknown> = {
    campus: options.campus,
    status: 'active',
    isDeleted: false,
  };

  if (options.courseCode) {
    query.courseCode = options.courseCode.toUpperCase().trim();
  }
  if (options.condition) {
    query.condition = options.condition;
  }
  if (options.type) {
    query.type = options.type;
  }

  // Sort option
  let sortOption: Record<string, 1 | -1> = { createdAt: -1 };
  if (options.sort === 'price_asc') {
    sortOption = { price: 1 };
  } else if (options.sort === 'price_desc') {
    sortOption = { price: -1 };
  }

  const [items, total] = await Promise.all([
    Listing.find(query)
      .sort(sortOption)
      .skip(skip)
      .limit(limit)
      .populate('lister', 'name campus')
      .lean(),
    Listing.countDocuments(query),
  ]);

  const totalPages = Math.ceil(total / limit);

  return {
    items: items as unknown as IListing[],
    pagination: {
      total,
      page,
      limit,
      totalPages,
      hasNext: page < totalPages,
      hasPrev: page > 1,
    },
  };
};

/**
 * Fetch single listing by ID and increment view count.
 * Contact info is gated: only returned when includeContact === true.
 */
export const getListingById = async (
  id: string,
  includeContact = false
): Promise<Record<string, unknown>> => {
  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw new ApiError(400, 'Invalid listing ID format');
  }

  const listing = await Listing.findOneAndUpdate(
    { _id: id, isDeleted: false },
    { $inc: { viewCount: 1 } },
    { new: true }
  ).populate('lister', 'name phone email campus section');

  if (!listing) {
    throw new ApiError(404, 'Listing not found or has been removed');
  }

  const listingObj = (listing.toObject() as unknown) as Record<string, unknown>;

  if (includeContact) {
    // Increment contactCount (fire-and-forget)
    Listing.findByIdAndUpdate(id, { $inc: { contactCount: 1 } }).exec();
  } else if (listingObj.lister && typeof listingObj.lister === 'object') {
    // Hide private contact info for unverified or guest requests
    const lister = listingObj.lister as Record<string, unknown>;
    delete lister.phone;
    delete lister.email;
  }

  return listingObj;
};

/**
 * Fetch all listings owned by the logged-in user (including non-active ones).
 */
export const getMyListings = async (userId: string): Promise<IListing[]> => {
  return Listing.find({
    lister: new mongoose.Types.ObjectId(userId),
    isDeleted: false,
  })
    .sort({ createdAt: -1 })
    .lean() as unknown as Promise<IListing[]>;
};

/**
 * Update a listing with ownership verification.
 */
export const updateListing = async (
  id: string,
  userId: string,
  userRole: string,
  data: UpdateListingInput
): Promise<IListing> => {
  const listing = await Listing.findOne({ _id: id, isDeleted: false });
  if (!listing) {
    throw new ApiError(404, 'Listing not found');
  }

  if (listing.lister.toString() !== userId && userRole !== 'admin') {
    throw new ApiError(403, 'You are not authorized to update this listing');
  }

  Object.assign(listing, data);
  await listing.save();

  return listing;
};

/**
 * Soft delete a listing with ownership verification.
 */
export const softDeleteListing = async (
  id: string,
  userId: string,
  userRole: string
): Promise<void> => {
  const listing = await Listing.findOne({ _id: id, isDeleted: false });
  if (!listing) {
    throw new ApiError(404, 'Listing not found');
  }

  if (listing.lister.toString() !== userId && userRole !== 'admin') {
    throw new ApiError(403, 'You are not authorized to delete this listing');
  }

  listing.isDeleted = true;
  listing.deletedAt = new Date();
  await listing.save();
};

/**
 * Update status of a listing (e.g. marked as 'sold').
 * Increments totalExchanges and estimatedSavings if sold.
 */
export const markStatus = async (
  id: string,
  userId: string,
  userRole: string,
  newStatus: ListingStatus
): Promise<IListing> => {
  const listing = await Listing.findOne({ _id: id, isDeleted: false });
  if (!listing) {
    throw new ApiError(404, 'Listing not found');
  }

  if (listing.lister.toString() !== userId && userRole !== 'admin') {
    throw new ApiError(403, 'You are not authorized to modify this listing');
  }

  const previousStatus = listing.status;
  listing.status = newStatus;
  await listing.save();

  // If marked as sold, update platform stats
  if (newStatus === 'sold' && previousStatus !== 'sold') {
    increment('totalExchanges');
    incrementSavings(listing.price);
  }

  return listing;
};

/**
 * Renew listing by extending expiresAt to now + 60 days and setting status to 'active'.
 */
export const renewListing = async (
  id: string,
  userId: string,
  userRole: string
): Promise<IListing> => {
  const listing = await Listing.findOne({ _id: id, isDeleted: false });
  if (!listing) {
    throw new ApiError(404, 'Listing not found');
  }

  if (listing.lister.toString() !== userId && userRole !== 'admin') {
    throw new ApiError(403, 'You are not authorized to renew this listing');
  }

  listing.expiresAt = new Date(Date.now() + 60 * 24 * 60 * 60 * 1000);
  listing.status = 'active';
  await listing.save();

  return listing;
};
