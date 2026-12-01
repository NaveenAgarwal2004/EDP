import { Router } from 'express';
import { getPlatformStats } from '../../controllers/stats.controller';
import { asyncHandler } from '../../utils/asyncHandler';

const router = Router();

// GET /api/v1/stats — Public live platform stats
router.get('/', asyncHandler(getPlatformStats));

export default router;
