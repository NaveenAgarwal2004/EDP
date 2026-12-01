import { describe, it, expect, beforeAll, afterAll, beforeEach, vi } from 'vitest';
import request from 'supertest';
import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';

process.env.NODE_ENV = 'test';
process.env.PORT = '5097';
process.env.MONGODB_URI = 'mongodb://127.0.0.1:27017/test-placeholder-3';
process.env.JWT_SECRET = 'c'.repeat(64);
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
import DemandPost from '../src/models/DemandPost.model';
import PlatformStats from '../src/models/PlatformStats.model';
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

describe('Phase 3 — Marketplace V2: Donations, Bookmarks, Matching, Rentals & Confirmed Exchanges', () => {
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

  it('supports donate listings (price 0 enforced), bookmarks, and deterministic campus-scoped demand matching', async () => {
    const { token: ownerToken } = await createVerifiedUser({
      email: 'donor@jecrcu.edu.in',
      campus: 'JECRC University',
    });
    const { user: requester, token: requesterToken } = await createVerifiedUser({
      email: 'seeker@jecrcu.edu.in',
      campus: 'JECRC University',
    });
    const { token: outsiderToken } = await createVerifiedUser({
      email: 'outsider@jecrcu.edu.in',
      campus: 'External Campus',
    });

    // Reject non-zero donate price
    const badDonate = await request(app)
      .post('/api/v1/listings')
      .set('Authorization', `Bearer ${ownerToken}`)
      .send({
        title: 'Computer Networks',
        author: 'Tanenbaum',
        courseCode: 'CS401',
        condition: 'Good',
        type: 'donate',
        price: 150,
        location: 'Central Library',
      });
    expect(badDonate.status).toBe(400);

    // Valid free donation listing
    const donateRes = await request(app)
      .post('/api/v1/listings')
      .set('Authorization', `Bearer ${ownerToken}`)
      .send({
        title: 'Computer Networks',
        author: 'Tanenbaum',
        courseCode: 'CS401',
        condition: 'Good',
        type: 'donate',
        price: 0,
        referenceMrp: 650,
        referenceSource: 'Printed Cover MRP',
        location: 'Central Library',
      });
    expect(donateRes.status).toBe(201);
    const listingId = donateRes.body.data._id as string;

    // Toggle bookmark & verify saved list
    const saveRes = await request(app)
      .post(`/api/v1/listings/${listingId}/save`)
      .set('Authorization', `Bearer ${requesterToken}`);
    expect(saveRes.status).toBe(200);
    expect(saveRes.body.data.saved).toBe(true);

    const savedListRes = await request(app)
      .get('/api/v1/listings/saved')
      .set('Authorization', `Bearer ${requesterToken}`);
    expect(savedListRes.status).toBe(200);
    expect(savedListRes.body.data).toHaveLength(1);
    expect(savedListRes.body.data[0].listing._id).toBe(listingId);

    // Cross-campus user cannot bookmark this listing
    const outsiderSave = await request(app)
      .post(`/api/v1/listings/${listingId}/save`)
      .set('Authorization', `Bearer ${outsiderToken}`);
    expect(outsiderSave.status).toBe(403);

    // Deterministic matching with Demand Board
    const demand = await DemandPost.create({
      requester: requester._id,
      campus: 'JECRC University',
      bookTitle: 'Computer Networks Tanenbaum',
      courseCode: 'CS401',
      maxBudget: 300,
    });

    const matchRes = await request(app)
      .get(`/api/v1/demands/${demand._id.toString()}/matches`)
      .set('Authorization', `Bearer ${requesterToken}`);
    expect(matchRes.status).toBe(200);
    expect(matchRes.body.data.length).toBeGreaterThanOrEqual(1);
    expect(matchRes.body.data[0].listing._id).toBe(listingId);
    expect(matchRes.body.data[0].matchReasons).toContain('Exact course code match');
  });

  it('enforces full rental lifecycle, prevents concurrent overlap double-booking, and blocks private rental reads', async () => {
    const { token: ownerToken } = await createVerifiedUser({
      email: 'lender@jecrcu.edu.in',
      campus: 'JECRC University',
    });
    const { token: borrower1Token } = await createVerifiedUser({
      email: 'borrower1@jecrcu.edu.in',
      campus: 'JECRC University',
    });
    const { token: borrower2Token } = await createVerifiedUser({
      email: 'borrower2@jecrcu.edu.in',
      campus: 'JECRC University',
    });
    const { token: snooperToken } = await createVerifiedUser({
      email: 'snooper@jecrcu.edu.in',
      campus: 'JECRC University',
    });

    const listingRes = await request(app)
      .post('/api/v1/listings')
      .set('Authorization', `Bearer ${ownerToken}`)
      .send({
        title: 'Operating System Concepts',
        author: 'Silberschatz',
        courseCode: 'CS302',
        condition: 'Good',
        type: 'rent',
        price: 180,
        referenceMrp: 800,
        referenceSource: 'Printed Cover MRP',
        rentalRatePeriod: 'semester',
        location: 'Academic Block A',
      });
    expect(listingRes.status).toBe(201);
    const listingId = listingRes.body.data._id as string;

    // Two students place overlapping rental requests
    const start = new Date(Date.now() + 86400000).toISOString();
    const end = new Date(Date.now() + 30 * 86400000).toISOString();

    const req1 = await request(app)
      .post('/api/v1/rentals')
      .set('Authorization', `Bearer ${borrower1Token}`)
      .send({
        listingId,
        startDate: start,
        endDate: end,
        proposedTerms: 'Pickup at Library desk; keep binding clean',
      });
    expect(req1.status).toBe(201);

    const req2 = await request(app)
      .post('/api/v1/rentals')
      .set('Authorization', `Bearer ${borrower2Token}`)
      .send({
        listingId,
        startDate: start,
        endDate: end,
        proposedTerms: 'Pickup at Gate 2; return before exams',
      });
    expect(req2.status).toBe(201);

    const r1Id = req1.body.data._id as string;
    const r2Id = req2.body.data._id as string;

    // Snooper cannot inspect private rental details
    const snoopRes = await request(app)
      .get(`/api/v1/rentals/${r1Id}`)
      .set('Authorization', `Bearer ${snooperToken}`);
    expect(snoopRes.status).toBe(403);

    // Concurrent acceptance: ONLY ONE can succeed; the other must receive 409 Conflict
    const [acc1, acc2] = await Promise.all([
      request(app)
        .patch(`/api/v1/rentals/${r1Id}/status`)
        .set('Authorization', `Bearer ${ownerToken}`)
        .send({ action: 'accept' }),
      request(app)
        .patch(`/api/v1/rentals/${r2Id}/status`)
        .set('Authorization', `Bearer ${ownerToken}`)
        .send({ action: 'accept' }),
    ]);

    const statuses = [acc1.status, acc2.status].sort();
    expect(statuses).toEqual([200, 409]);

    const winnerId = acc1.status === 200 ? r1Id : r2Id;
    const winnerBorrowerToken = acc1.status === 200 ? borrower1Token : borrower2Token;

    // Full lifecycle progression on the winning rental
    const termsRes = await request(app)
      .patch(`/api/v1/rentals/${winnerId}/status`)
      .set('Authorization', `Bearer ${winnerBorrowerToken}`)
      .send({ action: 'agree_terms' });
    expect(termsRes.status).toBe(200);
    expect(termsRes.body.data.status).toBe('terms_agreed');

    // Handover part 1 (owner) -> handover_confirmed
    const h1 = await request(app)
      .patch(`/api/v1/rentals/${winnerId}/status`)
      .set('Authorization', `Bearer ${ownerToken}`)
      .send({ action: 'confirm_handover', conditionNotes: 'Clean cover, zero torn pages' });
    expect(h1.status).toBe(200);
    expect(h1.body.data.status).toBe('handover_confirmed');

    // Handover part 2 (borrower) -> active
    const h2 = await request(app)
      .patch(`/api/v1/rentals/${winnerId}/status`)
      .set('Authorization', `Bearer ${winnerBorrowerToken}`)
      .send({ action: 'confirm_handover', conditionNotes: 'Received at library' });
    expect(h2.status).toBe(200);
    expect(h2.body.data.status).toBe('active');

    // Return part 1 (borrower) -> returned
    const ret1 = await request(app)
      .patch(`/api/v1/rentals/${winnerId}/status`)
      .set('Authorization', `Bearer ${winnerBorrowerToken}`)
      .send({ action: 'confirm_return', conditionNotes: 'Returned intact' });
    expect(ret1.status).toBe(200);
    expect(ret1.body.data.status).toBe('returned');

    // Return part 2 (owner verifies) -> completed + ExchangeConfirmation + Stats increment
    const ret2 = await request(app)
      .patch(`/api/v1/rentals/${winnerId}/status`)
      .set('Authorization', `Bearer ${ownerToken}`)
      .send({ action: 'confirm_return', conditionNotes: 'Verified condition' });
    expect(ret2.status).toBe(200);
    expect(ret2.body.data.status).toBe('completed');

    const stats = await PlatformStats.findOne();
    expect(stats?.totalExchanges).toBe(1);
    expect(stats?.estimatedSavings).toBe(620); // 800 verified MRP - 180 rentalAmount
  });

  it('increments totalExchanges only after dual-party confirmation, never on unilateral markStatus(sold)', async () => {
    const { token: sellerToken } = await createVerifiedUser({
      email: 'seller.v2@jecrcu.edu.in',
      campus: 'JECRC University',
    });
    const { token: buyerToken } = await createVerifiedUser({
      email: 'buyer.v2@jecrcu.edu.in',
      campus: 'JECRC University',
    });

    const createRes = await request(app)
      .post('/api/v1/listings')
      .set('Authorization', `Bearer ${sellerToken}`)
      .send({
        title: 'Discrete Mathematics',
        author: 'Kenneth Rosen',
        condition: 'Good',
        type: 'sell',
        price: 300,
        referenceMrp: 900,
        referenceSource: 'Printed Cover MRP',
        location: 'Canteen Block',
      });
    const listingId = createRes.body.data._id as string;

    // Unilateral status update should NOT inflate totalExchanges
    const statusRes = await request(app)
      .patch(`/api/v1/listings/${listingId}/status`)
      .set('Authorization', `Bearer ${sellerToken}`)
      .send({ status: 'sold' });
    expect(statusRes.status).toBe(200);

    let stats = await PlatformStats.findOne();
    expect(stats?.totalExchanges || 0).toBe(0);
    expect(stats?.estimatedSavings || 0).toBe(0);

    // Restore listing to active for dual-confirmed exchange test
    await request(app)
      .patch(`/api/v1/listings/${listingId}/status`)
      .set('Authorization', `Bearer ${sellerToken}`)
      .send({ status: 'active' });

    const initRes = await request(app)
      .post(`/api/v1/listings/${listingId}/confirm-exchange`)
      .set('Authorization', `Bearer ${sellerToken}`)
      .send({
        peerEmail: 'buyer.v2@jecrcu.edu.in',
        agreedPrice: 280,
      });
    expect(initRes.status).toBe(201);
    const exchangeId = initRes.body.data._id as string;

    // Still 0 until buyer confirms
    stats = await PlatformStats.findOne();
    expect(stats?.totalExchanges || 0).toBe(0);

    // Buyer confirms
    const confirmRes = await request(app)
      .patch(`/api/v1/listings/exchanges/${exchangeId}/confirm`)
      .set('Authorization', `Bearer ${buyerToken}`);
    expect(confirmRes.status).toBe(200);
    expect(confirmRes.body.data.status).toBe('confirmed');

    stats = await PlatformStats.findOne();
    expect(stats?.totalExchanges).toBe(1);
    expect(stats?.estimatedSavings).toBe(620); // 900 referenceMrp - 280 agreedPrice
  });
});

