import crypto from 'crypto';
import bcrypt from 'bcryptjs';

interface TokenResult {
  token: string;         // Plain 64-char hex token (to send via email link)
  hashedToken: string;   // Hashed token (to store in DB)
}

/**
 * Generate a cryptographically secure password reset token and its bcrypt hash.
 * The plain token is embedded in the reset URL; only the hash is stored.
 */
export const generateResetToken = async (): Promise<TokenResult> => {
  const token = crypto.randomBytes(32).toString('hex');
  const hashedToken = await bcrypt.hash(token, 10);
  return { token, hashedToken };
};

/**
 * Compare a user-submitted token against the stored bcrypt hash.
 */
export const compareToken = async (inputToken: string, hashedToken: string): Promise<boolean> => {
  return bcrypt.compare(inputToken, hashedToken);
};
