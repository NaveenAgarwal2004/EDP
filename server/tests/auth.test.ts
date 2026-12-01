import { describe, it, expect, beforeAll, afterAll, beforeEach, vi } from 'vitest';
import request from 'supertest';
import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';

// Configure required env before importing app
process.env.NODE_ENV = 'test';
process.env.PORT = '5099';
process.env.MONGODB_URI = 'mongodb://127.0.0.1:27017/test-placeholder';
process.env.JWT_SECRET = 'a'.repeat(64);
process.env.JWT_EXPIRES_IN = '7d';
process.env.EMAIL_FROM_NAME = 'CampusBookExchange';
process.env.EMAIL_FROM_ADDRESS = 'noreply@jecrcu.edu.in';
process.env.EMAIL_APP_PASSWORD = 'test-app-password';
process.env.CLOUDINARY_CLOUD_NAME = 'test-cloud';
process.env.CLOUDINARY_API_KEY = '123456';
process.env.CLOUDINARY_API_SECRET = 'test-secret';
process.env.ADMIN_EMAIL = 'admin@jecrcu.edu.in';
process.env.ALLOWED_EMAIL_DOMAINS = 'jecrcu.edu.in';
process.env.DEFAULT_CAMPUS_NAME = 'JECRC University';
process.env.FRONTEND_URL = 'http://localhost:5173';

const sentEmails: Array<{ to: string; subject: string; text: string }> = [];

vi.mock('../src/config/email', () => ({
  transporter: {
    sendMail: vi.fn(async (mailOptions: { to: string; subject: string; text: string }) => {
      sentEmails.push(mailOptions);
      return { messageId: 'mock-id' };
    }),
    verify: vi.fn(async () => true),
  },
  emailDefaults: { from: '"CampusBookExchange" <noreply@jecrcu.edu.in>' },
}));

import app from '../src/index';
import User from '../src/models/User.model';
import Listing from '../src/models/Listing.model';
import PlatformStats from '../src/models/PlatformStats.model';

let mongoServer: MongoMemoryServer;

const extractOtp = (text: string): string => {
  const match = text.match(/(\d{6})/);
  if (!match) throw new Error('OTP not found in email text');
  return match[1];
};

const extractResetToken = (text: string): string => {
  const match = text.match(/token=([a-f0-9]+)/i);
  if (!match) throw new Error('Reset token not found in email text');
  return match[1];
};

describe('Phase 1 — Authentication, Profiles, Privacy & Session Revocation', () => {
  beforeAll(async () => {
    mongoServer = await MongoMemoryServer.create();
    await mongoose.connect(mongoServer.getUri());
  });

  afterAll(async () => {
    await mongoose.disconnect();
    await mongoServer.stop();
  });

  beforeEach(async () => {
    sentEmails.length = 0;
    const collections = mongoose.connection.collections;
    for (const key of Object.keys(collections)) {
      await collections[key].deleteMany({});
    }
  });

  it('enforces exact @jecrcu.edu.in domain and rejects non-campus emails', async () => {
    const res = await request(app).post('/api/v1/auth/signup').send({
      name: 'Test Student',
      email: 'student@gmail.com',
      password: 'Password123',
    });

    expect(res.status).toBe(400);
    expect(res.body.success).toBe(false);
  });

  it('completes signup, omits OTP from subject line, verifies OTP, increments totalUsers, and logs in', async () => {
    const signupRes = await request(app).post('/api/v1/auth/signup').send({
      name: 'Aarav Sharma',
      email: 'aarav.sharma@jecrcu.edu.in',
      password: 'Password123',
      phone: '9876543210',
      campus: 'Spoofed Campus',
    });

    expect(signupRes.status).toBe(201);
    expect(signupRes.body.data.campus).toBe('JECRC University');
    expect(sentEmails).toHaveLength(1);

    const otp = extractOtp(sentEmails[0].text);
    expect(sentEmails[0].subject).not.toContain(otp);

    const verifyRes = await request(app).post('/api/v1/auth/verify-otp').send({
      email: 'aarav.sharma@jecrcu.edu.in',
      otp,
    });

    expect(verifyRes.status).toBe(200);
    expect(verifyRes.body.data.token).toBeTruthy();
    expect(verifyRes.body.data.user.isEmailVerified).toBe(true);
    expect(verifyRes.body.data.user.campus).toBe('JECRC University');

    // Allow fire-and-forget stats increment to settle
    await new Promise((r) => setTimeout(r, 100));
    const stats = await PlatformStats.findOne();
    expect(stats?.totalUsers).toBe(1);

    // Replay OTP must fail
    const replayRes = await request(app).post('/api/v1/auth/verify-otp').send({
      email: 'aarav.sharma@jecrcu.edu.in',
      otp,
    });
    expect(replayRes.status).toBe(400);

    // Login works
    const loginRes = await request(app).post('/api/v1/auth/login').send({
      email: 'aarav.sharma@jecrcu.edu.in',
      password: 'Password123',
    });
    expect(loginRes.status).toBe(200);
    expect(loginRes.body.data.token).toBeTruthy();
  });

  it('revokes prior JWTs immediately on password reset and enforces 30-min reset window', async () => {
    await request(app).post('/api/v1/auth/signup').send({
      name: 'Riya Verma',
      email: 'riya.verma@jecrcu.edu.in',
      password: 'Password123',
    });
    const otp = extractOtp(sentEmails[0].text);
    const verifyRes = await request(app).post('/api/v1/auth/verify-otp').send({
      email: 'riya.verma@jecrcu.edu.in',
      otp,
    });
    const oldToken = verifyRes.body.data.token as string;

    // Old token works before reset
    const meBefore = await request(app)
      .get('/api/v1/auth/me')
      .set('Authorization', `Bearer ${oldToken}`);
    expect(meBefore.status).toBe(200);

    // Forgot password
    const forgotRes = await request(app)
      .post('/api/v1/auth/forgot-password')
      .send({ email: 'riya.verma@jecrcu.edu.in' });
    expect(forgotRes.status).toBe(200);
    expect(sentEmails).toHaveLength(2);
    expect(sentEmails[1].text).toContain('30 minutes');

    const resetToken = extractResetToken(sentEmails[1].text);

    // Reset password
    const resetRes = await request(app).post('/api/v1/auth/reset-password').send({
      token: resetToken,
      password: 'NewPassword456',
    });
    expect(resetRes.status).toBe(200);

    // Prior JWT must now be rejected
    const meAfter = await request(app)
      .get('/api/v1/auth/me')
      .set('Authorization', `Bearer ${oldToken}`);
    expect(meAfter.status).toBe(401);

    // New password works
    const newLoginRes = await request(app).post('/api/v1/auth/login').send({
      email: 'riya.verma@jecrcu.edu.in',
      password: 'NewPassword456',
    });
    expect(newLoginRes.status).toBe(200);
  });

  it('denies suspended users even when holding an unexpired JWT', async () => {
    await request(app).post('/api/v1/auth/signup').send({
      name: 'Suspended User',
      email: 'suspended@jecrcu.edu.in',
      password: 'Password123',
    });
    const otp = extractOtp(sentEmails[0].text);
    const verifyRes = await request(app).post('/api/v1/auth/verify-otp').send({
      email: 'suspended@jecrcu.edu.in',
      otp,
    });
    const token = verifyRes.body.data.token as string;

    await User.updateOne({ email: 'suspended@jecrcu.edu.in' }, { $set: { isActive: false } });

    const meRes = await request(app)
      .get('/api/v1/auth/me')
      .set('Authorization', `Bearer ${token}`);
    expect(meRes.status).toBe(403);

    const loginRes = await request(app).post('/api/v1/auth/login').send({
      email: 'suspended@jecrcu.edu.in',
      password: 'Password123',
    });
    expect(loginRes.status).toBe(403);
  });

  it('supports backward-compatible profile updates, privacy controls, and anonymized account deletion', async () => {
    await request(app).post('/api/v1/auth/signup').send({
      name: 'Profile Student',
      email: 'profile@jecrcu.edu.in',
      password: 'Password123',
      phone: '9876543210',
    });
    const otp = extractOtp(sentEmails[0].text);
    const verifyRes = await request(app).post('/api/v1/auth/verify-otp').send({
      email: 'profile@jecrcu.edu.in',
      otp,
    });
    const token = verifyRes.body.data.token as string;

    const profileRes = await request(app)
      .patch('/api/v1/auth/profile')
      .set('Authorization', `Bearer ${token}`)
      .send({
        school: 'School of Computer Applications',
        course: 'MCA',
        semester: '2nd Semester',
        batch: '2025-2027',
        specialization: 'Full-Stack',
        skills: ['TypeScript', 'React'],
        interests: ['Mentorship'],
        bio: 'Happy to help juniors.',
        mentorshipPreference: 'offering',
      });

    expect(profileRes.status).toBe(200);
    expect(profileRes.body.data.course).toBe('MCA');
    expect(profileRes.body.data.role).toBe('student');
    expect(profileRes.body.data.isMentorApproved).toBe(false);

    const privacyRes = await request(app)
      .patch('/api/v1/auth/privacy')
      .set('Authorization', `Bearer ${token}`)
      .send({
        profileVisibility: 'connections',
        showPhone: false,
        showEmail: false,
      });

    expect(privacyRes.status).toBe(200);
    expect(privacyRes.body.data.profileVisibility).toBe('connections');
    expect(privacyRes.body.data.showPhone).toBe(false);

    // Create a listing, then delete account -> listing soft-deleted, user anonymized, token revoked
    await request(app)
      .post('/api/v1/listings')
      .set('Authorization', `Bearer ${token}`)
      .send({
        title: 'Clean Code',
        author: 'Robert Martin',
        condition: 'Good',
        type: 'sell',
        price: 300,
        location: 'Central Library',
        images: [],
      });

    const wrongDelete = await request(app)
      .delete('/api/v1/auth/account')
      .set('Authorization', `Bearer ${token}`)
      .send({ password: 'WrongPassword' });
    expect(wrongDelete.status).toBe(401);

    const deleteRes = await request(app)
      .delete('/api/v1/auth/account')
      .set('Authorization', `Bearer ${token}`)
      .send({ password: 'Password123' });
    expect(deleteRes.status).toBe(200);

    const postDeleteMe = await request(app)
      .get('/api/v1/auth/me')
      .set('Authorization', `Bearer ${token}`);
    expect(postDeleteMe.status).toBe(401);

    const storedUser = await User.findById(verifyRes.body.data.user.id);
    expect(storedUser?.isDeleted).toBe(true);
    expect(storedUser?.name).toBe('Deleted Student');
    expect(storedUser?.phone).toBe('');

    const activeListings = await Listing.countDocuments({ isDeleted: false });
    expect(activeListings).toBe(0);
  });
});

