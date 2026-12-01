import { Router } from 'express';
import { uploadListingImages, uploadResourcePdfHandler } from '../../controllers/upload.controller';
import { requireAuth } from '../../middleware/auth.middleware';
import { requireEmailVerified } from '../../middleware/emailVerified.middleware';
import {
  uploadMiddleware,
  uploadResourcePdfMiddleware,
} from '../../middleware/upload.middleware';
import { uploadLimiter } from '../../middleware/rateLimiter';
import { asyncHandler } from '../../utils/asyncHandler';

const router = Router();

// POST /api/v1/upload/images — Upload 1–3 images to Cloudinary (auth + verified only)
router.post(
  '/images',
  requireAuth,
  requireEmailVerified,
  uploadLimiter,
  uploadMiddleware,
  asyncHandler(uploadListingImages)
);

// POST /api/v1/upload/resource — Upload validated PDF for Academic Resource Library
router.post(
  '/resource',
  requireAuth,
  requireEmailVerified,
  uploadLimiter,
  uploadResourcePdfMiddleware,
  asyncHandler(uploadResourcePdfHandler)
);

export default router;
