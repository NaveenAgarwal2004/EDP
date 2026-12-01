import { describe, it, expect, beforeAll, afterAll, beforeEach, vi } from 'vitest';
import request from 'supertest';
import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';

process.env.NODE_ENV = 'test';
process.env.PORT = '5099';
process.env.MONGODB_URI = 'mongodb://127.0.0.1:27017/test-placeholder-9';
process.env.JWT_SECRET = 'i'.repeat(64);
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
import { createNotification } from '../src/services/notification.service';

let mongoServer: MongoMemoryServer;

const createVerifiedUser = async (overrides: Partial<{
  name: string;
  email: string;
  role: 'student' | 'admin';
}> = {}) => {
  const user = await User.create({
    name: overrides.name || 'Campus Student',
    email: overrides.email || `student-${Date.now()}-${Math.random()}@jecrcu.edu.in`,
    passwordHash: await hashPassword('Password123'),
    campus: 'JECRC University',
    phone: '9876543210',
    role: overrides.role || 'student',
    isEmailVerified: true,
    isActive: true,
  });

  const token = generateJWT({
    userId: user._id.toString(),
    role: user.role,
    campus: user.campus,
    tokenVersion: user.tokenVersion,
  });

  return { user, token };
};

describe('Phase 9 — Unified Dashboard & Persistent Notifications', () => {
  beforeAll(async () => {
    mongoServer = await MongoMemoryServer.create();
    await mongoose.connect(mongoServer.getUri());
  }, 60000);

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

  it('triggers persistent notifications from real workflows and enforces ownership + read-state actions', async () => {
    const { token: adminToken } = await createVerifiedUser({
      name: 'Admin User',
      email: 'admin@jecrcu.edu.in',
      role: 'admin',
    });
    const { user: student, token: studentToken } = await createVerifiedUser({
      name: 'Student One',
      email: 'one@jecrcu.edu.in',
    });
    const { token: otherToken } = await createVerifiedUser({
      name: 'Other Student',
      email: 'other@jecrcu.edu.in',
    });

    // 1. Granting pilot membership creates a real membership notification
    const grantRes = await request(app)
      .post('/api/v1/admin/subscriptions/grant')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        email: student.email,
        durationDays: 14,
        credits: 2,
        reason: 'Pilot cohort invite',
      });
    expect(grantRes.status).toBe(201);

    // 2. Add a second notification for mark-all testing
    await createNotification({
      recipientId: student._id,
      campus: student.campus,
      type: 'rental',
      title: 'New Rental Request',
      message: 'A peer requested to rent your textbook.',
      link: '/dashboard?tab=rentals',
    });

    const listRes = await request(app)
      .get('/api/v1/notifications')
      .set('Authorization', `Bearer ${studentToken}`);
    expect(listRes.status).toBe(200);
    expect(listRes.body.data.unreadCount).toBe(2);
    expect(listRes.body.data.items).toHaveLength(2);

    const firstId = listRes.body.data.items[0]._id as string;

    // 3. Another student CANNOT mark student's notification read
    const snoopRes = await request(app)
      .patch(`/api/v1/notifications/${firstId}/read`)
      .set('Authorization', `Bearer ${otherToken}`);
    expect(snoopRes.status).toBe(403);

    // 4. Owner marks single notification read
    const readOne = await request(app)
      .patch(`/api/v1/notifications/${firstId}/read`)
      .set('Authorization', `Bearer ${studentToken}`);
    expect(readOne.status).toBe(200);
    expect(readOne.body.data.isRead).toBe(true);

    const afterOne = await request(app)
      .get('/api/v1/notifications')
      .set('Authorization', `Bearer ${studentToken}`);
    expect(afterOne.body.data.unreadCount).toBe(1);

    // 5. Mark all remaining notifications read
    const readAll = await request(app)
      .patch('/api/v1/notifications/read-all')
      .set('Authorization', `Bearer ${studentToken}`);
    expect(readAll.status).toBe(200);
    expect(readAll.body.data.modifiedCount).toBe(1);

    const afterAllRes = await request(app)
      .get('/api/v1/notifications?unreadOnly=true')
      .set('Authorization', `Bearer ${studentToken}`);
    expect(afterAllRes.body.data.unreadCount).toBe(0);
    expect(afterAllRes.body.data.items).toHaveLength(0);
  });
});

