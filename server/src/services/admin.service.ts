import mongoose from 'mongoose';
import User, { type IUser } from '../models/User.model';
import Listing, { type IListing } from '../models/Listing.model';
import DemandPost, { type IDemandPost } from '../models/DemandPost.model';
import Report, { type IReport, type ReportReason } from '../models/Report.model';
import { ApiError } from '../utils/ApiError';
import { recordAdminAudit } from './audit.service';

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

const USER_SAFE_SELECT =
  '-passwordHash -emailVerifyOtp -emailVerifyOtpExpiry -passwordResetToken -passwordResetExpiry -tokenVersion -passwordChangedAt';

const assertValidObjectId = (id: string, label = 'record ID'): void => {
  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw new ApiError(400, `Invalid ${label} format`);
  }
};

/**
 * Fetch all users with search and pagination (Admin only).
 */
export const getAllUsers = async (
  options: AdminPaginationOptions
): Promise<AdminPaginatedResult<IUser>> => {
  const page = Math.max(1, Number(options.page) || 1);
  const limit = Math.min(50, Math.max(1, Number(options.limit) || 20));
  const skip = (page - 1) * limit;

  const filter: Record<string, unknown> = { isDeleted: false };

  if (options.campus) {
    filter.campus = options.campus;
  }

  if (options.q) {
    const regex = new RegExp(options.q.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
    filter.$or = [{ name: regex }, { email: regex }, { phone: regex }];
  }

  const [items, total] = await Promise.all([
    User.find(filter)
      .select(USER_SAFE_SELECT)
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
 * Toggle user active/deactivated state and increment tokenVersion when suspending.
 */
export const toggleUserActive = async (
  userId: string,
  adminId?: string
): Promise<IUser> => {
  assertValidObjectId(userId, 'user ID');

  const user = await User.findOne({ _id: userId, isDeleted: false }).select('+tokenVersion');
  if (!user) {
    throw new ApiError(404, 'User not found');
  }

  user.isActive = !user.isActive;
  if (!user.isActive) {
    user.tokenVersion = (user.tokenVersion ?? 0) + 1;
  }
  await user.save();

  await recordAdminAudit({
    actorId: adminId,
    campus: user.campus,
    action: user.isActive ? 'reactivate_user' : 'suspend_user',
    targetModel: 'User',
    targetId: user._id,
    reason: `Account ${user.isActive ? 'reactivated' : 'suspended'} via admin moderation`,
  });

  const safeUser = await User.findById(user._id).select(USER_SAFE_SELECT);
  if (!safeUser) {
    throw new ApiError(404, 'User not found');
  }
  return safeUser;
};

/**
 * Manually toggle email verification (edge cases).
 */
export const toggleUserVerified = async (
  userId: string,
  adminId?: string
): Promise<IUser> => {
  assertValidObjectId(userId, 'user ID');

  const user = await User.findOne({ _id: userId, isDeleted: false });
  if (!user) {
    throw new ApiError(404, 'User not found');
  }

  user.isEmailVerified = !user.isEmailVerified;
  await user.save();

  await recordAdminAudit({
    actorId: adminId,
    campus: user.campus,
    action: 'toggle_user_verified',
    targetModel: 'User',
    targetId: user._id,
    reason: `Email verified flag set to ${user.isEmailVerified}`,
  });

  const safeUser = await User.findById(user._id).select(USER_SAFE_SELECT);
  if (!safeUser) {
    throw new ApiError(404, 'User not found');
  }
  return safeUser;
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

  const filter: Record<string, unknown> = {};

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
  hardDelete = false,
  adminId?: string
): Promise<void> => {
  assertValidObjectId(listingId, 'listing ID');

  if (hardDelete) {
    const deleted = await Listing.findByIdAndDelete(listingId);
    if (!deleted) {
      throw new ApiError(404, 'Listing not found');
    }
    await recordAdminAudit({
      actorId: adminId,
      campus: deleted.campus,
      action: 'hard_delete_listing',
      targetModel: 'Listing',
      targetId: deleted._id,
      reason: `Hard-deleted listing "${deleted.title}"`,
    });
    return;
  }

  const listing = await Listing.findById(listingId);
  if (!listing) {
    throw new ApiError(404, 'Listing not found');
  }

  listing.isDeleted = true;
  listing.deletedAt = new Date();
  await listing.save();

  await recordAdminAudit({
    actorId: adminId,
    campus: listing.campus,
    action: 'soft_delete_listing',
    targetModel: 'Listing',
    targetId: listing._id,
    reason: `Removed listing "${listing.title}" from public display`,
  });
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

  const filter: Record<string, unknown> = {};

  if (options.campus) {
    filter.campus = options.campus;
  }
  if (options.status) {
    filter.status = options.status;
  }
  if (options.q) {
    const regex = new RegExp(options.q.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
    filter.$or = [{ bookTitle: regex }, { courseCode: regex }];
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
  assertValidObjectId(listingId, 'listing ID');

  const listing = await Listing.findOne({ _id: listingId, isDeleted: false });
  if (!listing) {
    throw new ApiError(404, 'Listing not found');
  }

  const report = await Report.create({
    listing: listing._id,
    reporter: new mongoose.Types.ObjectId(reporterId),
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

  const filter: Record<string, unknown> = {};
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
  assertValidObjectId(reportId, 'report ID');

  const report = await Report.findById(reportId);
  if (!report) {
    throw new ApiError(404, 'Report not found');
  }

  report.status = status;
  report.resolvedBy = new mongoose.Types.ObjectId(adminId);
  report.resolvedAt = new Date();
  await report.save();

  const listingDoc = await Listing.findById(report.listing).select('campus').lean();
  await recordAdminAudit({
    actorId: adminId,
    campus: listingDoc?.campus || 'Unknown',
    action: `listing_report_${status}`,
    targetModel: 'Report',
    targetId: report._id,
    reason: `Listing report marked ${status}`,
  });

  return report;
};
