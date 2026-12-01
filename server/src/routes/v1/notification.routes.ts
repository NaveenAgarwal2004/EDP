import { Router } from 'express';
import { requireAuth } from '../../middleware/auth.middleware';
import { asyncHandler } from '../../utils/asyncHandler';
import {
  getMyNotificationsHandler,
  markAllNotificationsReadHandler,
  markNotificationReadHandler,
} from '../../controllers/notification.controller';

const router = Router();

router.use(requireAuth);

router.get('/', asyncHandler(getMyNotificationsHandler));
router.patch('/read-all', asyncHandler(markAllNotificationsReadHandler));
router.patch('/:id/read', asyncHandler(markNotificationReadHandler));

export default router;

