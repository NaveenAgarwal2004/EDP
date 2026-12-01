import { describe, it, expect, beforeAll, afterAll, beforeEach, vi } from 'vitest';
import request from 'supertest';
import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';

process.env.NODE_ENV = 'test';
process.env.PORT = '5094';
process.env.MONGODB_URI = 'mongodb://127.0.0.1:27017/test-placeholder-6';
process.env.JWT_SECRET = 'f'.repeat(64);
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

vi.mock('../src/config/email', () => ({
  transporter: {
    sendMail: vi.fn(async () => ({ messageId: 'mock-id' })),
    verify: vi.fn(async () => true),
  },
  emailDefaults: { from: '"CampusBookExchange" <noreply@jecrcu.edu.in>' },
}));

import app from '../src/index';
import User from '../src/models/User.model';
import { generateJWT, hashPassword } from '../src/services/auth.service';

let mongoServer: MongoMemoryServer;

const createVerifiedUser = async (overrides: Partial<{
  name: string;
  email: string;
  campus: string;
  role: 'student' | 'admin';
}> = {}) => {
  const user = await User.create({
    name: overrides.name || 'Campus Student',
    email: overrides.email || `student-${Date.now()}-${Math.random()}@jecrcu.edu.in`,
    passwordHash: await hashPassword('Password123'),
    campus: overrides.campus || 'JECRC University',
    phone: '9876543210',
    role: overrides.role || 'student',
    isEmailVerified: true,
    isActive: true,
  });

  const token = generateJWT({
    userId: user._id.toString(),
    role: user.role,
    campus: user.campus,
    tokenVersion: 0,
  });

  return { user, token };
};

describe('Phase 6 — Campus Guide & Official Policy Distinction', () => {
  beforeAll(async () => {
    mongoServer = await MongoMemoryServer.create();
    await mongoose.connect(mongoServer.getUri());
  });

  afterAll(async () => {
    await mongoose.disconnect();
    await mongoServer.stop();
  });

  beforeEach(async () => {
    const collections = mongoose.connection.collections;
    for (const key of Object.keys(collections)) {
      await collections[key].deleteMany({});
    }
  });

  it('prevents non-admins from publishing Official University Policy, enforces campus isolation, and handles moderation/feedback/corrections', async () => {
    const { token: studentToken } = await createVerifiedUser({
      email: 'student.guide@jecrcu.edu.in',
      campus: 'JECRC University',
    });
    const { token: adminToken } = await createVerifiedUser({
      email: 'admin@jecrcu.edu.in',
      campus: 'JECRC University',
      role: 'admin',
    });
    const { token: outsiderToken } = await createVerifiedUser({
      email: 'outsider@jecrcu.edu.in',
      campus: 'External Campus',
    });

    // Student cannot forge Official University Policy
    const spoofPolicyRes = await request(app)
      .post('/api/v1/campus-guide')
      .set('Authorization', `Bearer ${studentToken}`)
      .send({
        title: 'Unofficial Attendance Exemption',
        summary: 'Student claiming official policy privilege.',
        body: 'This long text body attempts to spoof official policy status on CampusBookExchange.',
        category: 'academic expectations',
        guidanceType: 'official_policy',
        policySourceUrl: 'https://jecrcuniversity.edu.in/academic-handbook',
      });
    expect(spoofPolicyRes.status).toBe(403);

    // Student submits legitimate Student Advice -> pending until admin approves
    const adviceRes = await request(app)
      .post('/api/v1/campus-guide')
      .set('Authorization', `Bearer ${studentToken}`)
      .send({
        title: 'Best Quiet Study Spots Near Engineering Block',
        summary: 'Practical advice from seniors on library reading hours and Wi-Fi zones.',
        body: 'Arrive before 9:30 AM for the 2nd floor silent study wing and carry your campus ID card for evening entry.',
        category: 'campus facilities',
        guidanceType: 'student_advice',
      });
    expect(adviceRes.status).toBe(201);
    expect(adviceRes.body.data.status).toBe('pending');
    const adviceId = adviceRes.body.data._id as string;

    // Admin publishes verified Official University Policy
    const officialRes = await request(app)
      .post('/api/v1/campus-guide')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        title: 'Minimum 75% Attendance Policy',
        summary: 'Official university attendance threshold required for end-semester exams.',
        body: 'Per the official academic calendar and examination ordinance, students must maintain at least 75% attendance across lectures and labs.',
        category: 'academic expectations',
        guidanceType: 'official_policy',
        policySourceUrl: 'https://jecrcuniversity.edu.in/ordinance',
      });
    expect(officialRes.status).toBe(201);
    expect(officialRes.body.data.status).toBe('approved');

    // Approve student advice guide
    const approveRes = await request(app)
      .patch(`/api/v1/admin/campus-guide/${adviceId}/review`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ status: 'approved' });
    expect(approveRes.status).toBe(200);

    // Cross-campus read & bookmark blocked
    const outsiderDetail = await request(app)
      .get(`/api/v1/campus-guide/${adviceId}`)
      .set('Authorization', `Bearer ${outsiderToken}`);
    expect(outsiderDetail.status).toBe(403);

    // Helpful vote deduplicated cleanly + counts accurate
    const v1 = await request(app)
      .post(`/api/v1/campus-guide/${adviceId}/feedback`)
      .set('Authorization', `Bearer ${studentToken}`)
      .send({ feedbackType: 'helpful_vote', isHelpful: true });
    expect(v1.status).toBe(201);
    expect(v1.body.data.article.helpfulCount).toBe(1);

    const v2 = await request(app)
      .post(`/api/v1/campus-guide/${adviceId}/feedback`)
      .set('Authorization', `Bearer ${studentToken}`)
      .send({ feedbackType: 'helpful_vote', isHelpful: true });
    expect(v2.body.data.article.helpfulCount).toBe(1);

    // Submit & resolve factual correction
    const corrRes = await request(app)
      .post(`/api/v1/campus-guide/${adviceId}/feedback`)
      .set('Authorization', `Bearer ${studentToken}`)
      .send({
        feedbackType: 'correction',
        correctionNote: 'Evening silent reading wing closes at 8:00 PM during mid-sem weeks.',
      });
    expect(corrRes.status).toBe(201);

    const resolveCorr = await request(app)
      .patch(`/api/v1/admin/campus-guide/corrections/${corrRes.body.data.feedback._id}/resolve`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ status: 'applied', resolutionNote: 'Updated library evening timing.' });
    expect(resolveCorr.status).toBe(200);
    expect(resolveCorr.body.data.correctionStatus).toBe('applied');
  });
});

