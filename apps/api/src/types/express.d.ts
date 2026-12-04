import type { User as SharedUser } from '@retro/shared-types';

declare global {
  namespace Express {
    interface User extends SharedUser {}
  }
}

declare module 'express-session' {
  interface SessionData {
    returnTo?: string;
    passport?: { user: string };
  }
}

export {};
