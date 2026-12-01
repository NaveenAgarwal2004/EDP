import { describe, it, expect, beforeAll, afterAll, beforeEach, vi } from 'vitest';
import request from 'supertest';
import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';

process.env.NODE_ENV = 'test';
process.env.PORT = '5096';
process.env.MONGODB_URI = 'mongodb://127.0.0.1:27017/test-placeholder-4';
process.env.JWT_SECRET = 'd'.repeat(64);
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
import MentorProfile from '../src/models/MentorProfile.model';
import { generateJWT, hashPassword } from '../src/services/auth.service';

let mongoServer: MongoMemoryServer;

const createVerifiedUser = async (overrides: Partial<{
  name: string;
  email: string;
  campus: string;
  phone: string;
  role: 'student' | 'admin';
}> = {}) => {
  const user = await User.create({
    name: overrides.name || 'Campus Student',
    email: overrides.email || `student-${Date.now()}-${Math.random()}@jecrcu.edu.in`,
    passwordHash: await hashPassword('Password123'),
    campus: overrides.campus || 'JECRC University',
    phone: overrides.phone || '9876543210',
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

describe('Phase 4 — Senior-Junior Mentorship Hub', () => {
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

  it('requires admin approval before mentor discovery, enforces campus isolation, and supports full session + review lifecycle', async () => {
    const { user: senior, token: seniorToken } = await createVerifiedUser({
      name: 'Senior Mentor',
      email: 'senior@jecrcu.edu.in',
      phone: '9811112222',
    });
    const { token: adminToken } = await createVerifiedUser({
      email: 'admin@jecrcu.edu.in',
      role: 'admin',
    });
    const { token: menteeToken } = await createVerifiedUser({
      name: 'Junior Mentee',
      email: 'junior@jecrcu.edu.in',
    });
    const { token: competitorToken } = await createVerifiedUser({
      name: 'Other Junior',
      email: 'junior2@jecrcu.edu.in',
    });
    const { token: outsiderToken } = await createVerifiedUser({
      email: 'outsider@jecrcu.edu.in',
      campus: 'External Campus',
    });

    // Apply as mentor
    const applyRes = await request(app)
      .post('/api/v1/mentors/profile')
      .set('Authorization', `Bearer ${seniorToken}`)
      .send({
        categories: ['academic guidance', 'technical skills'],
        expertise: ['DSA', 'React'],
        subjects: ['CS301'],
        bio: 'Final year CS student helping juniors with data structures and project architecture.',
        experienceSummary: 'Cleared 2 summer internships',
        sessionDurationMinutes: 30,
        shareContactOnAccept: true,
        conductAccepted: true,
      });
    expect(applyRes.status).toBe(201);
    const mentorProfileId = applyRes.body.data._id as string;

    // Pending mentor must NOT be exposed publicly yet
    const listBefore = await request(app).get('/api/v1/mentors');
    expect(listBefore.status).toBe(200);
    expect(listBefore.body.data.items).toHaveLength(0);

    // Admin approves mentor & syncs User.isMentorApproved
    const approveRes = await request(app)
      .patch(`/api/v1/admin/mentors/${mentorProfileId}/review`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ status: 'approved' });
    expect(approveRes.status).toBe(200);
    expect(approveRes.body.data.status).toBe('approved');

    const refreshedSenior = await User.findById(senior._id);
    expect(refreshedSenior?.isMentorApproved).toBe(true);

    // Cross-campus read blocked
    const outsiderRes = await request(app)
      .get(`/api/v1/mentors/${mentorProfileId}`)
      .set('Authorization', `Bearer ${outsiderToken}`);
    expect(outsiderRes.status).toBe(403);

    // Mentor adds an availability slot
    const start = new Date(Date.now() + 2 * 60 * 60 * 1000).toISOString();
    const end = new Date(Date.now() + 2.5 * 60 * 60 * 1000).toISOString();
    const slotRes = await request(app)
      .post('/api/v1/mentors/availability')
      .set('Authorization', `Bearer ${seniorToken}`)
      .send({ startTime: start, endTime: end });
    expect(slotRes.status).toBe(201);
    const slotId = slotRes.body.data._id as string;

    // Atomic slot booking lock: concurrent booking -> 1 succeeds (201), 1 conflicts (409)
    const [b1, b2] = await Promise.all([
      request(app)
        .post('/api/v1/sessions')
        .set('Authorization', `Bearer ${menteeToken}`)
        .send({
          mentorProfileId,
          availabilityId: slotId,
          category: 'academic guidance',
          topic: 'CS301 Trees and Graphs Strategy',
          conductAccepted: true,
        }),
      request(app)
        .post('/api/v1/sessions')
        .set('Authorization', `Bearer ${competitorToken}`)
        .send({
          mentorProfileId,
          availabilityId: slotId,
          category: 'technical skills',
          topic: 'React Portfolio Review',
          conductAccepted: true,
        }),
    ]);

    expect([b1.status, b2.status].sort()).toEqual([201, 409]);
    const winnerRes = b1.status === 201 ? b1 : b2;
    const winnerToken = b1.status === 201 ? menteeToken : competitorToken;
    const loserToken = b1.status === 201 ? competitorToken : menteeToken;
    const sessionId = winnerRes.body.data._id as string;

    // Non-participant cannot inspect private session
    const snoopRes = await request(app)
      .get(`/api/v1/sessions/${sessionId}`)
      .set('Authorization', `Bearer ${loserToken}`);
    expect(snoopRes.status).toBe(403);

    // Contact hidden while session is in 'requested'
    const requestedView = await request(app)
      .get(`/api/v1/sessions/${sessionId}`)
      .set('Authorization', `Bearer ${winnerToken}`);
    expect(requestedView.status).toBe(200);
    expect(requestedView.body.data.mentor.phone).toBeUndefined();
    expect(requestedView.body.data.mentor.email).toBeUndefined();

    // Pre-completion review blocked
    const earlyReview = await request(app)
      .post(`/api/v1/sessions/${sessionId}/review`)
      .set('Authorization', `Bearer ${winnerToken}`)
      .send({ rating: 5, comment: 'Too early' });
    expect(earlyReview.status).toBe(400);

    // Mentor accepts session -> private contact revealed
    const acceptRes = await request(app)
      .patch(`/api/v1/sessions/${sessionId}/status`)
      .set('Authorization', `Bearer ${seniorToken}`)
      .send({ action: 'accept', meetingNote: 'Meet at Library Block 2nd Floor' });
    expect(acceptRes.status).toBe(200);
    expect(acceptRes.body.data.status).toBe('accepted');

    const acceptedView = await request(app)
      .get(`/api/v1/sessions/${sessionId}`)
      .set('Authorization', `Bearer ${winnerToken}`);
    expect(acceptedView.body.data.mentor.phone).toBe('9811112222');

    // Dual-party completion confirmation
    const c1 = await request(app)
      .patch(`/api/v1/sessions/${sessionId}/status`)
      .set('Authorization', `Bearer ${seniorToken}`)
      .send({ action: 'complete' });
    expect(c1.status).toBe(200);
    expect(c1.body.data.status).toBe('accepted');

    const c2 = await request(app)
      .patch(`/api/v1/sessions/${sessionId}/status`)
      .set('Authorization', `Bearer ${winnerToken}`)
      .send({ action: 'complete' });
    expect(c2.status).toBe(200);
    expect(c2.body.data.status).toBe('completed');

    // Mentee submits post-completion review (duplicate prevented)
    const revRes = await request(app)
      .post(`/api/v1/sessions/${sessionId}/review`)
      .set('Authorization', `Bearer ${winnerToken}`)
      .send({ rating: 5, comment: 'Clear explanations and practical tips!' });
    expect(revRes.status).toBe(201);

    const dupRevRes = await request(app)
      .post(`/api/v1/sessions/${sessionId}/review`)
      .set('Authorization', `Bearer ${winnerToken}`)
      .send({ rating: 4, comment: 'Duplicate' });
    expect(dupRevRes.status).toBe(409);

    const updatedMentor = await MentorProfile.findById(mentorProfileId);
    expect(updatedMentor?.completedSessions).toBe(1);
    expect(updatedMentor?.averageRating).toBe(5);
    expect(updatedMentor?.reviewCount).toBe(1);
  });
});

