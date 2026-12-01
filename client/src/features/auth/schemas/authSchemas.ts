import { z } from 'zod';

const ALLOWED_DOMAINS = (
  (import.meta.env.VITE_ALLOWED_EMAIL_DOMAINS as string | undefined) || 'jecrcu.edu.in'
)
  .split(',')
  .map((d) => d.trim().toLowerCase())
  .filter(Boolean);

export const isAllowedCampusEmail = (email: string): boolean => {
  const parts = email.toLowerCase().trim().split('@');
  if (parts.length !== 2) return false;
  return ALLOWED_DOMAINS.includes(parts[1]);
};

export const signupFormSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, 'Name must be at least 2 characters')
    .max(100, 'Name cannot exceed 100 characters'),
  email: z
    .string()
    .trim()
    .email('Please enter a valid email address')
    .refine(
      isAllowedCampusEmail,
      `Please use your official student email (${ALLOWED_DOMAINS.map((d) => `@${d}`).join(', ')})`
    ),
  password: z
    .string()
    .min(8, 'Password must be at least 8 characters')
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
});

export const loginFormSchema = z.object({
  email: z.string().trim().email('Please enter a valid email address'),
  password: z.string().min(1, 'Password is required'),
});

export const otpFormSchema = z.object({
  otp: z
    .string()
    .trim()
    .length(6, 'Verification code must be exactly 6 digits')
    .regex(/^\d{6}$/, 'Must be 6 digits'),
});

export const forgotPasswordFormSchema = z.object({
  email: z.string().trim().email('Please enter a valid email address'),
});

export const resetPasswordFormSchema = z
  .object({
    password: z
      .string()
      .min(8, 'Password must be at least 8 characters')
      .regex(/[A-Za-z]/, 'Password must contain at least one letter')
      .regex(/[0-9]/, 'Password must contain at least one number'),
    confirmPassword: z.string().min(1, 'Please confirm your password'),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword'],
  });

export const profileFormSchema = z.object({
  name: z.string().trim().min(2, 'Name must be at least 2 characters').max(100),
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
  skillsText: z.string().trim().max(400).optional(),
  interestsText: z.string().trim().max(400).optional(),
  bio: z.string().trim().max(500, 'Bio cannot exceed 500 characters').optional(),
  avatarUrl: z
    .string()
    .trim()
    .optional()
    .refine((val) => !val || val.startsWith('https://'), {
      message: 'Avatar URL must start with https://',
    }),
  mentorshipPreference: z.enum(['none', 'seeking', 'offering', 'both']),
});

export const privacyFormSchema = z.object({
  profileVisibility: z.enum(['campus', 'connections', 'private']),
  showPhone: z.boolean(),
  showEmail: z.boolean(),
});

export const deleteAccountFormSchema = z.object({
  password: z.string().min(1, 'Please enter your current password to confirm'),
});

export type SignupFormData = z.infer<typeof signupFormSchema>;
export type LoginFormData = z.infer<typeof loginFormSchema>;
export type OtpFormData = z.infer<typeof otpFormSchema>;
export type ForgotPasswordFormData = z.infer<typeof forgotPasswordFormSchema>;
export type ResetPasswordFormData = z.infer<typeof resetPasswordFormSchema>;
export type ProfileFormData = z.infer<typeof profileFormSchema>;
export type PrivacyFormData = z.infer<typeof privacyFormSchema>;
export type DeleteAccountFormData = z.infer<typeof deleteAccountFormSchema>;
