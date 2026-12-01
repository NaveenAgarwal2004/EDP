import { Router } from 'express';
import {
  signup,
  verifyOtp,
  resendOtp,
  login,
  forgotPassword,
  resetPassword,
  getMe,
} from '../../controllers/auth.controller';
import { validate } from '../../middleware/validate.middleware';
import { requireAuth } from '../../middleware/auth.middleware';
import { authLimiter, otpResendLimiter } from '../../middleware/rateLimiter';
import { asyncHandler } from '../../utils/asyncHandler';
import {
  signupSchema,
  loginSchema,
  verifyOtpSchema,
  resendOtpSchema,
  forgotPasswordSchema,
  resetPasswordSchema,
} from '../../schemas/auth.schema';

const router = Router();

// Registration with OTP verification
router.post('/signup', authLimiter, validate(signupSchema), asyncHandler(signup));
router.post('/verify-otp', validate(verifyOtpSchema), asyncHandler(verifyOtp));
router.post('/resend-otp', otpResendLimiter, validate(resendOtpSchema), asyncHandler(resendOtp));

// Login
router.post('/login', authLimiter, validate(loginSchema), asyncHandler(login));

// Password recovery
router.post(
  '/forgot-password',
  authLimiter,
  validate(forgotPasswordSchema),
  asyncHandler(forgotPassword)
);
router.post('/reset-password', validate(resetPasswordSchema), asyncHandler(resetPassword));

// Current user profile
router.get('/me', requireAuth, asyncHandler(getMe));

export default router;
