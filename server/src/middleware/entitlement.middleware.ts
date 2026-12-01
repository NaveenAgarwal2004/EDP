import type { Request, Response, NextFunction } from 'express';
import { ApiError } from '../utils/ApiError';
import { hasActivePlusMembership } from '../services/subscription.service';

/**
 * Server-side entitlement guard for Campus Plus endpoints.
 * Never trusts client flags, headers, or local storage; checks active non-expired DB records.
 */
export const requirePlusEntitlement = async (
  req: Request,
  _res: Response,
  next: NextFunction
): Promise<void> => {
  if (!req.user) {
    next(new ApiError(401, 'Authentication required'));
    return;
  }

  if (req.user.role === 'admin') {
    next();
    return;
  }

  const active = await hasActivePlusMembership(req.user.userId);
  if (!active) {
    next(
      new ApiError(
        403,
        'Active Campus Plus pilot membership required for this feature'
      )
    );
    return;
  }

  next();
};

