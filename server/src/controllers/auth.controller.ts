import { Request, Response } from 'express';
import User from '../models/User.model';
import { ApiError } from '../utils/ApiError';
import { apiResponse } from '../utils/apiResponse';
import { env } from '../config/env';
import {
  hashPassword,
  comparePassword,
  generateJWT,
  generateAndHashOtp,
  generateAndHashResetToken,
  resolveCampusFromEmail,
} from '../services/auth.service';
import { sendOtpEmail, sendPasswordResetEmail } from '../services/email.service';
import { compareOtp } from '../utils/generateOtp';
import { compareToken } from '../utils/generateToken';

/**
 * POST /api/v1/auth/signup
 */
export const signup = async (req: Request, res: Response): Promise<void> => {
  const { name, email, password, phone, campus, section, referredBy } = req.body;

  const normalizedEmail = email.toLowerCase().trim();
  const existingUser = await User.findOne({ email: normalizedEmail }).select('+isEmailVerified');

  if (existingUser && existingUser.isEmailVerified) {
    throw new ApiError(409, 'An account with this email address already exists');
  }

  const { otp, hashedOtp } = await generateAndHashOtp();
  const otpExpiry = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes
  const hashedPassword = await hashPassword(password);
  const resolvedCampus = campus?.trim() || resolveCampusFromEmail(normalizedEmail);

  let user;
  if (existingUser && !existingUser.isEmailVerified) {
    // Overwrite unverified account details with new signup info
    existingUser.name = name.trim();
    existingUser.passwordHash = hashedPassword;
    existingUser.phone = phone?.trim() || '';
    existingUser.campus = resolvedCampus;
    existingUser.section = section?.trim() || '';
    existingUser.emailVerifyOtp = hashedOtp;
    existingUser.emailVerifyOtpExpiry = otpExpiry;
    user = await existingUser.save();
  } else {
    user = await User.create({
      name: name.trim(),
      email: normalizedEmail,
      passwordHash: hashedPassword,
      phone: phone?.trim() || '',
      campus: resolvedCampus,
      section: section?.trim() || '',
      referredBy: referredBy || null,
      role: normalizedEmail === env.ADMIN_EMAIL.toLowerCase() ? 'admin' : 'student',
      isEmailVerified: false,
      emailVerifyOtp: hashedOtp,
      emailVerifyOtpExpiry: otpExpiry,
    });
  }

  // Send verification OTP email
  await sendOtpEmail(normalizedEmail, otp, user.name);

  res.status(201).json(
    apiResponse(true, 'Signup successful. Please verify your email with the 6-digit OTP sent.', {
      email: user.email,
      campus: user.campus,
    })
  );
};

/**
 * POST /api/v1/auth/verify-otp
 */
export const verifyOtp = async (req: Request, res: Response): Promise<void> => {
  const { email, otp } = req.body;
  const normalizedEmail = email.toLowerCase().trim();

  const user = await User.findOne({ email: normalizedEmail }).select(
    '+emailVerifyOtp +emailVerifyOtpExpiry +isEmailVerified'
  );

  if (!user) {
    throw new ApiError(404, 'User account not found');
  }

  if (user.isEmailVerified) {
    throw new ApiError(400, 'Email address is already verified');
  }

  if (!user.emailVerifyOtp || !user.emailVerifyOtpExpiry) {
    throw new ApiError(400, 'No verification code found. Please request a new one.');
  }

  if (Date.now() > user.emailVerifyOtpExpiry.getTime()) {
    throw new ApiError(400, 'Verification code has expired. Please request a new code.');
  }

  const isOtpValid = await compareOtp(otp, user.emailVerifyOtp);
  if (!isOtpValid) {
    throw new ApiError(400, 'Invalid verification code');
  }

  user.isEmailVerified = true;
  user.emailVerifyOtp = undefined;
  user.emailVerifyOtpExpiry = undefined;

  // Auto-promote to admin if matching ADMIN_EMAIL
  if (normalizedEmail === env.ADMIN_EMAIL.toLowerCase()) {
    user.role = 'admin';
  }

  await user.save();

  const token = generateJWT({
    userId: user._id.toString(),
    role: user.role,
    campus: user.campus,
    isEmailVerified: true,
  });

  res.status(200).json(
    apiResponse(true, 'Email verified successfully', {
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        campus: user.campus,
        section: user.section,
        role: user.role,
        isEmailVerified: true,
      },
    })
  );
};

/**
 * POST /api/v1/auth/resend-otp
 */
export const resendOtp = async (req: Request, res: Response): Promise<void> => {
  const { email } = req.body;
  const normalizedEmail = email.toLowerCase().trim();

  const user = await User.findOne({ email: normalizedEmail }).select('+isEmailVerified');

  if (!user) {
    throw new ApiError(404, 'User account not found');
  }

  if (user.isEmailVerified) {
    throw new ApiError(400, 'Email address is already verified');
  }

  const { otp, hashedOtp } = await generateAndHashOtp();
  user.emailVerifyOtp = hashedOtp;
  user.emailVerifyOtpExpiry = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes
  await user.save();

  await sendOtpEmail(normalizedEmail, otp, user.name);

  res.status(200).json(apiResponse(true, 'A new verification code has been sent to your email', null));
};

/**
 * POST /api/v1/auth/login
 */
export const login = async (req: Request, res: Response): Promise<void> => {
  const { email, password } = req.body;
  const normalizedEmail = email.toLowerCase().trim();

  const user = await User.findOne({ email: normalizedEmail }).select(
    '+passwordHash +isEmailVerified +isActive'
  );

  if (!user || !user.isActive) {
    throw new ApiError(401, 'Invalid email or password');
  }

  const isPasswordValid = await comparePassword(password, user.passwordHash);
  if (!isPasswordValid) {
    throw new ApiError(401, 'Invalid email or password');
  }

  if (!user.isEmailVerified) {
    throw new ApiError(403, 'Please verify your college email address before logging in');
  }

  const token = generateJWT({
    userId: user._id.toString(),
    role: user.role,
    campus: user.campus,
    isEmailVerified: user.isEmailVerified,
  });

  res.status(200).json(
    apiResponse(true, 'Login successful', {
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        campus: user.campus,
        section: user.section,
        role: user.role,
        isEmailVerified: user.isEmailVerified,
      },
    })
  );
};

/**
 * POST /api/v1/auth/forgot-password
 */
export const forgotPassword = async (req: Request, res: Response): Promise<void> => {
  const { email } = req.body;
  const normalizedEmail = email.toLowerCase().trim();

  const user = await User.findOne({ email: normalizedEmail });

  if (user && user.isActive) {
    const { token, hashedToken } = await generateAndHashResetToken();
    user.passwordResetToken = hashedToken;
    user.passwordResetExpiry = new Date(Date.now() + 60 * 60 * 1000); // 1 hour
    await user.save();

    await sendPasswordResetEmail(normalizedEmail, token, user.name);
  }

  // Consistent message to prevent user enumeration
  res.status(200).json(
    apiResponse(
      true,
      'If your email is registered with us, a password reset link has been sent.',
      null
    )
  );
};

/**
 * POST /api/v1/auth/reset-password
 */
export const resetPassword = async (req: Request, res: Response): Promise<void> => {
  const { token, password } = req.body;

  // Find all users with a non-expired password reset request
  const usersWithActiveTokens = await User.find({
    passwordResetExpiry: { $gt: new Date() },
  }).select('+passwordResetToken +passwordResetExpiry');

  let matchedUser = null;
  for (const candidate of usersWithActiveTokens) {
    if (candidate.passwordResetToken) {
      const isMatch = await compareToken(token, candidate.passwordResetToken);
      if (isMatch) {
        matchedUser = candidate;
        break;
      }
    }
  }

  if (!matchedUser) {
    throw new ApiError(400, 'Invalid or expired password reset link');
  }

  matchedUser.passwordHash = await hashPassword(password);
  matchedUser.passwordResetToken = undefined;
  matchedUser.passwordResetExpiry = undefined;
  await matchedUser.save();

  res.status(200).json(
    apiResponse(
      true,
      'Your password has been successfully reset. Please log in with your new password.',
      null
    )
  );
};

/**
 * GET /api/v1/auth/me
 */
export const getMe = async (req: Request, res: Response): Promise<void> => {
  if (!req.user?.userId) {
    throw new ApiError(401, 'Unauthorized');
  }

  const user = await User.findById(req.user.userId);
  if (!user || !user.isActive) {
    throw new ApiError(404, 'User not found');
  }

  res.status(200).json(
    apiResponse(true, 'User profile fetched', {
      id: user._id,
      name: user.name,
      email: user.email,
      phone: user.phone,
      campus: user.campus,
      section: user.section,
      role: user.role,
      isEmailVerified: user.isEmailVerified,
      createdAt: user.createdAt,
    })
  );
};
