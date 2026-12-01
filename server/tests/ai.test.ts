import { describe, it, expect, beforeAll, afterAll, beforeEach, vi } from 'vitest';
import request from 'supertest';
import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';

process.env.NODE_ENV = 'test';
process.env.PORT = '5098';
process.env.MONGODB_URI = 'mongodb://127.0.0.1:27017/test-placeholder-8';
process.env.JWT_SECRET = 'h'.repeat(64);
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
process.env.AI_ENABLED = 'false';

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
import { aiCache, stripPii, AiProviderAdapter } from '../src/integrations/ai';
import { generateListingSuggestion } from '../src/services/ai.service';

let mongoServer: MongoMemoryServer;

const createVerifiedStudent = async () => {
  const user = await User.create({
    name: 'AI Test Student',
    email: `student-${Date.now()}@jecrcu.edu.in`,
    passwordHash: await hashPassword('Password123'),
    campus: 'JECRC University',
    phone: '9876543210',
    role: 'student',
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

describe('Phase 8 — Selective AI, Deterministic Fallbacks, PII Stripping & Cache', () => {
  beforeAll(async () => {
    mongoServer = await MongoMemoryServer.create();
    await mongoose.connect(mongoServer.getUri());
  }, 60000);

  afterAll(async () => {
    await mongoose.disconnect();
    await mongoServer.stop();
  });

  beforeEach(async () => {
    aiCache.clear();
    const collections = mongoose.connection.collections;
    for (const key of Object.keys(collections)) {
      await collections[key].deleteMany({});
    }
  });

  it('scrubs PII before forwarding payloads and falls back deterministically without keys', async () => {
    const scrub = stripPii(
      'Call me at 9876543210 or email rahul.sharma@jecrcu.edu.in for CLRS 3rd edition'
    );
    expect(scrub.redactedCount).toBe(2);
    expect(scrub.sanitized).not.toContain('9876543210');
    expect(scrub.sanitized).not.toContain('rahul.sharma@jecrcu.edu.in');

    const spyAdapter: AiProviderAdapter = {
      providerName: 'mock-ai',
      isConfigured: () => true,
      suggestListingMetadata: vi.fn(async () => null), // simulates AI timeout/failure -> deterministic fallback
      suggestSearchExpansion: vi.fn(async () => null),
    };

    const suggestion = await generateListingSuggestion(
      {
        rawTitle: 'Cormen DSA 3rd Ed call 9988776655 email test@jecrcu.edu.in',
        condition: 'good',
        mrp: 800,
      },
      spyAdapter
    );

    expect(spyAdapter.suggestListingMetadata).toHaveBeenCalledTimes(1);
    const forwarded = (spyAdapter.suggestListingMetadata as ReturnType<typeof vi.fn>).mock
      .calls[0][0];
    expect(forwarded.rawTitle).not.toContain('9988776655');
    expect(forwarded.rawTitle).not.toContain('test@jecrcu.edu.in');
    expect(suggestion.source).toBe('deterministic_fallback');
    expect(suggestion.requiresUserConfirmation).toBe(true);
    expect(suggestion.courseCode).toBe('CS301');
    expect(suggestion.author).toBe('Thomas H. Cormen');
    expect(suggestion.suggestedPriceInr).toBe(400);
    expect(suggestion.redactedPiiCount).toBe(2);
  });

  it('serves cached responses, enforces auth/validation, and expands search synonyms via API', async () => {
    const { token } = await createVerifiedStudent();

    // Unauthenticated blocked
    const unauth = await request(app)
      .post('/api/v1/ai/listing-assist')
      .send({ rawTitle: 'OS Silberschatz' });
    expect(unauth.status).toBe(401);

    // Invalid payload rejected
    const invalid = await request(app)
      .post('/api/v1/ai/listing-assist')
      .set('Authorization', `Bearer ${token}`)
      .send({ rawTitle: 'a' });
    expect(invalid.status).toBe(400);

    // First call computes fallback
    const first = await request(app)
      .post('/api/v1/ai/listing-assist')
      .set('Authorization', `Bearer ${token}`)
      .send({ rawTitle: 'Silberschatz Operating Systems 9th Edition', mrp: 600 });
    expect(first.status).toBe(200);
    expect(first.body.data.courseCode).toBe('CS401');
    expect(first.body.data.cached).toBe(false);
    expect(first.body.data.requiresUserConfirmation).toBe(true);

    // Identical second call hits cache
    const second = await request(app)
      .post('/api/v1/ai/listing-assist')
      .set('Authorization', `Bearer ${token}`)
      .send({ rawTitle: 'Silberschatz Operating Systems 9th Edition', mrp: 600 });
    expect(second.status).toBe(200);
    expect(second.body.data.cached).toBe(true);

    // Search synonym expansion works without AI key
    const searchAssist = await request(app)
      .post('/api/v1/ai/search-assist')
      .send({ query: 'dsa' });
    expect(searchAssist.status).toBe(200);
    expect(searchAssist.body.data.inferredCourseCodes).toContain('CS301');
    expect(searchAssist.body.data.normalizedKeywords).toContain('Data Structures');
  });
});

