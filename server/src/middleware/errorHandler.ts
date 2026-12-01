import { Request, Response, NextFunction } from 'express';
import { ApiError } from '../utils/ApiError';
import { apiResponse } from '../utils/apiResponse';
import { env } from '../config/env';

/**
 * Global error handler middleware.
 * - Known ApiError instances return their statusCode + message.
 * - Unknown errors return 500 with generic message in production.
 * - Stack traces are only included in development.
 */
export const errorHandler = (
  err: Error,
  _req: Request,
  res: Response,
  _next: NextFunction
): void => {
  if (err instanceof ApiError) {
    res.status(err.statusCode).json(apiResponse(false, err.message));
    return;
  }

  // Mongoose validation error
  if (err.name === 'ValidationError') {
    res.status(400).json(apiResponse(false, err.message));
    return;
  }

  // Mongoose duplicate key error
  if (err.name === 'MongoServerError' && (err as unknown as { code?: number }).code === 11000) {
    res.status(409).json(apiResponse(false, 'Duplicate entry. This record already exists.'));
    return;
  }

  // JWT errors
  if (err.name === 'JsonWebTokenError') {
    res.status(401).json(apiResponse(false, 'Invalid token'));
    return;
  }
  if (err.name === 'TokenExpiredError') {
    res.status(401).json(apiResponse(false, 'Token expired'));
    return;
  }

  // Unknown error — hide details in production
  const message = env.NODE_ENV === 'production'
    ? 'Internal server error'
    : err.message || 'Internal server error';

  if (env.NODE_ENV !== 'production') {
    console.error('Unhandled error:', err);
  }

  res.status(500).json(apiResponse(false, message));
};
