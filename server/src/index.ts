import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import compression from 'compression';
import morgan from 'morgan';
import mongoose from 'mongoose';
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

export const app = express();

// ── Global Middleware ─────────────────────────────────────────
app.use(helmet());
app.use(
  cors({
    origin: env.FRONTEND_URL,
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'],
  })
);
app.use(compression());
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// Express 5 req.query is a read-only getter — sanitize targets in place
app.use((req, _res, next) => {
  if (req.body) mongoSanitize.sanitize(req.body);
  if (req.params) mongoSanitize.sanitize(req.params);
  if (req.query) mongoSanitize.sanitize(req.query);
  next();
});

if (env.NODE_ENV !== 'test') {
  app.use(morgan(env.NODE_ENV === 'production' ? 'combined' : 'dev'));
}
app.use(generalLimiter);

// ── Health Check (outside /api/v1/) ──────────────────────────
app.get('/api/health', (_req, res) => {
  res.json({
    status: 'ok',
    uptimeSeconds: Math.round(process.uptime()),
    dbConnected: mongoose.connection.readyState === 1,
    ts: Date.now(),
  });
});

// ── API v1 Routes ────────────────────────────────────────────
app.use('/api/v1', v1Router);

// ── Sentry Error Handler (after routes, before custom errorHandler) ─
if (env.SENTRY_DSN) {
  Sentry.setupExpressErrorHandler(app);
}

// ── Error Handler (must be last) ─────────────────────────────
app.use(errorHandler);

// ── Start Server ─────────────────────────────────────────────
const PORT = parseInt(env.PORT, 10);

export const startServer = async (): Promise<void> => {
  await connectDB();
  initListingExpiryCron();

  app.listen(PORT, () => {
    console.info(`🚀 Server running on port ${PORT} [${env.NODE_ENV}]`);
    console.info(`📡 Health: http://localhost:${PORT}/api/health`);
    console.info(`📚 API v1: http://localhost:${PORT}/api/v1`);
  });
};

if (env.NODE_ENV !== 'test' && require.main === module) {
  startServer().catch((err) => {
    console.error('Failed to start server:', err);
    process.exit(1);
  });
}

export default app;
