import { Request, Response, NextFunction } from 'express';
import { ZodSchema } from 'zod';
import { apiResponse } from '../utils/apiResponse';

/**
 * Validate req.body against a Zod schema.
 * On success, replaces req.body with the clean, typed data.
 * On failure, returns 400 with flattened validation errors.
 */
export const validate = (schema: ZodSchema) => {
  return (req: Request, res: Response, next: NextFunction): void => {
    const result = schema.safeParse(req.body);
    if (!result.success) {
      res.status(400).json(
        apiResponse(false, 'Validation failed', result.error.flatten() as never)
      );
      return;
    }
    req.body = result.data;
    next();
  };
};
