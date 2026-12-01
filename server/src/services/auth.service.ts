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
  isEmailVerified: boolean;
}

export const hashPassword = async (password: string): Promise<string> => {
  return bcrypt.hash(password, 10);
};

export const comparePassword = async (password: string, hash: string): Promise<boolean> => {
  return bcrypt.compare(password, hash);
};

export const generateJWT = (payload: JWTPayload): string => {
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

/**
 * Validates that the email belongs to one of the allowed campus domains.
 */
export const validateEmailDomain = (email: string): boolean => {
  const allowedDomains = env.ALLOWED_EMAIL_DOMAINS.split(',').map((d) => d.trim().toLowerCase());
  const emailDomain = email.split('@')[1]?.toLowerCase();
  if (!emailDomain) return false;
  return allowedDomains.includes(emailDomain);
};

/**
 * Resolves the campus name associated with the email domain.
 * Defaults to DEFAULT_CAMPUS_NAME if no custom mapping is set.
 */
export const resolveCampusFromEmail = (_email: string): string => {
  return env.DEFAULT_CAMPUS_NAME;
};
