import { Request, Response, NextFunction } from 'express';
import User from '../models/User.model';
import { ApiError } from '../utils/ApiError';
import { verifyJWT } from '../services/auth.service';

/**
 * Authentication middleware:
 * - Verifies JWT signature & expiry
 * - Checks live DB user status (isActive, isDeleted, tokenVersion, passwordChangedAt)
 * - Attaches fresh role, campus, and isEmailVerified to req.user
 */
export const requireAuth = async (
  req: Request,
  _res: Response,
  next: NextFunction
): Promise<void> => {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    throw new ApiError(401, 'Authentication required. Please provide a valid Bearer token.');
  }

  const token = authHeader.split(' ')[1];

  let payload;
  try {
    payload = verifyJWT(token);
  } catch (error) {
    if (error instanceof Error && error.name === 'TokenExpiredError') {
      throw new ApiError(401, 'Your session has expired. Please log in again.');
    }
    throw new ApiError(401, 'Invalid authentication token');
  }

  const user = await User.findById(payload.userId).select('+tokenVersion +passwordChangedAt');

  if (!user || user.isDeleted) {
    throw new ApiError(401, 'Session invalid. Account not found.');
  }

  if (!user.isActive) {
    throw new ApiError(403, 'Account suspended. Contact campus administrator.');
  }

  if ((user.tokenVersion ?? 0) !== (payload.tokenVersion ?? 0)) {
    throw new ApiError(401, 'Your session has been revoked. Please log in again.');
  }

  if (user.passwordChangedAt && payload.iat) {
    const changedAtSec = Math.floor(user.passwordChangedAt.getTime() / 1000);
    if (payload.iat < changedAtSec) {
      throw new ApiError(401, 'Password was recently changed. Please log in again.');
    }
  }

  req.user = {
    userId: user._id.toString(),
    role: user.role,
    campus: user.campus,
    isEmailVerified: user.isEmailVerified,
  };

  next();
};

/**
 * Optional authentication middleware: attaches req.user if a valid, active,
 * unrevoked token is present; otherwise proceeds as guest.
 */
export const optionalAuth = async (
  req: Request,
  _res: Response,
  next: NextFunction
): Promise<void> => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    next();
    return;
  }

  const token = authHeader.split(' ')[1];
  try {
    const payload = verifyJWT(token);
    const user = await User.findById(payload.userId).select('+tokenVersion +passwordChangedAt');

    if (
      user &&
      !user.isDeleted &&
      user.isActive &&
      (user.tokenVersion ?? 0) === (payload.tokenVersion ?? 0)
    ) {
      req.user = {
        userId: user._id.toString(),
        role: user.role,
        campus: user.campus,
        isEmailVerified: user.isEmailVerified,
      };
    }
  } catch {
    // Silently proceed as guest
  }

  next();
};
