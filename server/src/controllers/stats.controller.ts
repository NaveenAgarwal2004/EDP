import { Request, Response } from 'express';
import { getStats } from '../services/stats.service';
import { apiResponse } from '../utils/apiResponse';

/**
 * GET /api/v1/stats
 * Public endpoint for live social proof counter on homepage.
 */
export const getPlatformStats = async (_req: Request, res: Response): Promise<void> => {
  const stats = await getStats();
  res.status(200).json(apiResponse(true, 'Platform stats fetched', stats));
};
