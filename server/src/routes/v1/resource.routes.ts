import { Router } from 'express';
import {
  listResourcesHandler,
  submitResourceHandler,
  getMyResourcesHandler,
  getSavedResourcesHandler,
  getResourceByIdHandler,
  requestResourceAccessHandler,
  executeSignedDownloadHandler,
  toggleResourceBookmarkHandler,
  reportResourceHandler,
} from '../../controllers/resource.controller';
import { requireAuth, optionalAuth } from '../../middleware/auth.middleware';
import { requireEmailVerified } from '../../middleware/emailVerified.middleware';
import { validate } from '../../middleware/validate.middleware';
import { asyncHandler } from '../../utils/asyncHandler';
import {
  createResourceReportSchema,
  createResourceSchema,
} from '../../schemas/resource.schema';

const router = Router();

// Static routes BEFORE /:id
router.get('/mine', requireAuth, asyncHandler(getMyResourcesHandler));
router.get('/saved', requireAuth, asyncHandler(getSavedResourcesHandler));

// Public / Campus-gated discovery & protected signed download
router.get('/', optionalAuth, asyncHandler(listResourcesHandler));
router.post(
  '/',
  requireAuth,
  requireEmailVerified,
  validate(createResourceSchema),
  asyncHandler(submitResourceHandler)
);

router.get('/:id/download', asyncHandler(executeSignedDownloadHandler));
router.get('/:id', optionalAuth, asyncHandler(getResourceByIdHandler));
router.post(
  '/:id/access',
  requireAuth,
  requireEmailVerified,
  asyncHandler(requestResourceAccessHandler)
);
router.post('/:id/bookmark', requireAuth, asyncHandler(toggleResourceBookmarkHandler));
router.post(
  '/:id/report',
  requireAuth,
  validate(createResourceReportSchema),
  asyncHandler(reportResourceHandler)
);

export default router;

