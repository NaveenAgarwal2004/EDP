import type { Request, Response, NextFunction } from 'express';
import { ApiError } from '../utils/ApiError';

/**
 * Middleware ensuring the authenticated user has 'admin' privileges.
 * Must be preceded by requireAuth in the middleware pipeline.
 */
export const requireAdmin = (req: Request, _res: Response, next: NextFunction): void => {
  if (!req.user) {
    throw new ApiError(401, 'Authentication required');
  }

  if (req.user.role !== 'admin') {
    throw new ApiError(403, 'Forbidden: Administrator privileges required');
  }

  next();
};
