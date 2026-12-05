import crypto from 'crypto';
import dotenv from 'dotenv';

dotenv.config();

const ephemeralJwtSecret = crypto.randomBytes(32).toString('hex');
const ephemeralEncKey = crypto.randomBytes(32).toString('hex');

function parseBool(value, defaultValue) {
  if (value === undefined || value === null || value === '') return defaultValue;
  return String(value).toLowerCase() !== 'false';
}

const port = Number(process.env.PORT || 3000);

export const config = {
  nodeEnv: process.env.NODE_ENV || 'development',
  isProd: process.env.NODE_ENV === 'production',
  port,
  mountVite: process.env.MOUNT_VITE !== 'false',
  apiUrl: (process.env.API_URL || process.env.APP_URL || `http://localhost:${port}`).replace(/\/$/, ''),
  clientUrl: (process.env.CLIENT_URL || process.env.APP_URL || 'http://localhost:3000').replace(/\/$/, ''),

  safeMode: parseBool(process.env.SAFE_MODE, true),
  testRecipientEmail: (process.env.TEST_RECIPIENT_EMAIL || '').trim(),
  demoFastFollowUp: parseBool(process.env.DEMO_FAST_FOLLOWUP, true),

  mongodbUri: (process.env.MONGODB_URI || '').trim(),
  redisUrl: (process.env.REDIS_URL || '').trim(),

  ollamaBaseUrl: (process.env.OLLAMA_BASE_URL || 'http://ollama:11434').replace(/\/$/, ''),
  ollamaModel: process.env.OLLAMA_MODEL || 'llama3.2:3b',

  jwtSecret: process.env.JWT_SECRET && process.env.JWT_SECRET.length >= 16
    ? process.env.JWT_SECRET
    : ephemeralJwtSecret,
  tokenEncryptionKey: process.env.TOKEN_ENCRYPTION_KEY && /^[0-9a-fA-F]{64}$/.test(process.env.TOKEN_ENCRYPTION_KEY)
    ? process.env.TOKEN_ENCRYPTION_KEY
    : ephemeralEncKey,
  googleClientId: (process.env.GOOGLE_CLIENT_ID || '').trim(),
  googleClientSecret: (process.env.GOOGLE_CLIENT_SECRET || '').trim(),

  smtpHost: (process.env.SMTP_HOST || '').trim(),
  smtpPort: Number(process.env.SMTP_PORT || 587),
  smtpUser: (process.env.SMTP_USER || '').trim(),
  smtpPass: (process.env.SMTP_PASS || '').trim(),
  smtpFrom: process.env.SMTP_FROM || 'Relay <hello@relay.local>',
  emailHttpApiUrl: (process.env.EMAIL_HTTP_API_URL || '').trim(),
  emailHttpApiKey: (process.env.EMAIL_HTTP_API_KEY || '').trim(),
};
