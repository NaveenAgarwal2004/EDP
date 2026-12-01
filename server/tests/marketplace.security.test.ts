import { describe, it, expect, beforeAll, afterAll, beforeEach, vi } from 'vitest';
import request from 'supertest';
import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';

process.env.NODE_ENV = 'test';
process.env.PORT = '5098';
process.env.MONGODB_URI = 'mongodb://127.0.0.1:27017/test-placeholder-2';
process.env.JWT_SECRET = 'b'.repeat(64);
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
import DemandPost from '../src/models/DemandPost.model';
import { generateJWT, hashPassword } from '../src/services/auth.service';

let mongoServer: MongoMemoryServer;

const createVerifiedUser = async (overrides: Partial<{
  name: string;
  email: string;
  campus: string;
  phone: string;
  showPhone: boolean;
  showEmail: boolean;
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
    showPhone: overrides.showPhone ?? true,
    showEmail: overrides.showEmail ?? true,
  });

  const token = generateJWT({
    userId: user._id.toString(),
    role: user.role,
    campus: user.campus,
    tokenVersion: 0,
  });

  return { user, token };
};

describe('Phase 1 — Campus Isolation, Privacy, Ownership & Validation', () => {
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

  it('never leaks phone numbers on public GET /demands and enforces ?campus= isolation', async () => {
    const { user: jecrcUser, token: jecrcToken } = await createVerifiedUser({
      email: 'jecrc.student@jecrcu.edu.in',
      campus: 'JECRC University',
      phone: '9876543210',
    });

    const { user: otherUser } = await createVerifiedUser({
      email: 'other@jecrcu.edu.in',
      campus: 'Other Campus',
      phone: '9999999999',
    });

    await DemandPost.create({
      requester: jecrcUser._id,
      campus: 'JECRC University',
      bookTitle: 'Operating Systems',
      status: 'open',
      isDeleted: false,
    });

    await DemandPost.create({
      requester: otherUser._id,
      campus: 'Other Campus',
      bookTitle: 'Other Campus Secret Book',
      status: 'open',
      isDeleted: false,
    });

    // Unauthenticated guest: no phone exposed
    const guestRes = await request(app).get('/api/v1/demands');
    expect(guestRes.status).toBe(200);
    expect(guestRes.body.data.items).toHaveLength(1);
    expect(guestRes.body.data.items[0].requester.phone).toBeUndefined();

    // Authenticated verified JECRC user trying ?campus=Other Campus is still restricted to JECRC University
    const authRes = await request(app)
      .get('/api/v1/demands?campus=Other%20Campus')
      .set('Authorization', `Bearer ${jecrcToken}`);
    expect(authRes.status).toBe(200);
    expect(authRes.body.data.items).toHaveLength(1);
    expect(authRes.body.data.items[0].bookTitle).toBe('Operating Systems');
    expect(authRes.body.data.items[0].requester.phone).toBe('9876543210');
  });

  it('enforces campus isolation on listing detail/search and does not inflate contactCount on views', async () => {
    const { user: seller, token: sellerToken } = await createVerifiedUser({
      email: 'seller@jecrcu.edu.in',
      campus: 'JECRC University',
      phone: '9811111111',
      showPhone: false,
      showEmail: true,
    });

    const { token: buyerToken } = await createVerifiedUser({
      email: 'buyer@jecrcu.edu.in',
      campus: 'JECRC University',
    });

    const { token: outsiderToken } = await createVerifiedUser({
      email: 'outsider@jecrcu.edu.in',
      campus: 'External Campus',
    });

    const listingRes = await request(app)
      .post('/api/v1/listings')
      .set('Authorization', `Bearer ${sellerToken}`)
      .send({
        title: 'Database System Concepts',
        author: 'Silberschatz',
        courseCode: 'CS302',
        condition: 'Good',
        type: 'sell',
        price: 450,
        location: 'Academic Block B',
        images: [],
      });

    expect(listingRes.status).toBe(201);
    const listingId = listingRes.body.data._id as string;

    // Cross-campus read & contact blocked
    const outsiderRead = await request(app)
      .get(`/api/v1/listings/${listingId}`)
      .set('Authorization', `Bearer ${outsiderToken}`);
    expect(outsiderRead.status).toBe(403);

    const outsiderContact = await request(app)
      .patch(`/api/v1/listings/${listingId}/contact`)
      .set('Authorization', `Bearer ${outsiderToken}`);
    expect(outsiderContact.status).toBe(403);

    // Same-campus verified buyer views listing -> viewCount increments, contactCount stays 0, showPhone=false respected
    const buyerRead = await request(app)
      .get(`/api/v1/listings/${listingId}`)
      .set('Authorization', `Bearer ${buyerToken}`);
    expect(buyerRead.status).toBe(200);
    expect(buyerRead.body.data.viewCount).toBe(1);
    expect(buyerRead.body.data.contactCount).toBe(0);
    expect(buyerRead.body.data.lister.phone).toBeUndefined();
    expect(buyerRead.body.data.lister.email).toBe(seller.email);

    // Explicit contact intent increments contactCount once
    const contactRes = await request(app)
      .patch(`/api/v1/listings/${listingId}/contact`)
      .set('Authorization', `Bearer ${buyerToken}`);
    expect(contactRes.status).toBe(200);

    const updatedListing = await Listing.findById(listingId);
    expect(updatedListing?.contactCount).toBe(1);

    // Non-owner cannot edit or delete listing
    const nonOwnerEdit = await request(app)
      .put(`/api/v1/listings/${listingId}`)
      .set('Authorization', `Bearer ${buyerToken}`)
      .send({ price: 10 });
    expect(nonOwnerEdit.status).toBe(403);
  });

  it('validates ObjectId formats and report payloads cleanly without 500 CastErrors', async () => {
    const { token } = await createVerifiedUser({ email: 'validator@jecrcu.edu.in' });

    const invalidIdRes = await request(app)
      .put('/api/v1/listings/not-a-valid-id')
      .set('Authorization', `Bearer ${token}`)
      .send({ price: 100 });
    expect(invalidIdRes.status).toBe(400);

    const invalidReportRes = await request(app)
      .post('/api/v1/listings/507f1f77bcf86cd799439011/report')
      .set('Authorization', `Bearer ${token}`)
      .send({ reason: 'InvalidReasonNotInEnum' });
    expect(invalidReportRes.status).toBe(400);
  });
});

