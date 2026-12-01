import type { Request, Response } from 'express';
import {
  createDemand,
  getDemands,
  getMyDemands,
  fulfillDemand,
  softDeleteDemand,
} from '../services/demand.service';
import { getDemandMatches } from '../services/matching.service';
import { apiResponse } from '../utils/apiResponse';
import { ApiError } from '../utils/ApiError';
import { env } from '../config/env';

/**
 * GET /api/v1/demands
 */
export const getDemandsHandler = async (req: Request, res: Response): Promise<void> => {
  const campus = req.user
    ? req.user.role === 'admin' && typeof req.query.campus === 'string' && req.query.campus.trim()
      ? req.query.campus.trim()
      : req.user.campus
    : env.DEFAULT_CAMPUS_NAME;

  const page = parseInt(req.query.page as string, 10) || 1;
  const limit = parseInt(req.query.limit as string, 10) || 12;
  const courseCode = req.query.courseCode as string | undefined;
  const includeContact = Boolean(req.user && req.user.isEmailVerified);

  const result = await getDemands({
    campus,
    courseCode,
    page,
    limit,
    includeContact,
  });

  res.status(200).json(apiResponse(true, 'Demand requests fetched successfully', result));
};

/**
 * GET /api/v1/demands/mine
 */
export const getMyDemandsHandler = async (req: Request, res: Response): Promise<void> => {
  if (!req.user) {
    throw new ApiError(401, 'Authentication required');
  }

  const demands = await getMyDemands(req.user.userId);
  res.status(200).json(apiResponse(true, 'Your demand requests fetched successfully', demands));
};

/**
 * POST /api/v1/demands
 */
export const createDemandHandler = async (req: Request, res: Response): Promise<void> => {
  if (!req.user) {
    throw new ApiError(401, 'Authentication required');
  }

  const newDemand = await createDemand(req.user.userId, req.user.campus, req.body);
  res.status(201).json(apiResponse(true, 'Book request posted to campus board', newDemand));
};

/**
 * PATCH /api/v1/demands/:id/fulfill
 */
export const fulfillDemandHandler = async (req: Request, res: Response): Promise<void> => {
  if (!req.user) {
    throw new ApiError(401, 'Authentication required');
  }

  const id = req.params.id as string;
  const updated = await fulfillDemand(id, req.user.userId);
  res.status(200).json(apiResponse(true, 'Request marked as fulfilled', updated));
};

/**
 * DELETE /api/v1/demands/:id
 */
export const deleteDemandHandler = async (req: Request, res: Response): Promise<void> => {
  if (!req.user) {
    throw new ApiError(401, 'Authentication required');
  }

  const id = req.params.id as string;
  await softDeleteDemand(id, req.user.userId, req.user.role);
  res.status(200).json(apiResponse(true, 'Demand request removed successfully', null));
};

/**
 * GET /api/v1/demands/:id/matches
 */
export const getDemandMatchesHandler = async (req: Request, res: Response): Promise<void> => {
  const matches = await getDemandMatches(
    req.params.id as string,
    req.user?.campus,
    req.user?.role
  );
  res.status(200).json(apiResponse(true, 'Demand matches computed successfully', matches));
};
