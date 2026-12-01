import type { Request, Response } from 'express';
import { searchListings } from '../services/search.service';
import { apiResponse } from '../utils/apiResponse';
import { env } from '../config/env';

/**
 * GET /api/v1/search
 * Query params: q, courseCode, condition, type, semester, minPrice, maxPrice, sort, page, limit
 */
export const searchHandler = async (req: Request, res: Response): Promise<void> => {
  const campus = req.user
    ? req.user.role === 'admin' && typeof req.query.campus === 'string' && req.query.campus.trim()
      ? req.query.campus.trim()
      : req.user.campus
    : env.DEFAULT_CAMPUS_NAME;

  const q = req.query.q as string | undefined;
  const courseCode = req.query.courseCode as string | undefined;
  const condition = req.query.condition as string | undefined;
  const type = req.query.type as string | undefined;
  const semester = req.query.semester as string | undefined;
  const sort = req.query.sort as string | undefined;

  const minPrice = req.query.minPrice !== undefined ? Number(req.query.minPrice) : undefined;
  const maxPrice = req.query.maxPrice !== undefined ? Number(req.query.maxPrice) : undefined;
  const page = parseInt(req.query.page as string, 10) || 1;
  const limit = parseInt(req.query.limit as string, 10) || 12;

  const result = await searchListings({
    q,
    campus,
    courseCode,
    condition,
    type,
    semester,
    minPrice,
    maxPrice,
    sort,
    page,
    limit,
  });

  res.status(200).json(apiResponse(true, 'Search results fetched successfully', result));
};
