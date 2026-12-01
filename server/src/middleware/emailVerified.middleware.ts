import { Request, Response, NextFunction } from 'express';
import { ApiError } from '../utils/ApiError';

/**
 * Middleware to ensure the authenticated user has verified their campus email.
 * Must be preceded by requireAuth middleware.
 */
export const requireEmailVerified = (req: Request, _res: Response, next: NextFunction): void => {
  if (!req.user) {
    throw new ApiError(401, 'Authentication required');
  }

  if (!req.user.isEmailVerified) {
    throw new ApiError(
      403,
      'Email verification required. Please verify your official college email address.'
    );
  }

  next();
};
