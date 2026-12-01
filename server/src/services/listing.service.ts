import mongoose from 'mongoose';
import Listing, { IListing, ListingStatus } from '../models/Listing.model';
import User from '../models/User.model';
import { ApiError } from '../utils/ApiError';
import { env } from '../config/env';
import { increment } from './stats.service';
import { sendContactNotification } from './email.service';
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

export interface ListingViewerContext {
  campus?: string;
  role?: string;
  isEmailVerified?: boolean;
}

const assertValidObjectId = (id: string, label = 'listing ID'): void => {
  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw new ApiError(400, `Invalid ${label} format`);
  }
};

/**
 * Create a new book listing.
 */
export const createListing = async (
  userId: string,
  campus: string,
  data: CreateListingInput
): Promise<IListing> => {
  const expiresAt = new Date(Date.now() + 60 * 24 * 60 * 60 * 1000);

  const listing = await Listing.create({
    ...data,
    lister: new mongoose.Types.ObjectId(userId),
    campus,
    expiresAt,
    isDeleted: false,
    status: 'active',
  });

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

  let sortOption: Record<string, 1 | -1> = { createdAt: -1 };
  if (options.sort === 'price_asc') {
    sortOption = { price: 1, createdAt: -1 };
  } else if (options.sort === 'price_desc') {
    sortOption = { price: -1, createdAt: -1 };
  } else if (options.sort === 'expiring_soon') {
    sortOption = { expiresAt: 1 };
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
 * Fetch single listing by ID, enforce campus isolation, and increment view count.
 * Contact info is gated: only returned when viewer is verified and seller allows sharing.
 */
export const getListingById = async (
  id: string,
  viewer: ListingViewerContext = {}
): Promise<Record<string, unknown>> => {
  assertValidObjectId(id);

  const existing = await Listing.findOne({ _id: id, isDeleted: false }).select('campus').lean();
  if (!existing) {
    throw new ApiError(404, 'Listing not found or has been removed');
  }

  const expectedCampus = viewer.campus || env.DEFAULT_CAMPUS_NAME;
  if (viewer.role !== 'admin' && existing.campus !== expectedCampus) {
    throw new ApiError(403, 'Access denied: listing belongs to a different campus');
  }

  const listing = await Listing.findOneAndUpdate(
    { _id: id, isDeleted: false },
    { $inc: { viewCount: 1 } },
    { returnDocument: 'after' }
  ).populate('lister', 'name phone email campus section showPhone showEmail');

  if (!listing) {
    throw new ApiError(404, 'Listing not found or has been removed');
  }

  const listingObj = listing.toObject() as unknown as Record<string, unknown>;
  const includeContact = Boolean(viewer.isEmailVerified);

  if (listingObj.lister && typeof listingObj.lister === 'object') {
    const lister = listingObj.lister as Record<string, unknown>;
    const allowPhone = lister.showPhone !== false;
    const allowEmail = lister.showEmail !== false;

    if (!includeContact || !allowPhone) {
      delete lister.phone;
    }
    if (!includeContact || !allowEmail) {
      delete lister.email;
    }
    delete lister.showPhone;
    delete lister.showEmail;
  }

  return listingObj;
};

/**
 * Record explicit contact intent from a verified same-campus buyer and notify seller.
 */
export const recordContactIntent = async (
  listingId: string,
  buyerId: string,
  buyerCampus: string,
  buyerRole: string
): Promise<void> => {
  assertValidObjectId(listingId);

  const listing = await Listing.findOne({ _id: listingId, isDeleted: false }).populate(
    'lister',
    'name email phone showPhone'
  );

  if (!listing) {
    throw new ApiError(404, 'Listing not found');
  }

  if (buyerRole !== 'admin' && listing.campus !== buyerCampus) {
    throw new ApiError(403, 'Access denied: cannot contact listers from another campus');
  }

  listing.contactCount += 1;
  await listing.save();

  const lister = listing.lister as unknown as {
    name?: string;
    email?: string;
  };
  const buyer = await User.findById(buyerId).select('name phone showPhone').lean();

  if (lister?.email) {
    const shareBuyerPhone = buyer?.showPhone !== false ? buyer?.phone : undefined;
    sendContactNotification(
      lister.email,
      lister.name || 'Student',
      listing.title,
      buyer?.name || 'A fellow student',
      shareBuyerPhone
    );
  }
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
  assertValidObjectId(id);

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
  assertValidObjectId(id);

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
 * Update status of a listing.
 * V2 Integrity: Unilateral 'sold' marking does NOT increment totalExchanges or estimatedSavings;
 * completed impact counters increment only via dual-confirmed ExchangeConfirmation records.
 */
export const markStatus = async (
  id: string,
  userId: string,
  userRole: string,
  newStatus: ListingStatus
): Promise<IListing> => {
  assertValidObjectId(id);

  const listing = await Listing.findOne({ _id: id, isDeleted: false });
  if (!listing) {
    throw new ApiError(404, 'Listing not found');
  }

  if (listing.lister.toString() !== userId && userRole !== 'admin') {
    throw new ApiError(403, 'You are not authorized to modify this listing');
  }

  listing.status = newStatus;
  if (newStatus === 'sold' || newStatus === 'expired') {
    listing.availabilityStatus = 'unavailable';
  } else if (newStatus === 'active' && listing.bookedRanges.length === 0) {
    listing.availabilityStatus = 'available';
  }
  await listing.save();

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
  assertValidObjectId(id);

  const listing = await Listing.findOne({ _id: id, isDeleted: false });
  if (!listing) {
    throw new ApiError(404, 'Listing not found');
  }

  if (listing.lister.toString() !== userId && userRole !== 'admin') {
    throw new ApiError(403, 'You are not authorized to renew this listing');
  }

  listing.expiresAt = new Date(Date.now() + 60 * 24 * 60 * 60 * 1000);
  listing.expiryReminderSentAt = null;
  listing.status = 'active';
  await listing.save();

  return listing;
};
