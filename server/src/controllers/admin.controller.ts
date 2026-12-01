import type { Request, Response } from 'express';
import {
  getAllUsers,
  toggleUserActive,
  toggleUserVerified,
  getAllListingsAdmin,
  adminDeleteListing,
  getAllDemandsAdmin,
  createListingReport,
  getAllReports,
  resolveReport,
} from '../services/admin.service';
import { getRentalsAdmin, resolveRentalDisputeAdmin } from '../services/rental.service';
import {
  getMentorsAdmin,
  reviewMentorAdmin,
  getSessionsAdmin,
  resolveSessionDisputeAdmin,
} from '../services/mentorship.service';
import {
  getResourcesAdmin,
  reviewResourceAdmin,
  getResourceReportsAdmin,
  resolveResourceReportAdmin,
} from '../services/resource.service';
import {
  getGuidesAdmin,
  reviewGuideAdmin,
  getGuideCorrectionsAdmin,
  resolveGuideCorrectionAdmin,
} from '../services/campusGuide.service';
import { getAdminAnalytics, getAuditLogsAdmin } from '../services/audit.service';
import { apiResponse } from '../utils/apiResponse';
import { ApiError } from '../utils/ApiError';

/**
 * GET /api/v1/admin/users
 */
export const getUsersAdminHandler = async (req: Request, res: Response): Promise<void> => {
  const page = parseInt(req.query.page as string, 10) || 1;
  const limit = parseInt(req.query.limit as string, 10) || 20;
  const q = req.query.q as string | undefined;
  const campus = req.query.campus as string | undefined;

  const result = await getAllUsers({ page, limit, q, campus });
  res.status(200).json(apiResponse(true, 'Users fetched successfully', result));
};

/**
 * PATCH /api/v1/admin/users/:id/toggle
 */
export const toggleUserActiveHandler = async (req: Request, res: Response): Promise<void> => {
  const id = req.params.id as string;
  const updatedUser = await toggleUserActive(id, req.user?.userId);
  res.status(200).json(apiResponse(true, `User active status toggled to ${updatedUser.isActive}`, updatedUser));
};

/**
 * PATCH /api/v1/admin/users/:id/verify
 */
export const toggleUserVerifiedHandler = async (req: Request, res: Response): Promise<void> => {
  const id = req.params.id as string;
  const updatedUser = await toggleUserVerified(id, req.user?.userId);
  res.status(200).json(apiResponse(true, `User email verification toggled to ${updatedUser.isEmailVerified}`, updatedUser));
};

/**
 * GET /api/v1/admin/listings
 */
export const getListingsAdminHandler = async (req: Request, res: Response): Promise<void> => {
  const page = parseInt(req.query.page as string, 10) || 1;
  const limit = parseInt(req.query.limit as string, 10) || 20;
  const q = req.query.q as string | undefined;
  const campus = req.query.campus as string | undefined;
  const status = req.query.status as string | undefined;

  const result = await getAllListingsAdmin({ page, limit, q, campus, status });
  res.status(200).json(apiResponse(true, 'Listings fetched successfully', result));
};

/**
 * DELETE /api/v1/admin/listings/:id
 */
export const deleteListingAdminHandler = async (req: Request, res: Response): Promise<void> => {
  const id = req.params.id as string;
  const hard = req.query.hard === 'true';

  await adminDeleteListing(id, hard, req.user?.userId);
  res.status(200).json(apiResponse(true, 'Listing removed by administrator', null));
};

/**
 * GET /api/v1/admin/demands
 */
export const getDemandsAdminHandler = async (req: Request, res: Response): Promise<void> => {
  const page = parseInt(req.query.page as string, 10) || 1;
  const limit = parseInt(req.query.limit as string, 10) || 20;
  const campus = req.query.campus as string | undefined;
  const status = req.query.status as string | undefined;

  const result = await getAllDemandsAdmin({ page, limit, campus, status });
  res.status(200).json(apiResponse(true, 'Demands fetched successfully', result));
};

/**
 * POST /api/v1/listings/:id/report (or /api/v1/admin/reports)
 */
export const createReportHandler = async (req: Request, res: Response): Promise<void> => {
  if (!req.user) {
    throw new ApiError(401, 'Authentication required');
  }

  const listingId = req.params.id as string;
  const { reason, details } = req.body;

  if (!reason) {
    throw new ApiError(400, 'Report reason is required');
  }

  const report = await createListingReport(listingId, req.user.userId, reason, details);
  res.status(201).json(apiResponse(true, 'Report submitted for review', report));
};

/**
 * GET /api/v1/admin/reports
 */
export const getReportsHandler = async (req: Request, res: Response): Promise<void> => {
  const page = parseInt(req.query.page as string, 10) || 1;
  const limit = parseInt(req.query.limit as string, 10) || 20;
  const status = req.query.status as string | undefined;

  const result = await getAllReports({ page, limit, status });
  res.status(200).json(apiResponse(true, 'Reports fetched successfully', result));
};

/**
 * PATCH /api/v1/admin/reports/:id/resolve
 */
export const resolveReportHandler = async (req: Request, res: Response): Promise<void> => {
  if (!req.user) {
    throw new ApiError(401, 'Authentication required');
  }

  const id = req.params.id as string;
  const { status } = req.body;

  if (status !== 'resolved' && status !== 'dismissed') {
    throw new ApiError(400, 'Status must be resolved or dismissed');
  }

  const updatedReport = await resolveReport(id, req.user.userId, status);
  res.status(200).json(apiResponse(true, `Report marked as ${status}`, updatedReport));
};

/**
 * GET /api/v1/admin/rentals
 */
export const getRentalsAdminHandler = async (req: Request, res: Response): Promise<void> => {
  const status = req.query.status as string | undefined;
  const campus = req.query.campus as string | undefined;
  const rentals = await getRentalsAdmin(status, campus);
  res.status(200).json(apiResponse(true, 'Admin rentals fetched successfully', rentals));
};

/**
 * PATCH /api/v1/admin/rentals/:id/resolve
 */
export const resolveRentalDisputeHandler = async (req: Request, res: Response): Promise<void> => {
  if (!req.user) {
    throw new ApiError(401, 'Authentication required');
  }
  const { outcome, notes } = req.body;
  const resolved = await resolveRentalDisputeAdmin(
    req.params.id as string,
    req.user.userId,
    outcome,
    notes
  );
  res.status(200).json(apiResponse(true, 'Rental dispute resolved', resolved));
};

/**
 * GET /api/v1/admin/mentors
 */
export const getMentorsAdminHandler = async (req: Request, res: Response): Promise<void> => {
  const status = req.query.status as string | undefined;
  const campus = req.query.campus as string | undefined;
  const mentors = await getMentorsAdmin(status, campus);
  res.status(200).json(apiResponse(true, 'Mentor applications fetched successfully', mentors));
};

/**
 * PATCH /api/v1/admin/mentors/:id/review
 */
export const reviewMentorAdminHandler = async (req: Request, res: Response): Promise<void> => {
  if (!req.user) {
    throw new ApiError(401, 'Authentication required');
  }
  const reviewed = await reviewMentorAdmin(
    req.params.id as string,
    req.user.userId,
    req.body
  );
  res.status(200).json(apiResponse(true, `Mentor status updated to ${reviewed.status}`, reviewed));
};

/**
 * GET /api/v1/admin/sessions
 */
export const getSessionsAdminHandler = async (req: Request, res: Response): Promise<void> => {
  const status = req.query.status as string | undefined;
  const campus = req.query.campus as string | undefined;
  const sessions = await getSessionsAdmin(status, campus);
  res.status(200).json(apiResponse(true, 'Mentorship sessions fetched successfully', sessions));
};

/**
 * PATCH /api/v1/admin/sessions/:id/resolve
 */
export const resolveSessionAdminHandler = async (req: Request, res: Response): Promise<void> => {
  if (!req.user) {
    throw new ApiError(401, 'Authentication required');
  }
  const { outcome, notes } = req.body;
  const resolved = await resolveSessionDisputeAdmin(
    req.params.id as string,
    req.user.userId,
    outcome,
    notes
  );
  res.status(200).json(apiResponse(true, 'Mentorship session resolved', resolved));
};

/**
 * GET /api/v1/admin/resources
 */
export const getResourcesAdminHandler = async (req: Request, res: Response): Promise<void> => {
  const status = req.query.status as string | undefined;
  const campus = req.query.campus as string | undefined;
  const items = await getResourcesAdmin(status, campus);
  res.status(200).json(apiResponse(true, 'Admin resources fetched successfully', items));
};

/**
 * PATCH /api/v1/admin/resources/:id/review
 */
export const reviewResourceAdminHandler = async (req: Request, res: Response): Promise<void> => {
  if (!req.user) throw new ApiError(401, 'Authentication required');

  const updated = await reviewResourceAdmin(
    req.params.id as string,
    req.user.userId,
    req.body
  );
  res.status(200).json(apiResponse(true, `Resource status updated to ${updated.status}`, updated));
};

/**
 * GET /api/v1/admin/resource-reports
 */
export const getResourceReportsAdminHandler = async (
  req: Request,
  res: Response
): Promise<void> => {
  const status = req.query.status as string | undefined;
  const reports = await getResourceReportsAdmin(status);
  res.status(200).json(apiResponse(true, 'Resource copyright reports fetched', reports));
};

/**
 * PATCH /api/v1/admin/resource-reports/:id/resolve
 */
export const resolveResourceReportAdminHandler = async (
  req: Request,
  res: Response
): Promise<void> => {
  if (!req.user) throw new ApiError(401, 'Authentication required');

  const resolved = await resolveResourceReportAdmin(
    req.params.id as string,
    req.user.userId,
    req.body
  );
  res.status(200).json(apiResponse(true, 'Resource copyright report resolved', resolved));
};

/**
 * GET /api/v1/admin/campus-guide
 */
export const getGuidesAdminHandler = async (req: Request, res: Response): Promise<void> => {
  const status = req.query.status as string | undefined;
  const campus = req.query.campus as string | undefined;
  const items = await getGuidesAdmin(status, campus);
  res.status(200).json(apiResponse(true, 'Admin campus guides fetched', items));
};

/**
 * PATCH /api/v1/admin/campus-guide/:id/review
 */
export const reviewGuideAdminHandler = async (req: Request, res: Response): Promise<void> => {
  if (!req.user) throw new ApiError(401, 'Authentication required');

  const updated = await reviewGuideAdmin(
    req.params.id as string,
    req.user.userId,
    req.body
  );
  res.status(200).json(apiResponse(true, `Guide status updated to ${updated.status}`, updated));
};

/**
 * GET /api/v1/admin/campus-guide/corrections
 */
export const getGuideCorrectionsAdminHandler = async (
  req: Request,
  res: Response
): Promise<void> => {
  const status = req.query.status as string | undefined;
  const items = await getGuideCorrectionsAdmin(status);
  res.status(200).json(apiResponse(true, 'Campus guide corrections fetched', items));
};

/**
 * PATCH /api/v1/admin/campus-guide/corrections/:feedbackId/resolve
 */
export const resolveGuideCorrectionAdminHandler = async (
  req: Request,
  res: Response
): Promise<void> => {
  if (!req.user) throw new ApiError(401, 'Authentication required');

  const resolved = await resolveGuideCorrectionAdmin(
    req.params.feedbackId as string,
    req.user.userId,
    req.body
  );
  res.status(200).json(apiResponse(true, 'Campus guide correction resolved', resolved));
};

/**
 * GET /api/v1/admin/analytics
 */
export const getAdminAnalyticsHandler = async (req: Request, res: Response): Promise<void> => {
  const campus = req.query.campus as string | undefined;
  const analytics = await getAdminAnalytics(campus);
  res.status(200).json(apiResponse(true, 'Campus admin analytics fetched', analytics));
};

/**
 * GET /api/v1/admin/audit-logs
 */
export const getAuditLogsAdminHandler = async (req: Request, res: Response): Promise<void> => {
  const result = await getAuditLogsAdmin({
    campus: req.query.campus as string | undefined,
    action: req.query.action as string | undefined,
    page: req.query.page ? Number(req.query.page) : 1,
    limit: req.query.limit ? Number(req.query.limit) : 25,
  });
  res.status(200).json(apiResponse(true, 'Admin audit logs fetched', result));
};
