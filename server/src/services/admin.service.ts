import User, { type IUser } from '../models/User.model';
import Listing, { type IListing } from '../models/Listing.model';
import DemandPost, { type IDemandPost } from '../models/DemandPost.model';
import Report, { type IReport, type ReportReason } from '../models/Report.model';
import { ApiError } from '../utils/ApiError';

export interface AdminPaginationOptions {
  page?: number;
  limit?: number;
  q?: string;
  campus?: string;
  status?: string;
}

export interface AdminPaginatedResult<T> {
  items: T[];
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
 * Fetch all users with search and pagination (Admin only).
 */
export const getAllUsers = async (
  options: AdminPaginationOptions
): Promise<AdminPaginatedResult<IUser>> => {
  const page = Math.max(1, Number(options.page) || 1);
  const limit = Math.min(50, Math.max(1, Number(options.limit) || 20));
  const skip = (page - 1) * limit;

  const filter: Record<string, any> = {};

  if (options.campus) {
    filter.campus = options.campus;
  }

  if (options.q) {
    const regex = new RegExp(options.q.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
    filter.$or = [{ name: regex }, { email: regex }, { phone: regex }];
  }

  const [items, total] = await Promise.all([
    User.find(filter)
      .select('-passwordHash -emailVerifyOtp -emailVerifyOtpExpiry -passwordResetToken -passwordResetExpiry')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit),
    User.countDocuments(filter),
  ]);

  const totalPages = Math.ceil(total / limit);

  return {
    items,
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
 * Toggle user active/deactivated state.
 */
export const toggleUserActive = async (userId: string): Promise<IUser> => {
  const user = await User.findById(userId);
  if (!user) {
    throw new ApiError(404, 'User not found');
  }

  user.isActive = !user.isActive;
  await user.save();
  return user;
};

/**
 * Manually toggle email verification (edge cases).
 */
export const toggleUserVerified = async (userId: string): Promise<IUser> => {
  const user = await User.findById(userId);
  if (!user) {
    throw new ApiError(404, 'User not found');
  }

  user.isEmailVerified = !user.isEmailVerified;
  await user.save();
  return user;
};

/**
 * Fetch all listings across the platform (Admin only).
 */
export const getAllListingsAdmin = async (
  options: AdminPaginationOptions
): Promise<AdminPaginatedResult<IListing>> => {
  const page = Math.max(1, Number(options.page) || 1);
  const limit = Math.min(50, Math.max(1, Number(options.limit) || 20));
  const skip = (page - 1) * limit;

  const filter: Record<string, any> = {};

  if (options.campus) {
    filter.campus = options.campus;
  }

  if (options.status) {
    filter.status = options.status;
  }

  if (options.q) {
    const regex = new RegExp(options.q.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
    filter.$or = [{ title: regex }, { author: regex }, { courseCode: regex }, { isbn: regex }];
  }

  const [items, total] = await Promise.all([
    Listing.find(filter)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .populate('lister', 'name email phone campus'),
    Listing.countDocuments(filter),
  ]);

  const totalPages = Math.ceil(total / limit);

  return {
    items,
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
 * Admin force-remove listing.
 */
export const adminDeleteListing = async (
  listingId: string,
  hardDelete: boolean = false
): Promise<void> => {
  if (hardDelete) {
    await Listing.findByIdAndDelete(listingId);
    return;
  }

  const listing = await Listing.findById(listingId);
  if (!listing) {
    throw new ApiError(404, 'Listing not found');
  }

  listing.isDeleted = true;
  listing.deletedAt = new Date();
  await listing.save();
};

/**
 * Fetch all demand posts across campuses (Admin only).
 */
export const getAllDemandsAdmin = async (
  options: AdminPaginationOptions
): Promise<AdminPaginatedResult<IDemandPost>> => {
  const page = Math.max(1, Number(options.page) || 1);
  const limit = Math.min(50, Math.max(1, Number(options.limit) || 20));
  const skip = (page - 1) * limit;

  const filter: Record<string, any> = {};

  if (options.campus) {
    filter.campus = options.campus;
  }

  if (options.status) {
    filter.status = options.status;
  }

  const [items, total] = await Promise.all([
    DemandPost.find(filter)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .populate('requester', 'name email phone campus'),
    DemandPost.countDocuments(filter),
  ]);

  const totalPages = Math.ceil(total / limit);

  return {
    items,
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
 * Create a listing report (Student action).
 */
export const createListingReport = async (
  listingId: string,
  reporterId: string,
  reason: ReportReason,
  details?: string
): Promise<IReport> => {
  const listing = await Listing.findById(listingId);
  if (!listing) {
    throw new ApiError(404, 'Listing not found');
  }

  const report = await Report.create({
    listing: listing._id,
    reporter: reporterId,
    reason,
    details: details || '',
    status: 'pending',
  });

  return report;
};

/**
 * Fetch all moderation reports (Admin only).
 */
export const getAllReports = async (
  options: AdminPaginationOptions
): Promise<AdminPaginatedResult<IReport>> => {
  const page = Math.max(1, Number(options.page) || 1);
  const limit = Math.min(50, Math.max(1, Number(options.limit) || 20));
  const skip = (page - 1) * limit;

  const filter: Record<string, any> = {};
  if (options.status) {
    filter.status = options.status;
  }

  const [items, total] = await Promise.all([
    Report.find(filter)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .populate('listing', 'title price images campus isDeleted status')
      .populate('reporter', 'name email campus')
      .populate('resolvedBy', 'name email'),
    Report.countDocuments(filter),
  ]);

  const totalPages = Math.ceil(total / limit);

  return {
    items,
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
 * Resolve or dismiss a moderation report (Admin only).
 */
export const resolveReport = async (
  reportId: string,
  adminId: string,
  status: 'resolved' | 'dismissed'
): Promise<IReport> => {
  const report = await Report.findById(reportId);
  if (!report) {
    throw new ApiError(404, 'Report not found');
  }

  report.status = status;
  report.resolvedBy = adminId as any;
  report.resolvedAt = new Date();
  await report.save();

  return report;
};
