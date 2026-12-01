import { transporter, emailDefaults } from '../config/email';
import { env } from '../config/env';

/**
 * Send 6-digit OTP verification email to user upon registration or resend.
 */
export const sendOtpEmail = async (to: string, otp: string, name: string): Promise<void> => {
  const mailOptions = {
    ...emailDefaults,
    to,
    subject: `${otp} is your verification code for CampusBookExchange`,
    text: `Hello ${name},\n\nYour 6-digit verification code is: ${otp}\n\nThis code expires in 10 minutes.\nIf you did not request this code, please ignore this email.\n\nBest,\nCampusBookExchange Team`,
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 520px; margin: 0 auto; padding: 24px; border: 1px solid #e2e8f0; rounded: 8px;">
        <h2 style="color: #4F46E5; margin-top: 0;">Verify your campus account</h2>
        <p style="color: #334155; font-size: 15px;">Hello <strong>${name}</strong>,</p>
        <p style="color: #334155; font-size: 15px;">Enter the following 6-digit verification code to complete your signup:</p>
        <div style="background-color: #EEF2FF; border: 1px dashed #6366F1; border-radius: 8px; padding: 18px; text-align: center; margin: 24px 0;">
          <span style="font-size: 32px; font-weight: 700; letter-spacing: 6px; color: #4F46E5;">${otp}</span>
        </div>
        <p style="color: #64748B; font-size: 13px;">This code will expire in <strong>10 minutes</strong>. If you did not create an account, you can safely ignore this email.</p>
        <hr style="border: none; border-top: 1px solid #e2e8f0; margin: 24px 0;" />
        <p style="color: #94A3B8; font-size: 12px; margin-bottom: 0;">CampusBookExchange • Student Peer-to-Peer Textbook Marketplace</p>
      </div>
    `,
  };

  try {
    await transporter.sendMail(mailOptions);
  } catch (error) {
    console.error('Failed to send OTP email:', error);
    // In development, log OTP to console so dev flow is unblocked if SMTP isn't configured
    if (env.NODE_ENV !== 'production') {
      console.info(`[DEV MODE] OTP for ${to}: ${otp}`);
    }
  }
};

/**
 * Send password reset link to user.
 */
export const sendPasswordResetEmail = async (to: string, resetToken: string, name: string): Promise<void> => {
  const resetUrl = `${env.FRONTEND_URL}/reset-password?token=${resetToken}`;

  const mailOptions = {
    ...emailDefaults,
    to,
    subject: 'Reset your password — CampusBookExchange',
    text: `Hello ${name},\n\nYou requested to reset your password. Click the link below to set a new password:\n\n${resetUrl}\n\nThis link expires in 1 hour.\nIf you did not request this, please ignore this email.\n\nBest,\nCampusBookExchange Team`,
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 520px; margin: 0 auto; padding: 24px; border: 1px solid #e2e8f0; border-radius: 8px;">
        <h2 style="color: #4F46E5; margin-top: 0;">Reset Your Password</h2>
        <p style="color: #334155; font-size: 15px;">Hello <strong>${name}</strong>,</p>
        <p style="color: #334155; font-size: 15px;">We received a request to reset your password for CampusBookExchange. Click the button below to proceed:</p>
        <div style="text-align: center; margin: 28px 0;">
          <a href="${resetUrl}" style="background-color: #4F46E5; color: #ffffff; text-decoration: none; padding: 12px 24px; border-radius: 6px; font-weight: 600; display: inline-block;">Reset Password</a>
        </div>
        <p style="color: #64748B; font-size: 13px;">Or copy and paste this URL into your browser:<br /><a href="${resetUrl}" style="color: #4F46E5;">${resetUrl}</a></p>
        <p style="color: #64748B; font-size: 13px;">This link will expire in <strong>1 hour</strong>.</p>
        <hr style="border: none; border-top: 1px solid #e2e8f0; margin: 24px 0;" />
        <p style="color: #94A3B8; font-size: 12px; margin-bottom: 0;">CampusBookExchange • Student Peer-to-Peer Textbook Marketplace</p>
      </div>
    `,
  };

  try {
    await transporter.sendMail(mailOptions);
  } catch (error) {
    console.error('Failed to send password reset email:', error);
    if (env.NODE_ENV !== 'production') {
      console.info(`[DEV MODE] Password Reset Link for ${to}: ${resetUrl}`);
    }
  }
};

/**
 * Send instant alert to seller when a student clicks to contact them (fire-and-forget).
 */
export const sendContactNotification = async (
  to: string,
  sellerName: string,
  bookTitle: string,
  buyerName: string,
  buyerPhone?: string
): Promise<void> => {
  const mailOptions = {
    ...emailDefaults,
    to,
    subject: `Someone is interested in your book: "${bookTitle}"`,
    text: `Hello ${sellerName},\n\n${buyerName} just viewed your contact info for "${bookTitle}".${buyerPhone ? ` Their phone: ${buyerPhone}` : ''}\n\nExpect a message or call soon!\n\nBest,\nCampusBookExchange Team`,
  };

  transporter.sendMail(mailOptions).catch((err) => {
    console.error('Failed to send contact notification email:', err.message);
  });
};

/**
 * Send listing expiry reminder to seller (fire-and-forget).
 */
export const sendExpiryReminder = async (
  to: string,
  userName: string,
  bookTitle: string,
  daysLeft: number,
  listingId: string
): Promise<void> => {
  const renewUrl = `${env.FRONTEND_URL}/dashboard?renew=${listingId}`;

  const mailOptions = {
    ...emailDefaults,
    to,
    subject: `Your book listing "${bookTitle}" expires in ${daysLeft} days`,
    text: `Hello ${userName},\n\nYour listing for "${bookTitle}" will expire in ${daysLeft} days.\nIf the book is still available, renew it anytime from your dashboard:\n${renewUrl}\n\nBest,\nCampusBookExchange Team`,
  };

  transporter.sendMail(mailOptions).catch((err) => {
    console.error('Failed to send expiry reminder email:', err.message);
  });
};
