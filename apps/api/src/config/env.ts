import path from 'node:path';

const isProduction = process.env.NODE_ENV === 'production';
const sessionSecret = process.env.SESSION_SECRET ?? '';

if (isProduction && !sessionSecret) {
  throw new Error('SESSION_SECRET est obligatoire en production');
}

export const env = {
  port: Number(process.env.PORT ?? 4000),
  mongodbUri: process.env.MONGODB_URI ?? 'mongodb://localhost:27017/retro-retro',
  sessionSecret: sessionSecret || 'dev-only-secret',
  googleClientId: process.env.GOOGLE_CLIENT_ID ?? '',
  googleClientSecret: process.env.GOOGLE_CLIENT_SECRET ?? '',
  callbackUrl: process.env.CALLBACK_URL ?? 'http://localhost:3000/auth/google/callback',
  webappUrl: process.env.WEBAPP_URL ?? 'http://localhost:3000',
  uploadsDir: process.env.UPLOADS_DIR ?? path.resolve(process.cwd(), 'uploads'),
  /** Mock de session réservé aux tests E2E (ADR-0020) : jamais actif en production. */
  isMockAuthEnabled: !isProduction,
  isProduction,
};
