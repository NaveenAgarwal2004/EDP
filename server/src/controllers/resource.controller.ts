import type { Request, Response } from 'express';
import { apiResponse } from '../utils/apiResponse';
import { ApiError } from '../utils/ApiError';
import { env } from '../config/env';
import {
  createResourceReport,
  getMySubmittedResources,
  getResourceDetail,
  getSavedResources,
  issueProtectedResourceAccess,
  listApprovedResources,
  resolveSignedDownloadRedirect,
  submitAcademicResource,
  toggleResourceBookmark,
} from '../services/resource.service';

export const listResourcesHandler = async (req: Request, res: Response): Promise<void> => {
  const campus = req.user
    ? req.user.role === 'admin' && typeof req.query.campus === 'string' && req.query.campus.trim()
      ? req.query.campus.trim()
      : req.user.campus
    : env.DEFAULT_CAMPUS_NAME;

  const page = parseInt(req.query.page as string, 10) || 1;
  const limit = parseInt(req.query.limit as string, 10) || 12;

  const result = await listApprovedResources({
    campus,
    category: req.query.category as string | undefined,
    course: req.query.course as string | undefined,
    semester: req.query.semester as string | undefined,
    accessLevel: req.query.accessLevel as string | undefined,
    q: req.query.q as string | undefined,
    page,
    limit,
  });

  res.status(200).json(apiResponse(true, 'Academic resources fetched successfully', result));
};

export const submitResourceHandler = async (req: Request, res: Response): Promise<void> => {
  if (!req.user) throw new ApiError(401, 'Authentication required');

  const resource = await submitAcademicResource(req.user.userId, req.user.campus, req.body);
  res
    .status(201)
    .json(apiResponse(true, 'Resource submitted for moderation review', resource));
};

export const getMyResourcesHandler = async (req: Request, res: Response): Promise<void> => {
  if (!req.user) throw new ApiError(401, 'Authentication required');

  const items = await getMySubmittedResources(req.user.userId);
  res.status(200).json(apiResponse(true, 'Your submitted resources fetched', items));
};

export const getSavedResourcesHandler = async (req: Request, res: Response): Promise<void> => {
  if (!req.user) throw new ApiError(401, 'Authentication required');

  const items = await getSavedResources(req.user.userId, req.user.campus);
  res.status(200).json(apiResponse(true, 'Saved resources fetched successfully', items));
};

export const getResourceByIdHandler = async (req: Request, res: Response): Promise<void> => {
  const resource = await getResourceDetail(req.params.id as string, {
    userId: req.user?.userId,
    campus: req.user?.campus,
    role: req.user?.role,
  });
  res.status(200).json(apiResponse(true, 'Resource details retrieved', resource));
};

export const requestResourceAccessHandler = async (
  req: Request,
  res: Response
): Promise<void> => {
  if (!req.user) throw new ApiError(401, 'Authentication required');

  const access = await issueProtectedResourceAccess(
    req.params.id as string,
    req.user.userId,
    req.user.campus,
    req.user.role
  );
  res.status(200).json(apiResponse(true, 'Expiring resource access granted', access));
};

export const executeSignedDownloadHandler = async (
  req: Request,
  res: Response
): Promise<void> => {
  const targetUrl = await resolveSignedDownloadRedirect(
    req.params.id as string,
    String(req.query.uid || ''),
    String(req.query.exp || ''),
    String(req.query.sig || '')
  );

  res.redirect(302, targetUrl);
};

export const toggleResourceBookmarkHandler = async (
  req: Request,
  res: Response
): Promise<void> => {
  if (!req.user) throw new ApiError(401, 'Authentication required');

  const result = await toggleResourceBookmark(
    req.user.userId,
    req.user.campus,
    req.user.role,
    req.params.id as string
  );
  res
    .status(200)
    .json(
      apiResponse(
        true,
        result.saved ? 'Resource bookmarked' : 'Resource removed from bookmarks',
        result
      )
    );
};

export const reportResourceHandler = async (req: Request, res: Response): Promise<void> => {
  if (!req.user) throw new ApiError(401, 'Authentication required');

  const report = await createResourceReport(
    req.params.id as string,
    req.user.userId,
    req.user.campus,
    req.user.role,
    req.body
  );
  res.status(201).json(apiResponse(true, 'Resource report submitted for review', report));
};

