import { describe, it, expect, beforeAll, afterAll, beforeEach, vi } from 'vitest';
import request from 'supertest';
import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';

process.env.NODE_ENV = 'test';
process.env.PORT = '5100';
process.env.MONGODB_URI = 'mongodb://127.0.0.1:27017/test-placeholder-10';
process.env.JWT_SECRET = 'j'.repeat(64);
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
import Listing from '../src/models/Listing.model';
import AdminAuditLog from '../src/models/AdminAuditLog.model';
import { generateJWT, hashPassword } from '../src/services/auth.service';

let mongoServer: MongoMemoryServer;

const createVerifiedUser = async (overrides: Partial<{
  name: string;
  email: string;
  campus: string;
  role: 'student' | 'admin';
}> = {}) => {
  const user = await User.create({
    name: overrides.name || 'Campus User',
    email: overrides.email || `user-${Date.now()}-${Math.random()}@jecrcu.edu.in`,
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
    tokenVersion: user.tokenVersion,
  });

  return { user, token };
};

describe('Phase 10 — Admin Governance, Analytics & Unified Audit Trail', () => {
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

  it('enforces admin RBAC, logs unified AdminAuditLog entries across governance actions, and serves campus-scoped analytics', async () => {
    const { token: adminToken } = await createVerifiedUser({
      name: 'Chief Admin',
      email: 'admin@jecrcu.edu.in',
      role: 'admin',
    });
    const { user: student, token: studentToken } = await createVerifiedUser({
      name: 'Student A',
      email: 'a@jecrcu.edu.in',
      campus: 'JECRC University',
    });
    await createVerifiedUser({
      name: 'Outsider Student',
      email: 'outsider@jecrcu.edu.in',
      campus: 'External Campus',
    });

    // Non-admin strictly denied
    const denyAnalytics = await request(app)
      .get('/api/v1/admin/analytics')
      .set('Authorization', `Bearer ${studentToken}`);
    expect(denyAnalytics.status).toBe(403);

    const denyAudit = await request(app)
      .get('/api/v1/admin/audit-logs')
      .set('Authorization', `Bearer ${studentToken}`);
    expect(denyAudit.status).toBe(403);

    // Create a listing and suspend + soft-delete to populate audit trail
    const listing = await Listing.create({
      title: 'Discrete Mathematics',
      author: 'Kenneth Rosen',
      condition: 'Good',
      type: 'sell',
      price: 300,
      campus: 'JECRC University',
      location: 'Block A',
      lister: student._id,
      status: 'active',
    });

    const toggleRes = await request(app)
      .patch(`/api/v1/admin/users/${student._id}/toggle`)
      .set('Authorization', `Bearer ${adminToken}`);
    expect(toggleRes.status).toBe(200);

    const delListingRes = await request(app)
      .delete(`/api/v1/admin/listings/${listing._id}`)
      .set('Authorization', `Bearer ${adminToken}`);
    expect(delListingRes.status).toBe(200);

    const auditRes = await request(app)
      .get('/api/v1/admin/audit-logs?campus=JECRC%20University')
      .set('Authorization', `Bearer ${adminToken}`);
    expect(auditRes.status).toBe(200);
    expect(auditRes.body.data.items.length).toBeGreaterThanOrEqual(2);
    const actions = auditRes.body.data.items.map((x: { action: string }) => x.action);
    expect(actions).toContain('suspend_user');
    expect(actions).toContain('soft_delete_listing');

    const dbCount = await AdminAuditLog.countDocuments({ campus: 'JECRC University' });
    expect(dbCount).toBe(2);

    // Campus-scoped analytics counts only JECRC University (2 users: admin + student; outsider excluded)
    const analyticsCampus = await request(app)
      .get('/api/v1/admin/analytics?campus=JECRC%20University')
      .set('Authorization', `Bearer ${adminToken}`);
    expect(analyticsCampus.status).toBe(200);
    expect(analyticsCampus.body.data.scope).toBe('JECRC University');
    expect(analyticsCampus.body.data.metrics.totalUsers).toBe(2);
    expect(analyticsCampus.body.data.metrics.activeListings).toBe(0);

    const analyticsAll = await request(app)
      .get('/api/v1/admin/analytics')
      .set('Authorization', `Bearer ${adminToken}`);
    expect(analyticsAll.status).toBe(200);
    expect(analyticsAll.body.data.metrics.totalUsers).toBe(3);
  });
});

