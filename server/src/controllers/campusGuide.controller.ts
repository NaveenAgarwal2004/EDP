import type { Request, Response } from 'express';
import { apiResponse } from '../utils/apiResponse';
import { ApiError } from '../utils/ApiError';
import { env } from '../config/env';
import {
  getGuideDetail,
  getMyGuides,
  getSavedGuides,
  listApprovedGuides,
  submitGuideArticle,
  submitGuideFeedback,
  toggleGuideBookmark,
} from '../services/campusGuide.service';

export const listGuidesHandler = async (req: Request, res: Response): Promise<void> => {
  const campus = req.user
    ? req.user.role === 'admin' && typeof req.query.campus === 'string' && req.query.campus.trim()
      ? req.query.campus.trim()
      : req.user.campus
    : env.DEFAULT_CAMPUS_NAME;

  const page = parseInt(req.query.page as string, 10) || 1;
  const limit = parseInt(req.query.limit as string, 10) || 12;

  const result = await listApprovedGuides({
    campus,
    category: req.query.category as string | undefined,
    guidanceType: req.query.guidanceType as string | undefined,
    q: req.query.q as string | undefined,
    page,
    limit,
  });

  res.status(200).json(apiResponse(true, 'Campus guide articles fetched', result));
};

export const submitGuideHandler = async (req: Request, res: Response): Promise<void> => {
  if (!req.user) throw new ApiError(401, 'Authentication required');

  const article = await submitGuideArticle(
    req.user.userId,
    req.user.campus,
    req.user.role,
    req.body
  );
  const message =
    article.status === 'approved'
      ? 'Campus guide published'
      : 'Campus guide submitted for review';
  res.status(201).json(apiResponse(true, message, article));
};

export const getMyGuidesHandler = async (req: Request, res: Response): Promise<void> => {
  if (!req.user) throw new ApiError(401, 'Authentication required');

  const items = await getMyGuides(req.user.userId);
  res.status(200).json(apiResponse(true, 'Your campus guide submissions fetched', items));
};

export const getSavedGuidesHandler = async (req: Request, res: Response): Promise<void> => {
  if (!req.user) throw new ApiError(401, 'Authentication required');

  const items = await getSavedGuides(req.user.userId, req.user.campus);
  res.status(200).json(apiResponse(true, 'Saved campus guides fetched', items));
};

export const getGuideByIdHandler = async (req: Request, res: Response): Promise<void> => {
  const article = await getGuideDetail(req.params.id as string, {
    userId: req.user?.userId,
    campus: req.user?.campus,
    role: req.user?.role,
  });
  res.status(200).json(apiResponse(true, 'Campus guide article retrieved', article));
};

export const toggleGuideBookmarkHandler = async (req: Request, res: Response): Promise<void> => {
  if (!req.user) throw new ApiError(401, 'Authentication required');

  const result = await toggleGuideBookmark(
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
        result.saved ? 'Guide saved to bookmarks' : 'Guide removed from bookmarks',
        result
      )
    );
};

export const submitGuideFeedbackHandler = async (req: Request, res: Response): Promise<void> => {
  if (!req.user) throw new ApiError(401, 'Authentication required');

  const result = await submitGuideFeedback(
    req.params.id as string,
    req.user.userId,
    req.user.campus,
    req.user.role,
    req.body
  );
  res.status(201).json(apiResponse(true, 'Guide feedback recorded', result));
};

