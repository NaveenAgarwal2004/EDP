import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import compression from 'compression';
import morgan from 'morgan';
import mongoSanitize from 'express-mongo-sanitize';
import * as Sentry from '@sentry/node';

import { env } from './config/env';
import { connectDB } from './config/db';
import { errorHandler } from './middleware/errorHandler';
import { generalLimiter } from './middleware/rateLimiter';
import { initListingExpiryCron } from './cron/listingExpiry.cron';
import v1Router from './routes/v1';

// ── Sentry Init ───────────────────────────────────────────────
if (env.SENTRY_DSN) {
  Sentry.init({
    dsn: env.SENTRY_DSN,
    environment: env.NODE_ENV,
  });
}

const app = express();

// ── Global Middleware ─────────────────────────────────────────
app.use(helmet());
app.use(cors({
  origin: env.FRONTEND_URL,
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'],
}));
app.use(compression());
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));
app.use((req, _res, next) => {
  if (req.body) mongoSanitize.sanitize(req.body);
  if (req.params) mongoSanitize.sanitize(req.params);
  if (req.query) mongoSanitize.sanitize(req.query);
  next();
});
app.use(morgan(env.NODE_ENV === 'production' ? 'combined' : 'dev'));
app.use(generalLimiter);

// ── Sentry Request Handler ───────────────────────────────────
if (env.SENTRY_DSN) {
  Sentry.setupExpressErrorHandler(app);
}

// ── Health Check (outside /api/v1/) ──────────────────────────
app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', ts: Date.now() });
});

// ── API v1 Routes ────────────────────────────────────────────
app.use('/api/v1', v1Router);

// ── Error Handler (must be last) ─────────────────────────────
app.use(errorHandler);

// ── Start Server ─────────────────────────────────────────────
const PORT = parseInt(env.PORT, 10);

const startServer = async (): Promise<void> => {
  await connectDB();
  initListingExpiryCron();

  app.listen(PORT, () => {
    console.info(`🚀 Server running on port ${PORT} [${env.NODE_ENV}]`);
    console.info(`📡 Health: http://localhost:${PORT}/api/health`);
    console.info(`📚 API v1: http://localhost:${PORT}/api/v1`);
  });
};

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});

export default app;
