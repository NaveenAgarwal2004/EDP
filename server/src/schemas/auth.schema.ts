import { z } from 'zod';
import mongoose from 'mongoose';
import { getAllowedEmailDomains, validateEmailDomain } from '../services/auth.service';

export const signupSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, 'Name must be at least 2 characters')
    .max(100, 'Name cannot exceed 100 characters'),
  email: z
    .string()
    .trim()
    .email('Invalid email address')
    .superRefine((email, ctx) => {
      if (!validateEmailDomain(email)) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: `Please use your official college email address (${getAllowedEmailDomains()
            .map((d) => `@${d}`)
            .join(', ')})`,
        });
      }
    }),
  password: z
    .string()
    .min(8, 'Password must be at least 8 characters')
    .max(100, 'Password cannot exceed 100 characters')
    .regex(/[A-Za-z]/, 'Password must contain at least one letter')
    .regex(/[0-9]/, 'Password must contain at least one number'),
  phone: z
    .string()
    .trim()
    .optional()
    .refine((val) => !val || /^[6-9]\d{9}$/.test(val.replace(/\s+/g, '')), {
      message: 'Please enter a valid 10-digit Indian phone number',
    }),
  section: z.string().trim().max(60).optional(),
  referredBy: z
    .string()
    .trim()
    .optional()
    .refine((val) => !val || mongoose.Types.ObjectId.isValid(val), {
      message: 'Invalid referral ID',
    }),
});

export const loginSchema = z.object({
  email: z.string().trim().email('Invalid email address'),
  password: z.string().min(1, 'Password is required'),
});

export const verifyOtpSchema = z.object({
  email: z.string().trim().email('Invalid email address'),
  otp: z
    .string()
    .trim()
    .length(6, 'OTP must be exactly 6 digits')
    .regex(/^\d{6}$/, 'OTP must be 6 numeric digits'),
});

export const resendOtpSchema = z.object({
  email: z.string().trim().email('Invalid email address'),
});

export const forgotPasswordSchema = z.object({
  email: z.string().trim().email('Invalid email address'),
});

export const resetPasswordSchema = z.object({
  token: z.string().trim().min(1, 'Reset token is required'),
  password: z
    .string()
    .min(8, 'Password must be at least 8 characters')
    .max(100, 'Password cannot exceed 100 characters')
    .regex(/[A-Za-z]/, 'Password must contain at least one letter')
    .regex(/[0-9]/, 'Password must contain at least one number'),
});

export const updateProfileSchema = z.object({
  name: z.string().trim().min(2).max(100).optional(),
  phone: z
    .string()
    .trim()
    .optional()
    .refine((val) => !val || /^[6-9]\d{9}$/.test(val.replace(/\s+/g, '')), {
      message: 'Please enter a valid 10-digit Indian phone number',
    }),
  section: z.string().trim().max(60).optional(),
  school: z.string().trim().max(120).optional(),
  course: z.string().trim().max(120).optional(),
  semester: z.string().trim().max(40).optional(),
  batch: z.string().trim().max(40).optional(),
  specialization: z.string().trim().max(120).optional(),
  skills: z.array(z.string().trim().min(1).max(40)).max(20).optional(),
  interests: z.array(z.string().trim().min(1).max(40)).max(20).optional(),
  bio: z.string().trim().max(500).optional(),
  avatarUrl: z
    .string()
    .trim()
    .optional()
    .refine((val) => !val || val.startsWith('https://'), {
      message: 'Avatar URL must use HTTPS',
    }),
  mentorshipPreference: z.enum(['none', 'seeking', 'offering', 'both']).optional(),
});

export const updatePrivacySchema = z.object({
  profileVisibility: z.enum(['campus', 'connections', 'private']).optional(),
  showPhone: z.boolean().optional(),
  showEmail: z.boolean().optional(),
});

export const deleteAccountSchema = z.object({
  password: z.string().min(1, 'Current password is required to delete your account'),
});

export type SignupInput = z.infer<typeof signupSchema>;
export type LoginInput = z.infer<typeof loginSchema>;
export type VerifyOtpInput = z.infer<typeof verifyOtpSchema>;
export type ResendOtpInput = z.infer<typeof resendOtpSchema>;
export type ForgotPasswordInput = z.infer<typeof forgotPasswordSchema>;
export type ResetPasswordInput = z.infer<typeof resetPasswordSchema>;
export type UpdateProfileInput = z.infer<typeof updateProfileSchema>;
export type UpdatePrivacyInput = z.infer<typeof updatePrivacySchema>;
export type DeleteAccountInput = z.infer<typeof deleteAccountSchema>;
