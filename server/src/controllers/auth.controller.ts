import { Request, Response } from 'express';
import User, { type IUser } from '../models/User.model';
import Listing from '../models/Listing.model';
import DemandPost from '../models/DemandPost.model';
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
import { increment } from '../services/stats.service';
import { compareOtp } from '../utils/generateOtp';
import { compareToken } from '../utils/generateToken';

const formatSafeUser = (user: IUser) => ({
  id: user._id.toString(),
  name: user.name,
  email: user.email,
  phone: user.phone || '',
  campus: user.campus,
  section: user.section || '',
  role: user.role,
  isEmailVerified: user.isEmailVerified,
  isActive: user.isActive,
  school: user.school || '',
  course: user.course || '',
  semester: user.semester || '',
  batch: user.batch || '',
  specialization: user.specialization || '',
  skills: user.skills || [],
  interests: user.interests || [],
  bio: user.bio || '',
  avatarUrl: user.avatarUrl || '',
  mentorshipPreference: user.mentorshipPreference || 'none',
  isMentorApproved: Boolean(user.isMentorApproved),
  profileVisibility: user.profileVisibility || 'campus',
  showPhone: user.showPhone ?? true,
  showEmail: user.showEmail ?? true,
  createdAt: user.createdAt,
  updatedAt: user.updatedAt,
});

/**
 * POST /api/v1/auth/signup
 */
export const signup = async (req: Request, res: Response): Promise<void> => {
  const { name, email, password, phone, section, referredBy } = req.body;

  const normalizedEmail = email.toLowerCase().trim();
  const existingUser = await User.findOne({ email: normalizedEmail });

  if (existingUser?.isDeleted) {
    throw new ApiError(409, 'This email cannot be reused after account deletion.');
  }

  if (existingUser && !existingUser.isActive) {
    throw new ApiError(403, 'Account suspended. Contact campus administrator.');
  }

  if (existingUser && existingUser.isEmailVerified) {
    throw new ApiError(409, 'An account with this email address already exists');
  }

  const { otp, hashedOtp } = await generateAndHashOtp();
  const otpExpiry = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes
  const hashedPassword = await hashPassword(password);
  const resolvedCampus = resolveCampusFromEmail(normalizedEmail);

  let user: IUser;
  if (existingUser && !existingUser.isEmailVerified) {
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

  const user = await User.findOne({ email: normalizedEmail, isDeleted: false }).select(
    '+emailVerifyOtp +emailVerifyOtpExpiry +tokenVersion'
  );

  if (!user) {
    throw new ApiError(404, 'User account not found');
  }

  if (!user.isActive) {
    throw new ApiError(403, 'Account suspended. Contact campus administrator.');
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

  if (normalizedEmail === env.ADMIN_EMAIL.toLowerCase()) {
    user.role = 'admin';
  }

  await user.save();

  // Increment verified student counter once upon verification (fire-and-forget)
  increment('totalUsers');

  const token = generateJWT({
    userId: user._id.toString(),
    role: user.role,
    campus: user.campus,
    tokenVersion: user.tokenVersion ?? 0,
  });

  res.status(200).json(
    apiResponse(true, 'Email verified successfully', {
      token,
      user: formatSafeUser(user),
    })
  );
};

/**
 * POST /api/v1/auth/resend-otp
 */
export const resendOtp = async (req: Request, res: Response): Promise<void> => {
  const { email } = req.body;
  const normalizedEmail = email.toLowerCase().trim();

  const user = await User.findOne({ email: normalizedEmail, isDeleted: false });

  if (!user) {
    throw new ApiError(404, 'User account not found');
  }

  if (!user.isActive) {
    throw new ApiError(403, 'Account suspended. Contact campus administrator.');
  }

  if (user.isEmailVerified) {
    throw new ApiError(400, 'Email address is already verified');
  }

  const { otp, hashedOtp } = await generateAndHashOtp();
  user.emailVerifyOtp = hashedOtp;
  user.emailVerifyOtpExpiry = new Date(Date.now() + 10 * 60 * 1000);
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

  const user = await User.findOne({ email: normalizedEmail, isDeleted: false }).select(
    '+passwordHash +tokenVersion'
  );

  if (!user) {
    throw new ApiError(401, 'Invalid email or password');
  }

  const isPasswordValid = await comparePassword(password, user.passwordHash);
  if (!isPasswordValid) {
    throw new ApiError(401, 'Invalid email or password');
  }

  if (!user.isActive) {
    throw new ApiError(403, 'Your account has been suspended. Contact campus administrator.');
  }

  if (!user.isEmailVerified) {
    throw new ApiError(403, 'Please verify your college email address before logging in');
  }

  const token = generateJWT({
    userId: user._id.toString(),
    role: user.role,
    campus: user.campus,
    tokenVersion: user.tokenVersion ?? 0,
  });

  res.status(200).json(
    apiResponse(true, 'Login successful', {
      token,
      user: formatSafeUser(user),
    })
  );
};

/**
 * POST /api/v1/auth/forgot-password
 */
export const forgotPassword = async (req: Request, res: Response): Promise<void> => {
  const { email } = req.body;
  const normalizedEmail = email.toLowerCase().trim();

  const user = await User.findOne({ email: normalizedEmail, isDeleted: false });

  if (user && user.isActive) {
    const { token, hashedToken } = await generateAndHashResetToken();
    user.passwordResetToken = hashedToken;
    user.passwordResetExpiry = new Date(Date.now() + 30 * 60 * 1000); // 30 minutes per SECURITY.md
    await user.save();

    await sendPasswordResetEmail(normalizedEmail, token, user.name);
  }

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

  const usersWithActiveTokens = await User.find({
    passwordResetExpiry: { $gt: new Date() },
    isDeleted: false,
    isActive: true,
  }).select('+passwordResetToken +passwordResetExpiry +tokenVersion');

  let matchedUser: IUser | null = null;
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
  matchedUser.passwordChangedAt = new Date();
  matchedUser.tokenVersion = (matchedUser.tokenVersion ?? 0) + 1;
  await matchedUser.save();

  res.status(200).json(
    apiResponse(
      true,
      'Your password has been successfully reset. All prior sessions have been signed out.',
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

  const user = await User.findOne({ _id: req.user.userId, isDeleted: false }).select(
    '-passwordHash -emailVerifyOtp -emailVerifyOtpExpiry -passwordResetToken -passwordResetExpiry'
  );
  if (!user || !user.isActive) {
    throw new ApiError(404, 'User not found');
  }

  res.status(200).json(apiResponse(true, 'User profile fetched', formatSafeUser(user)));
};

/**
 * PATCH /api/v1/auth/profile
 */
export const updateProfile = async (req: Request, res: Response): Promise<void> => {
  if (!req.user?.userId) {
    throw new ApiError(401, 'Unauthorized');
  }

  const user = await User.findOne({ _id: req.user.userId, isDeleted: false }).select(
    '-passwordHash -emailVerifyOtp -emailVerifyOtpExpiry -passwordResetToken -passwordResetExpiry'
  );
  if (!user || !user.isActive) {
    throw new ApiError(404, 'User not found');
  }

  const allowedFields = [
    'name',
    'phone',
    'section',
    'school',
    'course',
    'semester',
    'batch',
    'specialization',
    'skills',
    'interests',
    'bio',
    'avatarUrl',
    'mentorshipPreference',
  ] as const;

  for (const field of allowedFields) {
    if (req.body[field] !== undefined) {
      user.set(field, req.body[field]);
    }
  }

  await user.save();

  res.status(200).json(apiResponse(true, 'Profile updated successfully', formatSafeUser(user)));
};

/**
 * PATCH /api/v1/auth/privacy
 */
export const updatePrivacy = async (req: Request, res: Response): Promise<void> => {
  if (!req.user?.userId) {
    throw new ApiError(401, 'Unauthorized');
  }

  const user = await User.findOne({ _id: req.user.userId, isDeleted: false }).select(
    '-passwordHash -emailVerifyOtp -emailVerifyOtpExpiry -passwordResetToken -passwordResetExpiry'
  );
  if (!user || !user.isActive) {
    throw new ApiError(404, 'User not found');
  }

  if (req.body.profileVisibility !== undefined) {
    user.profileVisibility = req.body.profileVisibility;
  }
  if (req.body.showPhone !== undefined) {
    user.showPhone = req.body.showPhone;
  }
  if (req.body.showEmail !== undefined) {
    user.showEmail = req.body.showEmail;
  }

  await user.save();

  res.status(200).json(apiResponse(true, 'Privacy preferences updated', formatSafeUser(user)));
};

/**
 * DELETE /api/v1/auth/account
 * Soft-delete account, revoke sessions, anonymize PII, and soft-delete active content.
 * Retention: Anonymized account IDs and transaction/moderation audit references are retained for integrity.
 */
export const deleteAccount = async (req: Request, res: Response): Promise<void> => {
  if (!req.user?.userId) {
    throw new ApiError(401, 'Unauthorized');
  }

  const user = await User.findOne({ _id: req.user.userId, isDeleted: false }).select(
    '+passwordHash +tokenVersion'
  );
  if (!user) {
    throw new ApiError(404, 'User not found');
  }

  const isPasswordValid = await comparePassword(req.body.password, user.passwordHash);
  if (!isPasswordValid) {
    throw new ApiError(401, 'Incorrect password');
  }

  const now = new Date();
  user.isDeleted = true;
  user.isActive = false;
  user.deletedAt = now;
  user.tokenVersion = (user.tokenVersion ?? 0) + 1;
  user.name = 'Deleted Student';
  user.email = `deleted_${user._id.toString()}@anonymized.local`;
  user.phone = '';
  user.section = '';
  user.school = '';
  user.course = '';
  user.semester = '';
  user.batch = '';
  user.specialization = '';
  user.skills = [];
  user.interests = [];
  user.bio = '';
  user.avatarUrl = '';
  user.mentorshipPreference = 'none';
  user.isMentorApproved = false;
  user.profileVisibility = 'private';
  user.showPhone = false;
  user.showEmail = false;
  user.emailVerifyOtp = undefined;
  user.emailVerifyOtpExpiry = undefined;
  user.passwordResetToken = undefined;
  user.passwordResetExpiry = undefined;

  await user.save();

  await Promise.all([
    Listing.updateMany(
      { lister: user._id, isDeleted: false },
      { $set: { isDeleted: true, deletedAt: now, status: 'expired' } }
    ),
    DemandPost.updateMany(
      { requester: user._id, isDeleted: false },
      { $set: { isDeleted: true, deletedAt: now, status: 'expired' } }
    ),
  ]);

  res.status(200).json(
    apiResponse(true, 'Account deleted and personal data anonymized', {
      deletedAt: now.toISOString(),
      retentionNote:
        'Personal identifiers removed; anonymized records may be retained for active disputes and platform audit logs.',
    })
  );
};
