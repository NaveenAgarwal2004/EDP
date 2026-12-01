import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { env } from '../config/env';
import { generateOtp } from '../utils/generateOtp';
import { generateResetToken } from '../utils/generateToken';
import { UserRole } from '../models/User.model';

export interface JWTPayload {
  userId: string;
  role: UserRole;
  campus: string;
  tokenVersion: number;
  iat?: number;
  exp?: number;
}

const BCRYPT_PASSWORD_ROUNDS = 12;

export const hashPassword = async (password: string): Promise<string> => {
  return bcrypt.hash(password, BCRYPT_PASSWORD_ROUNDS);
};

export const comparePassword = async (password: string, hash: string): Promise<boolean> => {
  return bcrypt.compare(password, hash);
};

export const generateJWT = (payload: Omit<JWTPayload, 'iat' | 'exp'>): string => {
  return jwt.sign(payload, env.JWT_SECRET, {
    expiresIn: env.JWT_EXPIRES_IN as jwt.SignOptions['expiresIn'],
  });
};

export const verifyJWT = (token: string): JWTPayload => {
  return jwt.verify(token, env.JWT_SECRET) as JWTPayload;
};

export const generateAndHashOtp = async (): Promise<{ otp: string; hashedOtp: string }> => {
  return generateOtp();
};

export const generateAndHashResetToken = async (): Promise<{ token: string; hashedToken: string }> => {
  return generateResetToken();
};

export const getAllowedEmailDomains = (): string[] => {
  return env.ALLOWED_EMAIL_DOMAINS.split(',')
    .map((d) => d.trim().toLowerCase())
    .filter(Boolean);
};

/**
 * Validates that the email belongs to one of the configured exact campus domains.
 */
export const validateEmailDomain = (email: string): boolean => {
  const parts = email.toLowerCase().trim().split('@');
  if (parts.length !== 2) return false;
  const emailDomain = parts[1];
  if (!emailDomain) return false;
  return getAllowedEmailDomains().includes(emailDomain);
};

/**
 * Resolves the campus name associated with the exact email domain.
 * Supports optional CAMPUS_DOMAIN_MAP ("domain1:Campus 1,domain2:Campus 2") or JSON object.
 */
export const resolveCampusFromEmail = (email: string): string => {
  const emailDomain = email.toLowerCase().trim().split('@')[1];
  if (!emailDomain) return env.DEFAULT_CAMPUS_NAME;

  if (env.CAMPUS_DOMAIN_MAP) {
    const raw = env.CAMPUS_DOMAIN_MAP.trim();
    if (raw.startsWith('{')) {
      try {
        const parsed = JSON.parse(raw) as Record<string, string>;
        const mapped = parsed[emailDomain];
        if (mapped) return mapped.trim();
      } catch {
        // Fall through to key:value parser
      }
    } else {
      for (const entry of raw.split(',')) {
        const [domain, campusName] = entry.split(':').map((s) => s.trim());
        if (domain?.toLowerCase() === emailDomain && campusName) {
          return campusName;
        }
      }
    }
  }

  return env.DEFAULT_CAMPUS_NAME;
};
