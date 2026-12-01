import { z } from 'zod';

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
      (email) => {
        // Basic check that it looks like a campus domain or educational domain
        const domain = email.split('@')[1]?.toLowerCase();
        return domain && (domain.endsWith('.ac.in') || domain.endsWith('.edu.in') || domain.endsWith('.edu'));
      },
      'Please use your official college email (@jecrc.ac.in, etc.)'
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
  section: z.string().trim().optional(),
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

export type SignupFormData = z.infer<typeof signupFormSchema>;
export type LoginFormData = z.infer<typeof loginFormSchema>;
export type OtpFormData = z.infer<typeof otpFormSchema>;
export type ForgotPasswordFormData = z.infer<typeof forgotPasswordFormSchema>;
export type ResetPasswordFormData = z.infer<typeof resetPasswordFormSchema>;
