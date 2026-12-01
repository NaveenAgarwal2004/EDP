import rateLimit from 'express-rate-limit';

const shouldSkipLimiter = (): boolean =>
  process.env.NODE_ENV === 'test' && process.env.ENABLE_TEST_RATE_LIMIT !== 'true';

/**
 * Rate limiters configured per SECURITY.md specifications.
 */

// Auth routes: signup, login, forgot-password
export const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 5,
  skip: shouldSkipLimiter,
  message: { success: false, message: 'Too many attempts. Please try again in 15 minutes.', data: null },
  standardHeaders: true,
  legacyHeaders: false,
});

// OTP resend
export const otpResendLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  max: 3,
  skip: shouldSkipLimiter,
  message: { success: false, message: 'Too many OTP requests. Please try again in 1 hour.', data: null },
  standardHeaders: true,
  legacyHeaders: false,
});

// Search
export const searchLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 30,
  skip: shouldSkipLimiter,
  message: { success: false, message: 'Too many search requests. Please slow down.', data: null },
  standardHeaders: true,
  legacyHeaders: false,
});

// ISBN lookup
export const isbnLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 10,
  skip: shouldSkipLimiter,
  message: { success: false, message: 'Too many ISBN lookups. Please slow down.', data: null },
  standardHeaders: true,
  legacyHeaders: false,
});

// Upload
export const uploadLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 5,
  skip: shouldSkipLimiter,
  message: { success: false, message: 'Too many uploads. Please slow down.', data: null },
  standardHeaders: true,
  legacyHeaders: false,
});

// Selective AI Assist
export const aiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 20,
  skip: shouldSkipLimiter,
  message: {
    success: false,
    message: 'Too many AI assistant requests. Deterministic search and forms still work without limits.',
    data: null,
  },
  standardHeaders: true,
  legacyHeaders: false,
});

// General API limiter
export const generalLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100,
  skip: shouldSkipLimiter,
  message: { success: false, message: 'Too many requests. Please try again later.', data: null },
  standardHeaders: true,
  legacyHeaders: false,
});
