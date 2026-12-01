import mongoose from 'mongoose';
import AcademicResource, { type IAcademicResource } from '../models/AcademicResource.model';
import ResourceBookmark from '../models/ResourceBookmark.model';
import ResourceAccess from '../models/ResourceAccess.model';
import ResourceReport, { type IResourceReport } from '../models/ResourceReport.model';
import { ApiError } from '../utils/ApiError';
import { env } from '../config/env';
import {
  createSignedAccessToken,
  resolveProtectedTargetUrl,
  verifySignedAccessToken,
} from '../integrations/storage/resourceStorage.service';
import { hasActivePlusMembership } from './subscription.service';
import { recordAdminAudit } from './audit.service';
import type {
  AdminResolveResourceReportInput,
  AdminReviewResourceInput,
  CreateResourceInput,
  CreateResourceReportInput,
} from '../schemas/resource.schema';

const assertValidId = (id: string, label = 'resource ID'): void => {
  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw new ApiError(400, `Invalid ${label} format`);
  }
};

/**
 * Server-side entitlement resolver for 'plus' resources.
 * Verifies active non-expired UserMembership in DB; never trusts client claims.
 */
export const hasPlusResourceEntitlement = async (
  userId: string,
  userRole: string,
  uploaderId: string
): Promise<boolean> => {
  if (userRole === 'admin' || userId === uploaderId) {
    return true;
  }
  const activeMembership = await hasActivePlusMembership(userId);
  return Boolean(activeMembership);
};

export const submitAcademicResource = async (
  userId: string,
  campus: string,
  input: CreateResourceInput
): Promise<IAcademicResource> => {
  const created = await AcademicResource.create({
    uploader: new mongoose.Types.ObjectId(userId),
    campus,
    title: input.title,
    description: input.description,
    course: input.course.toUpperCase(),
    semester: input.semester || '',
    subject: input.subject,
    category: input.category,
    accessLevel: input.accessLevel,
    sourceType: input.sourceType,
    storagePublicId: input.sourceType === 'pdf' ? input.storagePublicId : '',
    storageUrl: input.sourceType === 'pdf' ? input.storageUrl || '' : '',
    externalUrl: input.sourceType === 'link' ? input.externalUrl : '',
    fileName: input.fileName || '',
    fileSizeBytes: input.fileSizeBytes || 0,
    attribution: input.attribution,
    sharingRights: input.sharingRights,
    copyrightConfirmedAt: new Date(),
    status: 'pending',
  });

  // Never echo hidden protected fields back unnecessarily
  const safe = await AcademicResource.findById(created._id).populate(
    'uploader',
    'name campus'
  );
  return safe || created;
};

export const listApprovedResources = async (options: {
  campus: string;
  category?: string;
  course?: string;
  semester?: string;
  accessLevel?: string;
  q?: string;
  page?: number;
  limit?: number;
}): Promise<{
  items: IAcademicResource[];
  pagination: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
    hasNext: boolean;
    hasPrev: boolean;
  };
}> => {
  const page = Math.max(1, options.page || 1);
  const limit = Math.min(50, Math.max(1, options.limit || 12));
  const skip = (page - 1) * limit;

  const filter: Record<string, unknown> = {
    campus: options.campus,
    status: 'approved',
  };

  if (options.category) filter.category = options.category;
  if (options.course) filter.course = options.course.toUpperCase().trim();
  if (options.semester) filter.semester = options.semester.trim();
  if (options.accessLevel) filter.accessLevel = options.accessLevel;

  if (options.q && options.q.trim()) {
    const escaped = options.q.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const regex = new RegExp(escaped, 'i');
    filter.$or = [{ title: regex }, { description: regex }, { subject: regex }, { course: regex }];
  }

  const [items, total] = await Promise.all([
    AcademicResource.find(filter)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .populate('uploader', 'name campus'),
    AcademicResource.countDocuments(filter),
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

export const getResourceDetail = async (
  resourceId: string,
  viewer: { userId?: string; campus?: string; role?: string } = {}
): Promise<IAcademicResource> => {
  assertValidId(resourceId);

  const resource = await AcademicResource.findById(resourceId).populate(
    'uploader',
    'name campus school course'
  );
  if (!resource) {
    throw new ApiError(404, 'Academic resource not found');
  }

  const expectedCampus = viewer.campus || env.DEFAULT_CAMPUS_NAME;
  if (viewer.role !== 'admin' && resource.campus !== expectedCampus) {
    throw new ApiError(403, 'Access denied: resource belongs to a different campus');
  }

  const isOwner = viewer.userId && resource.uploader._id.toString() === viewer.userId;
  if (resource.status !== 'approved' && !isOwner && viewer.role !== 'admin') {
    throw new ApiError(404, 'Resource is pending moderation or unavailable');
  }

  if (resource.status === 'approved') {
    resource.viewCount += 1;
    await resource.save();
  }

  return resource;
};

export const getMySubmittedResources = async (userId: string): Promise<IAcademicResource[]> => {
  return AcademicResource.find({ uploader: userId }).sort({ createdAt: -1 });
};

/**
 * Gate download/access strictly on server and return a short-lived signed access path.
 */
export const issueProtectedResourceAccess = async (
  resourceId: string,
  userId: string,
  userCampus: string,
  userRole: string
): Promise<{ accessPath: string; expiresAt: string; sourceType: 'pdf' | 'link'; fileName?: string }> => {
  assertValidId(resourceId);

  const resource = await AcademicResource.findById(resourceId);
  if (!resource) {
    throw new ApiError(404, 'Academic resource not found');
  }

  if (userRole !== 'admin' && resource.campus !== userCampus) {
    await ResourceAccess.create({
      resource: resource._id,
      user: new mongoose.Types.ObjectId(userId),
      campus: userCampus,
      accessType: 'download',
      granted: false,
      reason: 'Cross-campus access denied',
    });
    throw new ApiError(403, 'Access denied: cannot access resources from another campus');
  }

  const isOwner = resource.uploader.toString() === userId;
  if (resource.status !== 'approved' && !isOwner && userRole !== 'admin') {
    throw new ApiError(403, 'Resource is not approved for public access');
  }

  if (resource.status === 'taken_down') {
    throw new ApiError(410, 'This resource was taken down by campus moderation');
  }

  if (resource.accessLevel === 'plus') {
    const entitled = await hasPlusResourceEntitlement(
      userId,
      userRole,
      resource.uploader.toString()
    );
    if (!entitled) {
      await ResourceAccess.create({
        resource: resource._id,
        user: new mongoose.Types.ObjectId(userId),
        campus: userCampus,
        accessType: 'download',
        granted: false,
        reason: 'Campus Plus entitlement required',
      });
      throw new ApiError(403, 'Campus Plus membership is required for this curated resource');
    }
  }

  await ResourceAccess.create({
    resource: resource._id,
    user: new mongoose.Types.ObjectId(userId),
    campus: userCampus,
    accessType: 'download',
    granted: true,
    reason: 'Authorized',
  });

  resource.downloadCount += 1;
  await resource.save();

  const signed = createSignedAccessToken(resource._id.toString(), userId, 120);
  return {
    accessPath: signed.accessPath,
    expiresAt: signed.expiresAt,
    sourceType: resource.sourceType,
    fileName: resource.fileName,
  };
};

export const resolveSignedDownloadRedirect = async (
  resourceId: string,
  uid: string,
  exp: string,
  sig: string
): Promise<string> => {
  assertValidId(resourceId);

  if (!verifySignedAccessToken(resourceId, uid, exp, sig)) {
    throw new ApiError(403, 'Download link has expired or signature is invalid');
  }

  const resource = await AcademicResource.findById(resourceId).select(
    '+storagePublicId +storageUrl +externalUrl'
  );
  if (!resource || resource.status === 'taken_down') {
    throw new ApiError(404, 'Resource is no longer available');
  }

  return resolveProtectedTargetUrl(
    resource.sourceType,
    resource.storagePublicId,
    resource.storageUrl,
    resource.externalUrl
  );
};

export const toggleResourceBookmark = async (
  userId: string,
  campus: string,
  role: string,
  resourceId: string
): Promise<{ saved: boolean; resourceId: string }> => {
  assertValidId(resourceId);

  const resource = await AcademicResource.findById(resourceId).select('campus status').lean();
  if (!resource || resource.status === 'taken_down') {
    throw new ApiError(404, 'Resource not found');
  }
  if (role !== 'admin' && resource.campus !== campus) {
    throw new ApiError(403, 'Access denied: cross-campus bookmark not permitted');
  }

  const existing = await ResourceBookmark.findOne({ user: userId, resource: resourceId });
  if (existing) {
    await existing.deleteOne();
    return { saved: false, resourceId };
  }

  await ResourceBookmark.create({
    user: new mongoose.Types.ObjectId(userId),
    resource: new mongoose.Types.ObjectId(resourceId),
    campus: resource.campus,
  });
  return { saved: true, resourceId };
};

export const getSavedResources = async (
  userId: string,
  campus: string
): Promise<Record<string, unknown>[]> => {
  const bookmarks = await ResourceBookmark.find({ user: userId })
    .sort({ createdAt: -1 })
    .populate({
      path: 'resource',
      match: { campus, status: 'approved' },
      populate: { path: 'uploader', select: 'name campus' },
    })
    .lean();

  return bookmarks
    .filter((b) => Boolean(b.resource))
    .map((b) => ({
      bookmarkId: b._id,
      savedAt: b.createdAt,
      resource: b.resource,
    }));
};

export const createResourceReport = async (
  resourceId: string,
  reporterId: string,
  campus: string,
  role: string,
  input: CreateResourceReportInput
): Promise<IResourceReport> => {
  assertValidId(resourceId);

  const resource = await AcademicResource.findById(resourceId).select('campus').lean();
  if (!resource) {
    throw new ApiError(404, 'Resource not found');
  }
  if (role !== 'admin' && resource.campus !== campus) {
    throw new ApiError(403, 'Cannot report resources from another campus');
  }

  return ResourceReport.create({
    resource: resource._id,
    reporter: new mongoose.Types.ObjectId(reporterId),
    campus: resource.campus,
    reason: input.reason,
    details: input.details,
  });
};

export const getResourcesAdmin = async (
  status?: string,
  campus?: string
): Promise<IAcademicResource[]> => {
  const filter: Record<string, unknown> = {};
  if (status) filter.status = status;
  if (campus) filter.campus = campus;

  return AcademicResource.find(filter)
    .sort({ createdAt: -1 })
    .limit(60)
    .populate('uploader', 'name email campus');
};

export const reviewResourceAdmin = async (
  resourceId: string,
  adminId: string,
  input: AdminReviewResourceInput
): Promise<IAcademicResource> => {
  assertValidId(resourceId);

  const resource = await AcademicResource.findById(resourceId);
  if (!resource) {
    throw new ApiError(404, 'Resource not found');
  }

  resource.status = input.status;
  if (input.moderationNote !== undefined) resource.moderationNote = input.moderationNote;
  if (input.takedownReason !== undefined) resource.takedownReason = input.takedownReason;
  resource.reviewedBy = new mongoose.Types.ObjectId(adminId);
  resource.reviewedAt = new Date();
  await resource.save();

  await recordAdminAudit({
    actorId: adminId,
    campus: resource.campus,
    action: `resource_${input.status}`,
    targetModel: 'AcademicResource',
    targetId: resource._id,
    reason: input.moderationNote || input.takedownReason || `Resource marked ${input.status}`,
  });

  return resource;
};

export const getResourceReportsAdmin = async (status?: string): Promise<IResourceReport[]> => {
  const filter: Record<string, unknown> = {};
  if (status) filter.status = status;

  return ResourceReport.find(filter)
    .sort({ createdAt: -1 })
    .limit(60)
    .populate('resource', 'title course subject category status campus')
    .populate('reporter', 'name email campus');
};

export const resolveResourceReportAdmin = async (
  reportId: string,
  adminId: string,
  input: AdminResolveResourceReportInput
): Promise<IResourceReport> => {
  assertValidId(reportId, 'report ID');

  const report = await ResourceReport.findById(reportId);
  if (!report) {
    throw new ApiError(404, 'Resource report not found');
  }

  report.status = input.status;
  report.resolutionNote = input.resolutionNote;
  report.resolvedBy = new mongoose.Types.ObjectId(adminId);
  report.resolvedAt = new Date();
  await report.save();

  if (input.status === 'taken_down') {
    await AcademicResource.findByIdAndUpdate(report.resource, {
      $set: {
        status: 'taken_down',
        takedownReason: input.resolutionNote,
        reviewedBy: new mongoose.Types.ObjectId(adminId),
        reviewedAt: new Date(),
      },
    });
  }

  await recordAdminAudit({
    actorId: adminId,
    campus: report.campus,
    action: `resource_report_${input.status}`,
    targetModel: 'ResourceReport',
    targetId: report._id,
    reason: input.resolutionNote,
  });

  return report;
};

