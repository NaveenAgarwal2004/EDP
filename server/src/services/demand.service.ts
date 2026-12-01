import mongoose from 'mongoose';
import DemandPost, { type IDemandPost } from '../models/DemandPost.model';
import { ApiError } from '../utils/ApiError';
import type { CreateDemandInput } from '../schemas/demand.schema';

export interface DemandsQueryOptions {
  campus: string;
  courseCode?: string;
  page?: number;
  limit?: number;
  includeContact?: boolean;
}

export interface PaginatedDemandsResult {
  items: Record<string, unknown>[];
  pagination: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
    hasNext: boolean;
    hasPrev: boolean;
  };
}

const assertValidObjectId = (id: string): void => {
  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw new ApiError(400, 'Invalid demand request ID format');
  }
};

/**
 * Create a new student demand post.
 */
export const createDemand = async (
  userId: string,
  campus: string,
  data: CreateDemandInput
): Promise<IDemandPost> => {
  const expiresAt = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000);

  const post = await DemandPost.create({
    ...data,
    courseCode: data.courseCode ? data.courseCode.toUpperCase().trim() : '',
    requester: new mongoose.Types.ObjectId(userId),
    campus,
    expiresAt,
    isDeleted: false,
    status: 'open',
  });

  return post;
};

/**
 * Fetch open demand posts for a campus with pagination.
 * Security: Never expose requester phone numbers to unauthenticated or unverified callers.
 */
export const getDemands = async (
  options: DemandsQueryOptions
): Promise<PaginatedDemandsResult> => {
  const page = Math.max(1, Number(options.page) || 1);
  const limit = Math.min(50, Math.max(1, Number(options.limit) || 12));
  const skip = (page - 1) * limit;

  const filter: Record<string, unknown> = {
    campus: options.campus,
    status: 'open',
    isDeleted: false,
  };

  if (options.courseCode) {
    const escaped = options.courseCode.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    filter.courseCode = { $regex: escaped, $options: 'i' };
  }

  const populateFields = options.includeContact
    ? 'name campus phone showPhone'
    : 'name campus';

  const [rawItems, total] = await Promise.all([
    DemandPost.find(filter)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .populate('requester', populateFields)
      .lean(),
    DemandPost.countDocuments(filter),
  ]);

  const items = rawItems.map((item) => {
    const record = item as unknown as Record<string, unknown>;
    if (record.requester && typeof record.requester === 'object') {
      const requester = { ...(record.requester as Record<string, unknown>) };
      if (!options.includeContact || requester.showPhone === false) {
        delete requester.phone;
      }
      delete requester.showPhone;
      record.requester = requester;
    }
    return record;
  });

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
 * Fetch demands created by a specific user.
 */
export const getMyDemands = async (userId: string): Promise<IDemandPost[]> => {
  return DemandPost.find({
    requester: new mongoose.Types.ObjectId(userId),
    isDeleted: false,
  }).sort({ createdAt: -1 });
};

/**
 * Mark a demand as fulfilled by the owner.
 */
export const fulfillDemand = async (
  id: string,
  userId: string
): Promise<IDemandPost> => {
  assertValidObjectId(id);

  const demand = await DemandPost.findOne({ _id: id, isDeleted: false });
  if (!demand) {
    throw new ApiError(404, 'Demand request not found');
  }

  if (demand.requester.toString() !== userId) {
    throw new ApiError(403, 'You can only mark your own demand requests as fulfilled');
  }

  demand.status = 'fulfilled';
  await demand.save();
  return demand;
};

/**
 * Soft delete a demand post (owner or admin).
 */
export const softDeleteDemand = async (
  id: string,
  userId: string,
  role: string
): Promise<void> => {
  assertValidObjectId(id);

  const demand = await DemandPost.findById(id);
  if (!demand || demand.isDeleted) {
    throw new ApiError(404, 'Demand request not found');
  }

  if (demand.requester.toString() !== userId && role !== 'admin') {
    throw new ApiError(403, 'You do not have permission to delete this request');
  }

  demand.isDeleted = true;
  demand.deletedAt = new Date();
  await demand.save();
};
