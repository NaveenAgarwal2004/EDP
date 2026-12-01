import { describe, it, expect, beforeAll, afterAll, beforeEach, vi } from 'vitest';
import request from 'supertest';
import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';

process.env.NODE_ENV = 'test';
process.env.PORT = '5097';
process.env.MONGODB_URI = 'mongodb://127.0.0.1:27017/test-placeholder-7';
process.env.JWT_SECRET = 'g'.repeat(64);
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

vi.mock('../src/config/cloudinary', () => ({
  default: {
    uploader: {
      upload_stream: vi.fn((_opts, cb) => {
        const { Writable } = require('stream');
        return new Writable({
          write(_chunk: Buffer, _enc: string, next: () => void) {
            next();
          },
          final(done: () => void) {
            cb(null, {
              public_id: 'campusbookexchange/resources/mock-pdf',
              secure_url: 'https://res.cloudinary.com/demo/raw/authenticated/mock-pdf.pdf',
            });
            done();
          },
        });
      }),
    },
    utils: {
      private_download_url: vi.fn(
        (pubId: string) => `https://res.cloudinary.com/demo/signed/${pubId}`
      ),
    },
  },
}));

import app from '../src/index';
import User from '../src/models/User.model';
import UserMembership from '../src/models/UserMembership.model';
import SessionCreditLedger from '../src/models/SessionCreditLedger.model';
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
    tokenVersion: user.tokenVersion,
  });

  return { user, token };
};

describe('Phase 7 — Campus Plus Membership Pilot, Expiry & Atomic Credits', () => {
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

  it('serves transparent Free vs Pilot plans and gates Plus resources + atomic session credits cleanly', async () => {
    const { token: adminToken } = await createVerifiedUser({
      name: 'Pilot Admin',
      email: 'admin@jecrcu.edu.in',
      role: 'admin',
    });
    const { user: student, token: studentToken } = await createVerifiedUser({
      name: 'Pilot Student',
      email: 'pilot.student@jecrcu.edu.in',
    });
    const { user: senior, token: seniorToken } = await createVerifiedUser({
      name: 'Senior Mentor',
      email: 'senior.mentor@jecrcu.edu.in',
    });

    // 1. Public plans endpoint seeds and returns Campus Free & Campus Plus (Pilot)
    const plansRes = await request(app).get('/api/v1/subscriptions/plans');
    expect(plansRes.status).toBe(200);
    expect(plansRes.body.data).toHaveLength(2);
    const plusPlan = plansRes.body.data.find((p: { code: string }) => p.code === 'campus_plus');
    expect(plusPlan.isIllustrativeHypothesis).toBe(true);
    expect(plusPlan.illustrativeMonthlyInr).toBe(49);

    // 2. Approved Plus resource & Free resource created
    const freeRes = await request(app)
      .post('/api/v1/resources')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        title: 'Free CS301 Quick Notes',
        description: 'Verified open student study notes covering core CS301 topics.',
        course: 'B.Tech CSE',
        subject: 'CS301',
        semester: '3rd Sem',
        category: 'original notes',
        accessLevel: 'free',
        sourceType: 'link',
        externalUrl: 'https://example.com/free-notes',
        attribution: 'Pilot Admin',
        sharingRights: 'original_author',
        copyrightConfirmed: true,
      });
    expect(freeRes.status).toBe(201);
    const freeResourceId = freeRes.body.data._id as string;

    const plusRes = await request(app)
      .post('/api/v1/resources')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        title: 'Campus Plus Curated Placement Pack',
        description: 'Curated mock interviews, system design sheets, and prep guide.',
        course: 'B.Tech CSE',
        subject: 'CS501',
        semester: '5th Sem',
        category: 'study guides',
        accessLevel: 'plus',
        sourceType: 'pdf',
        storagePublicId: 'campusbookexchange/resources/mock-pdf',
        storageUrl: 'https://res.cloudinary.com/demo/raw/authenticated/mock-pdf.pdf',
        fileName: 'plus-pack.pdf',
        fileSizeBytes: 2048,
        attribution: 'Campus Faculty Curated',
        sharingRights: 'original_author',
        copyrightConfirmed: true,
      });
    expect(plusRes.status).toBe(201);
    const plusResourceId = plusRes.body.data._id as string;

    await request(app)
      .patch(`/api/v1/admin/resources/${freeResourceId}/review`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ status: 'approved' });
    await request(app)
      .patch(`/api/v1/admin/resources/${plusResourceId}/review`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ status: 'approved' });

    // 3. Free student can access free resource (200) but is blocked from Plus resource (403)
    const freeAccess = await request(app)
      .post(`/api/v1/resources/${freeResourceId}/access`)
      .set('Authorization', `Bearer ${studentToken}`);
    expect(freeAccess.status).toBe(200);

    const deniedPlus = await request(app)
      .post(`/api/v1/resources/${plusResourceId}/access`)
      .set('Authorization', `Bearer ${studentToken}`);
    expect(deniedPlus.status).toBe(403);

    // 4. Admin grants pilot membership with 1 session credit for 14 days
    const grantRes = await request(app)
      .post('/api/v1/admin/subscriptions/grant')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        email: student.email,
        durationDays: 14,
        credits: 1,
        reason: 'Phase 7 controlled pilot beta access',
      });
    expect(grantRes.status).toBe(201);
    const membershipId = grantRes.body.data._id as string;

    const auditLogs = await AdminAuditLog.find({ targetId: membershipId });
    expect(auditLogs).toHaveLength(1);
    expect(auditLogs[0].action).toBe('grant_pilot_membership');

    // 5. Granted pilot student can now download Plus resource (200)
    const allowedPlus = await request(app)
      .post(`/api/v1/resources/${plusResourceId}/access`)
      .set('Authorization', `Bearer ${studentToken}`);
    expect(allowedPlus.status).toBe(200);
    expect(allowedPlus.body.data.accessPath).toContain(
      `/api/v1/resources/${plusResourceId}/download`
    );

    // 6. Setup approved mentor + 2 availability slots to verify atomic single-credit deduction
    const mentorApply = await request(app)
      .post('/api/v1/mentors/profile')
      .set('Authorization', `Bearer ${seniorToken}`)
      .send({
        categories: ['academic guidance'],
        expertise: ['DSA'],
        subjects: ['CS301'],
        bio: 'Senior mentor helping juniors during Campus Plus pilot.',
        experienceSummary: 'Teaching assistant for DSA',
        sessionDurationMinutes: 30,
        shareContactOnAccept: true,
        conductAccepted: true,
      });
    expect(mentorApply.status).toBe(201);
    const mentorId = mentorApply.body.data._id as string;

    await request(app)
      .patch(`/api/v1/admin/mentors/${mentorId}/review`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ status: 'approved' });

    const s1 = await request(app)
      .post('/api/v1/mentors/availability')
      .set('Authorization', `Bearer ${seniorToken}`)
      .send({
        startTime: new Date(Date.now() + 2 * 3600_000).toISOString(),
        endTime: new Date(Date.now() + 2.5 * 3600_000).toISOString(),
      });
    const s2 = await request(app)
      .post('/api/v1/mentors/availability')
      .set('Authorization', `Bearer ${seniorToken}`)
      .send({
        startTime: new Date(Date.now() + 4 * 3600_000).toISOString(),
        endTime: new Date(Date.now() + 4.5 * 3600_000).toISOString(),
      });
    expect(s1.status).toBe(201);
    expect(s2.status).toBe(201);

    // Concurrent bookings attempting to spend the SAME 1 remaining credit:
    // exactly 1 MUST succeed (201) and 1 MUST fail (403); balance MUST never go negative
    const [b1, b2] = await Promise.all([
      request(app)
        .post('/api/v1/sessions')
        .set('Authorization', `Bearer ${studentToken}`)
        .send({
          mentorProfileId: mentorId,
          availabilityId: s1.body.data._id,
          category: 'academic guidance',
          topic: 'DSA mock round 1',
          conductAccepted: true,
          usePlusCredit: true,
        }),
      request(app)
        .post('/api/v1/sessions')
        .set('Authorization', `Bearer ${studentToken}`)
        .send({
          mentorProfileId: mentorId,
          availabilityId: s2.body.data._id,
          category: 'academic guidance',
          topic: 'DSA mock round 2',
          conductAccepted: true,
          usePlusCredit: true,
        }),
    ]);

    const statuses = [b1.status, b2.status].sort((a, b) => a - b);
    expect(statuses).toEqual([201, 403]);

    const afterDeduct = await UserMembership.findById(membershipId);
    expect(afterDeduct?.creditsRemaining).toBe(0);

    const winningBooking = b1.status === 201 ? b1.body.data : b2.body.data;
    expect(winningBooking.usedPlusCredit).toBe(true);

    // 7. Mentor declines credit-backed session -> 1 credit refunded automatically
    const declineRes = await request(app)
      .patch(`/api/v1/sessions/${winningBooking._id}/status`)
      .set('Authorization', `Bearer ${seniorToken}`)
      .send({ action: 'decline', meetingNote: 'Reschedule tomorrow' });
    expect(declineRes.status).toBe(200);

    const afterRefund = await UserMembership.findById(membershipId);
    expect(afterRefund?.creditsRemaining).toBe(1);

    const ledgerEntries = await SessionCreditLedger.find({ user: student._id }).sort({ createdAt: 1 });
    expect(ledgerEntries.map((l) => l.entryType)).toEqual([
      'pilot_grant',
      'session_deduct',
      'session_refund',
    ]);

    // 8. Expired membership loses premium access immediately
    await UserMembership.findByIdAndUpdate(membershipId, {
      expiresAt: new Date(Date.now() - 60_000),
    });

    const expiredMe = await request(app)
      .get('/api/v1/subscriptions/me')
      .set('Authorization', `Bearer ${studentToken}`);
    expect(expiredMe.status).toBe(200);
    expect(expiredMe.body.data.hasActivePlus).toBe(false);
    expect(expiredMe.body.data.creditsRemaining).toBe(0);

    const expiredPlusAccess = await request(app)
      .post(`/api/v1/resources/${plusResourceId}/access`)
      .set('Authorization', `Bearer ${studentToken}`);
    expect(expiredPlusAccess.status).toBe(403);

    // 9. Grant again and test immediate admin revoke + audit log
    const grant2 = await request(app)
      .post('/api/v1/admin/subscriptions/grant')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        email: student.email,
        durationDays: 10,
        credits: 2,
        reason: 'Second pilot grant for revoke test',
      });
    expect(grant2.status).toBe(201);
    const m2Id = grant2.body.data._id as string;

    const revokeRes = await request(app)
      .patch(`/api/v1/admin/subscriptions/${m2Id}/revoke`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ reason: 'Pilot cohort concluded early' });
    expect(revokeRes.status).toBe(200);
    expect(revokeRes.body.data.status).toBe('revoked');

    const postRevokeAccess = await request(app)
      .post(`/api/v1/resources/${plusResourceId}/access`)
      .set('Authorization', `Bearer ${studentToken}`);
    expect(postRevokeAccess.status).toBe(403);

    // Verify mentor user ref did not break anything
    expect(senior._id).toBeDefined();
  });
});

