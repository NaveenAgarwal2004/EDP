import rateLimit from 'express-rate-limit';

/**
 * Rate limiters configured per SECURITY.md specifications.
 */

// Auth routes: signup, login, forgot-password
export const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 5,
  message: { success: false, message: 'Too many attempts. Please try again in 15 minutes.', data: null },
  standardHeaders: true,
  legacyHeaders: false,
});

// OTP resend
export const otpResendLimiter = rateLimit({
  windowMs: 60 * 60 * 1000, // 1 hour
  max: 3,
  message: { success: false, message: 'Too many OTP requests. Please try again in 1 hour.', data: null },
  standardHeaders: true,
  legacyHeaders: false,
});

// Search
export const searchLimiter = rateLimit({
  windowMs: 60 * 1000, // 1 minute
  max: 30,
  message: { success: false, message: 'Too many search requests. Please slow down.', data: null },
  standardHeaders: true,
  legacyHeaders: false,
});

// ISBN lookup
export const isbnLimiter = rateLimit({
  windowMs: 60 * 1000, // 1 minute
  max: 10,
  message: { success: false, message: 'Too many ISBN lookups. Please slow down.', data: null },
  standardHeaders: true,
  legacyHeaders: false,
});

// Upload
export const uploadLimiter = rateLimit({
  windowMs: 60 * 1000, // 1 minute
  max: 5,
  message: { success: false, message: 'Too many uploads. Please slow down.', data: null },
  standardHeaders: true,
  legacyHeaders: false,
});

// General API limiter
export const generalLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100,
  message: { success: false, message: 'Too many requests. Please try again later.', data: null },
  standardHeaders: true,
  legacyHeaders: false,
});
