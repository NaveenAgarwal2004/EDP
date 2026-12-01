import crypto from 'crypto';
import bcrypt from 'bcryptjs';

interface OtpResult {
  otp: string;         // Plain 6-digit OTP (to send via email)
  hashedOtp: string;   // Hashed OTP (to store in DB)
}

/**
 * Generate a cryptographically secure 6-digit OTP and its bcrypt hash.
 * The plain OTP is sent to the user via email; only the hash is stored.
 */
export const generateOtp = async (): Promise<OtpResult> => {
  const otp = crypto.randomInt(100000, 999999).toString();
  const hashedOtp = await bcrypt.hash(otp, 10);
  return { otp, hashedOtp };
};

/**
 * Compare a user-submitted OTP against the stored bcrypt hash.
 */
export const compareOtp = async (inputOtp: string, hashedOtp: string): Promise<boolean> => {
  return bcrypt.compare(inputOtp, hashedOtp);
};
