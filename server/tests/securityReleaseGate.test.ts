import { describe, it, expect, beforeAll, afterAll, beforeEach, vi } from 'vitest';
import request from 'supertest';
import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';

process.env.NODE_ENV = 'test';
process.env.PORT = '5101';
process.env.MONGODB_URI = 'mongodb://127.0.0.1:27017/test-placeholder-11';
process.env.JWT_SECRET = 'k'.repeat(64);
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
  sendExpiryReminder: vi.fn(async () => true),
  sendRentalReminderEmail: vi.fn(async () => true),
}));

import app from '../src/index';
import User from '../src/models/User.model';
import Listing from '../src/models/Listing.model';
import DemandPost from '../src/models/DemandPost.model';
import { hashPassword } from '../src/services/auth.service';
import { runListingExpiryJob } from '../src/cron/listingExpiry.cron';

let mongoServer: MongoMemoryServer;

describe('Phase 11 — Security Hardening, Health Check, Sanitization & Cron Release Gates', () => {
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

  it('serves /api/health with DB status, enforces Helmet headers, and restricts CORS origins', async () => {
    const healthAllowed = await request(app)
      .get('/api/health')
      .set('Origin', 'http://localhost:5173');

    expect(healthAllowed.status).toBe(200);
    expect(healthAllowed.body.status).toBe('ok');
    expect(healthAllowed.body.dbConnected).toBe(true);
    expect(typeof healthAllowed.body.uptimeSeconds).toBe('number');
    expect(healthAllowed.headers['x-content-type-options']).toBe('nosniff');
    expect(healthAllowed.headers['access-control-allow-origin']).toBe('http://localhost:5173');

    const healthUntrusted = await request(app)
      .get('/api/health')
      .set('Origin', 'https://untrusted.example.com');
    expect(healthUntrusted.headers['access-control-allow-origin']).not.toBe(
      'https://untrusted.example.com'
    );
  });

  it('neutralizes Express 5 NoSQL operator injection attempts in body and query without 500 crashes', async () => {
    await User.create({
      name: 'Target Student',
      email: 'target@jecrcu.edu.in',
      passwordHash: await hashPassword('StrongPass123'),
      campus: 'JECRC University',
      phone: '9876543210',
      role: 'student',
      isEmailVerified: true,
      isActive: true,
    });

    const sqliLogin = await request(app)
      .post('/api/v1/auth/login')
      .send({ email: { $gt: '' }, password: { $ne: '' } });
    expect(sqliLogin.status).toBe(400);
    expect(sqliLogin.body.success).toBe(false);
    expect(sqliLogin.body.stack).toBeUndefined();

    const querySanitize = await request(app).get('/api/v1/listings?courseCode[$ne]=invalid');
    expect(querySanitize.status).toBe(200);
  });

  it('runs scheduled listing and demand expiry job accurately without throwing', async () => {
    const owner = await User.create({
      name: 'Expiry Tester',
      email: 'expiry@jecrcu.edu.in',
      passwordHash: await hashPassword('Password123'),
      campus: 'JECRC University',
      phone: '9876543210',
      role: 'student',
      isEmailVerified: true,
      isActive: true,
    });

    const pastDate = new Date(Date.now() - 24 * 60 * 60 * 1000);
    const listing = await Listing.create({
      title: 'Overdue Active Textbook',
      author: 'Author Name',
      condition: 'Good',
      type: 'sell',
      price: 250,
      campus: 'JECRC University',
      location: 'Main Library',
      lister: owner._id,
      status: 'active',
      expiresAt: pastDate,
    });

    const demand = await DemandPost.create({
      bookTitle: 'Overdue Demand Book',
      campus: 'JECRC University',
      requester: owner._id,
      status: 'open',
      expiresAt: pastDate,
    });

    const report = await runListingExpiryJob();
    expect(report.expiredListings).toBeGreaterThanOrEqual(1);
    expect(report.expiredDemands).toBeGreaterThanOrEqual(1);

    const refreshedListing = await Listing.findById(listing._id);
    const refreshedDemand = await DemandPost.findById(demand._id);
    expect(refreshedListing?.status).toBe('expired');
    expect(refreshedDemand?.status).toBe('expired');
  });
});

