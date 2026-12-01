import { Router } from 'express';
import { searchHandler } from '../../controllers/search.controller';
import { optionalAuth } from '../../middleware/auth.middleware';
import { searchLimiter } from '../../middleware/rateLimiter';
import { asyncHandler } from '../../utils/asyncHandler';

const router = Router();

// GET /api/v1/search
router.get('/', optionalAuth, searchLimiter, asyncHandler(searchHandler));

export default router;
