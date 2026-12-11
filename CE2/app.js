import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import cookieParser from 'cookie-parser';
import rateLimit from 'express-rate-limit';
import { env } from './config/env.js';
import authRoutes from './routes/auth.js';
import calcRoutes from './routes/calc.js';
import loanRoutes from './routes/loans.js';
import scenarioRoutes from './routes/scenarios.js';
import { errorHandler, notFound } from './middleware/errorHandler.js';

const LOCAL_DEV_ORIGIN = /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/;

export function createApp() {
  const app = express();

  if (env.isProduction) app.set('trust proxy', 1); // needed behind Render/Railway so rate limiting sees real IPs

  app.use(helmet()); // sets a bundle of safe HTTP security headers
  app.use(
    cors({
      origin(origin, callback) {
        if (!origin) return callback(null, true);
        if (env.allowedOrigins.includes(origin)) return callback(null, true);
        if (!env.isProduction && (LOCAL_DEV_ORIGIN.test(origin) || origin === 'null')) {
          return callback(null, true);
        }
        return callback(null, false);
      },
      credentials: true,
    }),
  );
  app.use(express.json({ limit: '50kb' }));
  app.use(cookieParser());

  // Slow down password-guessing: at most 30 auth requests per 15 minutes per IP.
  const authLimiter = rateLimit({ windowMs: 15 * 60 * 1000, limit: 30, standardHeaders: 'draft-7', legacyHeaders: false });

  app.get('/api/health', (req, res) => res.json({ ok: true }));
  app.use('/api/auth', authLimiter, authRoutes);
  app.use('/api/calc', calcRoutes);
  app.use('/api/loans', loanRoutes);
  app.use('/api/scenarios', scenarioRoutes);

  app.use(notFound);
  app.use(errorHandler);
  return app;
}
