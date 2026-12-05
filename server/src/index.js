import cookieParser from 'cookie-parser';
import cors from 'cors';
import express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { connectDatabase, isMongoConnected } from './config/db.js';
import { config } from './config/env.js';
import { connectRedis, isRedisAvailable } from './config/redis.js';
import {
  createHelmetMiddleware,
  createRateLimiters,
  requestTimeoutMiddleware,
  verifyCsrfOrigin,
} from './middleware/security.js';
import authRoutes from './routes/auth.js';
import foundersRoutes from './routes/founders.js';
import { createOutreachRouter } from './routes/outreach.js';
import profileRoutes from './routes/profile.js';
import { ensureSeededOnBoot } from '../scripts/seedStartups.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '../..');

export async function createApp() {
  await connectDatabase();
  await connectRedis();
  await ensureSeededOnBoot();

  const app = express();

  app.set('trust proxy', 1);

  app.use(createHelmetMiddleware());
  app.use(
    cors({
      origin: (origin, cb) => {
        if (!origin) return cb(null, true);
        if (
          origin === config.clientUrl ||
          origin === config.apiUrl ||
          origin === 'http://localhost:3000' ||
          origin === 'http://localhost:5173' ||
          origin.endsWith('.run.app')
        ) {
          return cb(null, true);
        }
        return cb(new Error('Origin not allowed'));
      },
      credentials: true,
    }),
  );

  app.use(express.json({ limit: '512kb' }));
  app.use(express.urlencoded({ extended: false, limit: '100kb' }));
  app.use(cookieParser());
  app.use(requestTimeoutMiddleware(15000));

  const { globalLimiter, draftLimiter, sendLimiter } = createRateLimiters();
  app.use('/api', globalLimiter);
  app.use('/api', verifyCsrfOrigin);

  app.get('/api/health', (_req, res) => {
    res.json({
      ok: true,
      safeMode: config.safeMode,
      storage: isMongoConnected() ? 'mongodb' : 'local-persistent',
      queue: isRedisAvailable() ? 'redis' : 'in-process',
    });
  });

  app.use(authRoutes);
  app.use(profileRoutes);
  app.use(foundersRoutes);
  app.use(createOutreachRouter({ draftLimiter, sendLimiter }));

  app.use((err, req, res, next) => {
    if (!req.path.startsWith('/api') && !req.path.startsWith('/auth')) {
      return next(err);
    }
    console.error('API error:', err.message);
    return res.status(err.status || 500).json({
      error: 'Something went wrong while handling your request. Please try again.',
    });
  });

  if (config.mountVite) {
    const distDir = path.resolve(ROOT_DIR, 'dist');
    if (config.isProd && fs.existsSync(distDir)) {
      app.use(express.static(distDir));
      app.get('*', (_req, res) => {
        res.sendFile(path.join(distDir, 'index.html'));
      });
    } else {
      const { createServer: createViteServer } = await import('vite');
      const vite = await createViteServer({
        configFile: path.resolve(ROOT_DIR, 'vite.config.js'),
        server: { middlewareMode: true },
        appType: 'spa',
      });
      app.use(vite.middlewares);
    }
  }

  return app;
}

const isDirectRun = process.argv[1] && path.resolve(process.argv[1]) === __filename;
if (isDirectRun) {
  const app = await createApp();
  app.listen(config.port, '0.0.0.0', () => {
    console.log(`Relay listening on http://0.0.0.0:${config.port} (SAFE_MODE=${config.safeMode})`);
  });
}
