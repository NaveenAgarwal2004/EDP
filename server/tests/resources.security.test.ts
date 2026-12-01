import { describe, it, expect, beforeAll, afterAll, beforeEach, vi } from 'vitest';
import request from 'supertest';
import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';

process.env.NODE_ENV = 'test';
process.env.PORT = '5095';
process.env.MONGODB_URI = 'mongodb://127.0.0.1:27017/test-placeholder-5';
process.env.JWT_SECRET = 'e'.repeat(64);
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
import ResourceAccess from '../src/models/ResourceAccess.model';
import AcademicResource from '../src/models/AcademicResource.model';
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

describe('Phase 5 — Academic Resource Library Security, Magic Bytes & Gated Downloads', () => {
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

  it('rejects non-PDF files disguised as application/pdf and accepts valid %PDF- uploads', async () => {
    const { token } = await createVerifiedUser({ email: 'uploader@jecrcu.edu.in' });

    const spoofedRes = await request(app)
      .post('/api/v1/upload/resource')
      .set('Authorization', `Bearer ${token}`)
      .attach('file', Buffer.from('<html><script>alert(1)</script></html>'), {
        filename: 'fake.pdf',
        contentType: 'application/pdf',
      });
    expect(spoofedRes.status).toBe(400);

    const validPdfRes = await request(app)
      .post('/api/v1/upload/resource')
      .set('Authorization', `Bearer ${token}`)
      .attach('file', Buffer.from('%PDF-1.4\n1 0 obj\n<<>>\nendobj\n%%EOF'), {
        filename: 'cs301-notes.pdf',
        contentType: 'application/pdf',
      });
    expect(validPdfRes.status).toBe(201);
    expect(validPdfRes.body.data.storagePublicId).toContain('campusbookexchange/resources');
  });

  it('hides raw storage URLs, gates Plus downloads on server, enforces campus isolation & expiring links, and handles copyright takedowns', async () => {
    const { token: authorToken } = await createVerifiedUser({
      email: 'author@jecrcu.edu.in',
      campus: 'JECRC University',
    });
    const { token: studentToken } = await createVerifiedUser({
      email: 'reader@jecrcu.edu.in',
      campus: 'JECRC University',
    });
    const { token: outsiderToken } = await createVerifiedUser({
      email: 'outsider@jecrcu.edu.in',
      campus: 'External Campus',
    });
    const { token: adminToken } = await createVerifiedUser({
      email: 'admin@jecrcu.edu.in',
      role: 'admin',
    });

    // Submit both a free PDF resource and a Campus Plus gated resource
    const freeSubmit = await request(app)
      .post('/api/v1/resources')
      .set('Authorization', `Bearer ${authorToken}`)
      .send({
        title: 'CS301 Graph Algorithms Notes',
        description: 'Original handwritten-to-LaTeX study guide covering BFS, DFS, Dijkstra.',
        course: 'CS301',
        semester: '3rd Sem',
        subject: 'Data Structures & Algorithms',
        category: 'original notes',
        accessLevel: 'free',
        sourceType: 'pdf',
        storagePublicId: 'campusbookexchange/resources/mock-pdf',
        storageUrl: 'https://res.cloudinary.com/demo/raw/authenticated/mock-pdf.pdf',
        fileName: 'cs301-notes.pdf',
        fileSizeBytes: 1024,
        attribution: 'Senior Author',
        sharingRights: 'original_author',
        copyrightConfirmed: true,
      });
    expect(freeSubmit.status).toBe(201);
    const freeId = freeSubmit.body.data._id as string;

    const plusSubmit = await request(app)
      .post('/api/v1/resources')
      .set('Authorization', `Bearer ${authorToken}`)
      .send({
        title: 'Placement DSA Curated Guide',
        description: 'Curated senior interview roadmap and structured pattern problems.',
        course: 'CS501',
        subject: 'Technical Interview Prep',
        category: 'study guides',
        accessLevel: 'plus',
        sourceType: 'link',
        externalUrl: 'https://example.org/curated-dsa-guide',
        attribution: 'Senior Mentor Collective',
        sharingRights: 'original_author',
        copyrightConfirmed: true,
      });
    expect(plusSubmit.status).toBe(201);
    const plusId = plusSubmit.body.data._id as string;

    // Pending items hidden publicly
    const listPending = await request(app).get('/api/v1/resources');
    expect(listPending.body.data.items).toHaveLength(0);

    // Admin approves both
    await request(app)
      .patch(`/api/v1/admin/resources/${freeId}/review`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ status: 'approved' });
    await request(app)
      .patch(`/api/v1/admin/resources/${plusId}/review`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ status: 'approved' });

    // Public/detail JSON MUST NOT expose raw storageUrl or externalUrl
    const detailRes = await request(app)
      .get(`/api/v1/resources/${freeId}`)
      .set('Authorization', `Bearer ${studentToken}`);
    expect(detailRes.status).toBe(200);
    expect(detailRes.body.data.storageUrl).toBeUndefined();
    expect(detailRes.body.data.storagePublicId).toBeUndefined();

    // Cross-campus read & download blocked
    const outsiderDetail = await request(app)
      .get(`/api/v1/resources/${freeId}`)
      .set('Authorization', `Bearer ${outsiderToken}`);
    expect(outsiderDetail.status).toBe(403);

    const outsiderAccess = await request(app)
      .post(`/api/v1/resources/${freeId}/access`)
      .set('Authorization', `Bearer ${outsiderToken}`);
    expect(outsiderAccess.status).toBe(403);

    // Same-campus free student DENIED download on 'plus' resource (logged in ResourceAccess)
    const deniedPlus = await request(app)
      .post(`/api/v1/resources/${plusId}/access`)
      .set('Authorization', `Bearer ${studentToken}`);
    expect(deniedPlus.status).toBe(403);
    const failedLogs = await ResourceAccess.find({ resource: plusId, granted: false });
    expect(failedLogs).toHaveLength(1);

    // Authorized student requests expiring link on 'free' resource & downloads
    const grantRes = await request(app)
      .post(`/api/v1/resources/${freeId}/access`)
      .set('Authorization', `Bearer ${studentToken}`);
    expect(grantRes.status).toBe(200);
    const signedPath = grantRes.body.data.accessPath as string;

    // Tampered signature must fail (403)
    const tampered = await request(app).get(`${signedPath}tamper`);
    expect(tampered.status).toBe(403);

    // Valid signed download issues 302 redirect to short-lived Cloudinary signed download URL
    const dlRes = await request(app).get(signedPath);
    expect(dlRes.status).toBe(302);
    expect(dlRes.headers.location).toContain('https://res.cloudinary.com/');

    // Copyright report & instant admin takedown
    const repRes = await request(app)
      .post(`/api/v1/resources/${freeId}/report`)
      .set('Authorization', `Bearer ${studentToken}`)
      .send({ reason: 'pirated_textbook', details: 'Contains scanned publisher pages' });
    expect(repRes.status).toBe(201);

    const resolveRes = await request(app)
      .patch(`/api/v1/admin/resource-reports/${repRes.body.data._id}/resolve`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ status: 'taken_down', resolutionNote: 'Verified violation; removed immediately' });
    expect(resolveRes.status).toBe(200);

    const updatedDoc = await AcademicResource.findById(freeId);
    expect(updatedDoc?.status).toBe('taken_down');

    const postTakedownDownload = await request(app).get(signedPath);
    expect(postTakedownDownload.status).toBe(404);
  });
});

