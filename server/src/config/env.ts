import { z } from 'zod';
import dotenv from 'dotenv';

dotenv.config();

const envSchema = z.object({
  PORT: z.string().default('5000'),
  NODE_ENV: z.enum(['development', 'production', 'test']).default('development'),
  ENABLE_CRON: z.string().default('false'),

  // MongoDB
  MONGODB_URI: z.string().min(1, 'MONGODB_URI is required'),

  // JWT
  JWT_SECRET: z.string().min(64, 'JWT_SECRET must be at least 64 characters'),
  JWT_EXPIRES_IN: z.string().default('7d'),

  // Email (Nodemailer / Gmail SMTP)
  EMAIL_FROM_NAME: z.string().default('CampusBookExchange'),
  EMAIL_FROM_ADDRESS: z.string().email('EMAIL_FROM_ADDRESS must be a valid email'),
  EMAIL_APP_PASSWORD: z.string().min(1, 'EMAIL_APP_PASSWORD is required'),

  // Cloudinary
  CLOUDINARY_CLOUD_NAME: z.string().min(1, 'CLOUDINARY_CLOUD_NAME is required'),
  CLOUDINARY_API_KEY: z.string().min(1, 'CLOUDINARY_API_KEY is required'),
  CLOUDINARY_API_SECRET: z.string().min(1, 'CLOUDINARY_API_SECRET is required'),
  CLOUDINARY_UPLOAD_FOLDER: z.string().default('campus-book-exchange/listings'),

  // Admin
  ADMIN_EMAIL: z.string().email('ADMIN_EMAIL must be a valid email'),

  // Campus
  ALLOWED_EMAIL_DOMAINS: z.string().min(1, 'ALLOWED_EMAIL_DOMAINS is required').default('jecrcu.edu.in'),
  DEFAULT_CAMPUS_NAME: z.string().default('JECRC University'),
  CAMPUS_DOMAIN_MAP: z.string().optional(),

  // CORS
  FRONTEND_URL: z.string().url('FRONTEND_URL must be a valid URL'),

  // Sentry
  SENTRY_DSN: z.string().optional(),

  // Open Library
  OPEN_LIBRARY_BASE_URL: z.string().default('https://openlibrary.org/api/books'),

  // Selective AI (Optional — deterministic fallbacks operate with zero keys)
  AI_ENABLED: z.string().default('false'),
  GEMINI_API_KEY: z.string().optional(),
  GEMINI_MODEL: z.string().default('gemini-2.0-flash-lite'),
});

const parsed = envSchema.safeParse(process.env);

if (!parsed.success) {
  const formatted = parsed.error.format();
  console.error('❌ Invalid environment variables:');
  console.error(JSON.stringify(formatted, null, 2));
  process.exit(1);
}

export const env = parsed.data;
