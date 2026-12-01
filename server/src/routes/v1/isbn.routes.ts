import { Router } from 'express';
import { getBookByIsbn } from '../../controllers/isbn.controller';
import { requireAuth } from '../../middleware/auth.middleware';
import { isbnLimiter } from '../../middleware/rateLimiter';
import { asyncHandler } from '../../utils/asyncHandler';

const router = Router();

// GET /api/v1/isbn/:isbn — Proxy to Open Library (auth only)
router.get('/:isbn', requireAuth, isbnLimiter, asyncHandler(getBookByIsbn));

export default router;
