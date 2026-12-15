import express from 'express';
import helmet from 'helmet';
import cors from 'cors';
import morgan from 'morgan';
import { rateLimit } from 'express-rate-limit';
import propertyRoutes from './routes/propertyRoutes.js';
import authRoutes from './routes/authRoutes.js';
import uploadRoutes from './routes/uploadRoutes.js';
import { env } from './config/env.js';
import { getDbStatus } from './config/db.js';
import { notFound, errorHandler } from './middleware/errorHandler.js';

export const createApp = (options = {}) => {
  const app = express();

  const globalLimiterMax = options.globalRateLimitMax ?? env.globalRateLimitMax;
  const authLimiterMax = options.authRateLimitMax ?? env.authRateLimitMax;

  app.set('trust proxy', 1);
  app.disable('x-powered-by');
  app.use(helmet({ contentSecurityPolicy: false }));
  app.use(express.json({ limit: '100kb' }));

  app.use(
    cors({
      origin(origin, callback) {
        // Requests sin Origin (curl, health checks, server-to-server)
        if (!origin) return callback(null, true);
        if (env.corsOrigins.includes(origin)) return callback(null, true);
        return callback(null, false);
      },
      methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
      allowedHeaders: ['Content-Type', 'Authorization'],
      credentials: false,
    })
  );

  if (!env.isProduction && !env.isTest) app.use(morgan('dev'));

  const rateLimitHandler = (message) => (_req, res) =>
    res.status(429).json({ error: message, code: 'RATE_LIMITED' });

  const globalLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: globalLimiterMax,
    standardHeaders: true,
    legacyHeaders: false,
    skip: (req) => req.path === '/api/health',
    handler: rateLimitHandler('Demasiadas solicitudes'),
  });

  const authLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: authLimiterMax,
    standardHeaders: true,
    legacyHeaders: false,
    skipSuccessfulRequests: true,
    handler: rateLimitHandler('Demasiados intentos. Probá de nuevo en 15 minutos'),
  });

  app.use('/api', globalLimiter);

  app.get('/api', (_req, res) =>
    res.json({
      name: 'Atelier Inmobiliario API',
      version: '1.0.0',
      endpoints: ['/api/health', '/api/auth', '/api/properties', '/api/uploads'],
    })
  );

  app.get('/api/health', (_req, res) =>
    res.json({
      status: 'ok',
      db: getDbStatus(),
      uptime: process.uptime(),
      timestamp: new Date().toISOString(),
    })
  );

  app.use('/api/auth', authLimiter, authRoutes);
  app.use('/api/properties', propertyRoutes);
  app.use('/api/uploads', uploadRoutes);

  app.get('/', (_req, res) =>
    res.json({ message: 'Atelier Inmobiliario API', health: '/api/health' })
  );

  app.use(notFound);
  app.use(errorHandler);

  return app;
};

const app = createApp();

export default app;
